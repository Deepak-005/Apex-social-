import React, { useState, useRef, useEffect } from 'react';
import {
  Plus,
  X,
  Heart,
  Send,
  Sparkles,
  Type,
  Crop,
  Sliders,
  Check,
  RotateCcw,
  Palette,
  Eye,
  Search,
  Users,
  MessageSquare,
  UserCheck,
  UserPlus,
  BarChart2,
  CheckCircle2,
  HelpCircle,
  Vote,
  ChevronLeft,
  ChevronRight,
  Smile,
  Pause,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { Story, StoryPoll, StoryViewer, User } from '../types';
import { InstagramStorySkeleton } from './InstagramLoadingUI';

const QUICK_REACTIONS = ['❤️', '🔥', '😂', '😮', '👏', '🎉'];
const EXTENDED_REACTIONS = ['❤️', '🔥', '😂', '😮', '😢', '👏', '🎉', '💯', '😍', '🥳', '🤯', '🙌', '⚡', '🤩', '🚀', '💖', '🍕', '💩'];

interface StoryTrayProps {
  stories: Story[];
  currentUser: User;
  onAddStory: (mediaUrl: string, type: 'image' | 'video', poll?: StoryPoll) => void;
  onSendReaction?: (storyId: string, emoji: string, replyText?: string) => void;
  onVotePoll?: (storyId: string, optionId: string) => void;
  isLoading?: boolean;
}

export const StoryTray: React.FC<StoryTrayProps> = ({
  stories,
  currentUser,
  onAddStory,
  onSendReaction,
  onVotePoll,
  isLoading = false,
}) => {
  const [selectedStoryIndex, setSelectedStoryIndex] = useState<number | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newMediaUrl, setNewMediaUrl] = useState('');
  const [replyText, setReplyText] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [floatingReactions, setFloatingReactions] = useState<
    { id: string; emoji: string; left: number }[]
  >([]);

  // Story Editor Options
  const [editorTab, setEditorTab] = useState<'text' | 'crop' | 'filter'>('text');
  const [cropRatio, setCropRatio] = useState<'9:16' | '1:1' | '4:5'>('9:16');
  const [zoomScale, setZoomScale] = useState(1);
  const [activeFilter, setActiveFilter] = useState<'none' | 'vintage' | 'mono' | 'cyber' | 'warm' | 'cool'>('none');
  const [textOverlay, setTextOverlay] = useState('');
  const [textPosition, setTextPosition] = useState<'top' | 'center' | 'bottom'>('center');
  const [textStyle, setTextStyle] = useState<'pill-black' | 'pill-white' | 'pill-indigo' | 'pill-pink' | 'plain'>('pill-black');
  const [textColor, setTextColor] = useState('#ffffff');
  const [isPublishing, setIsPublishing] = useState(false);

  // Story Viewers Drawer States
  const [isViewingViewers, setIsViewingViewers] = useState(false);
  const [viewerSearchQuery, setViewerSearchQuery] = useState('');
  const [viewerTab, setViewerTab] = useState<'all' | 'reactions'>('all');
  const [isEmojiSelectorOpen, setIsEmojiSelectorOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!isFullscreen) {
      setIsFullscreen(true);
      if (document.documentElement.requestFullscreen) {
        document.documentElement.requestFullscreen().catch(() => {});
      }
    } else {
      setIsFullscreen(false);
      if (document.exitFullscreen && document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
    }
  };

  const handleCloseStory = () => {
    setSelectedStoryIndex(null);
    setIsViewingViewers(false);
    setIsEmojiSelectorOpen(false);
    if (isFullscreen && document.exitFullscreen && document.fullscreenElement) {
      document.exitFullscreen().catch(() => {});
    }
    setIsFullscreen(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && selectedStoryIndex !== null) {
        if (isFullscreen) {
          setIsFullscreen(false);
          if (document.exitFullscreen && document.fullscreenElement) {
            document.exitFullscreen().catch(() => {});
          }
        } else {
          handleCloseStory();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedStoryIndex, isFullscreen]);

  // Story Touch-Pause State & Timers
  const [isStoryPaused, setIsStoryPaused] = useState(false);
  const touchHoldTimerRef = useRef<NodeJS.Timeout | null>(null);
  const touchStartTimeRef = useRef<number>(0);
  const isHoldingRef = useRef<boolean>(false);

  // Reset pause state when active story changes
  useEffect(() => {
    setIsStoryPaused(false);
    isHoldingRef.current = false;
    if (touchHoldTimerRef.current) {
      clearTimeout(touchHoldTimerRef.current);
      touchHoldTimerRef.current = null;
    }
  }, [selectedStoryIndex]);

  // Story Auto-Advance Timer (5s duration per story)
  useEffect(() => {
    if (selectedStoryIndex === null || isStoryPaused || isViewingViewers || isEmojiSelectorOpen) {
      return;
    }

    const timer = setTimeout(() => {
      handleNextStory();
    }, 5000);

    return () => clearTimeout(timer);
  }, [selectedStoryIndex, isStoryPaused, isViewingViewers, isEmojiSelectorOpen, stories.length]);

  const activeStory = selectedStoryIndex !== null ? stories[selectedStoryIndex] : null;

  // Helper to create mock user
  const makeUser = (u: Partial<User>): User => ({
    id: u.id || 'u',
    username: u.username || 'user',
    displayName: u.displayName || 'User',
    email: `${u.username || 'user'}@example.com`,
    avatar: u.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    bio: u.bio || '',
    followersCount: u.followersCount || 100,
    followingCount: u.followingCount || 100,
    isVerified: !!u.isVerified,
    isPrivate: false,
    role: 'user',
    twoFactorEnabled: false,
    isOnline: true,
    isFollowing: u.isFollowing,
    createdAt: new Date().toISOString(),
  });

  // Mock Viewers fallback pool
  const sampleViewersPool: StoryViewer[] = [
    {
      user: makeUser({
        id: 'u-v1',
        username: 'alex_creator',
        displayName: 'Alex Rivers',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
        bio: 'Visual artist & designer',
        followersCount: 1240,
        followingCount: 380,
        isFollowing: true,
      }),
      viewedAt: '2m ago',
      reaction: '🔥',
    },
    {
      user: makeUser({
        id: 'u-v2',
        username: 'sophia_dev',
        displayName: 'Sophia Chen',
        avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=200&q=80',
        bio: 'Software engineer in SF',
        followersCount: 890,
        followingCount: 420,
        isFollowing: false,
      }),
      viewedAt: '8m ago',
      reaction: '❤️',
    },
    {
      user: makeUser({
        id: 'u-v3',
        username: 'marcus_travels',
        displayName: 'Marcus Vance',
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
        bio: 'Wanderlust & photography',
        followersCount: 3400,
        followingCount: 510,
        isFollowing: true,
      }),
      viewedAt: '15m ago',
    },
    {
      user: makeUser({
        id: 'u-v4',
        username: 'elena_rodriguez',
        displayName: 'Elena Rodriguez',
        avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80',
        bio: 'Music producer',
        followersCount: 2150,
        followingCount: 290,
        isFollowing: false,
      }),
      viewedAt: '24m ago',
      reaction: '👏',
    },
    {
      user: makeUser({
        id: 'u-v5',
        username: 'david_k',
        displayName: 'David Kim',
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
        bio: 'Coffee lover & roaster',
        followersCount: 610,
        followingCount: 190,
        isFollowing: true,
      }),
      viewedAt: '35m ago',
    },
    {
      user: makeUser({
        id: 'u-v6',
        username: 'maya_design',
        displayName: 'Maya Lin',
        avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=200&q=80',
        bio: 'UX/UI Designer',
        followersCount: 1820,
        followingCount: 430,
        isFollowing: false,
      }),
      viewedAt: '1h ago',
      reaction: '🎉',
    },
    {
      user: makeUser({
        id: 'u-v7',
        username: 'lucas_fit',
        displayName: 'Lucas Miller',
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&q=80',
        bio: 'Fitness & wellness',
        followersCount: 950,
        followingCount: 310,
        isFollowing: true,
      }),
      viewedAt: '2h ago',
      reaction: '💯',
    },
  ];

  const currentStoryViewers: StoryViewer[] = activeStory
    ? activeStory.viewers && activeStory.viewers.length > 0
      ? activeStory.viewers
      : sampleViewersPool
    : [];

  const filteredViewers = currentStoryViewers.filter((v) => {
    const matchesSearch =
      v.user.displayName.toLowerCase().includes(viewerSearchQuery.toLowerCase()) ||
      v.user.username.toLowerCase().includes(viewerSearchQuery.toLowerCase());
    if (viewerTab === 'reactions') {
      return matchesSearch && Boolean(v.reaction);
    }
    return matchesSearch;
  });

  const reactionViewersCount = currentStoryViewers.filter((v) => Boolean(v.reaction)).length;

  // Story Navigation Transition Direction
  const [slideDirection, setSlideDirection] = useState<'next' | 'prev'>('next');

  // Swipe Down / Scroll Down gesture to Exit Story
  const [touchStartY, setTouchStartY] = useState<number | null>(null);
  const [dragOffsetY, setDragOffsetY] = useState<number>(0);

  const handleWheelExit = (e: React.WheelEvent) => {
    if (e.deltaY > 25) {
      // Scrolled down -> Exit Story
      setSelectedStoryIndex(null);
      setIsViewingViewers(false);
      setIsEmojiSelectorOpen(false);
      setDragOffsetY(0);
    }
  };

  const handleTouchStartExit = (e: React.TouchEvent) => {
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchMoveExit = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const currentY = e.touches[0].clientY;
    const deltaY = currentY - touchStartY;
    if (deltaY > 0) {
      setDragOffsetY(deltaY);
    }
  };

  const handleTouchEndExit = (e: React.TouchEvent) => {
    if (touchStartY === null) return;
    const touchEndY = e.changedTouches[0].clientY;
    const deltaY = touchEndY - touchStartY;
    if (deltaY > 80) {
      // Swiped down -> Exit Story
      setSelectedStoryIndex(null);
      setIsViewingViewers(false);
      setIsEmojiSelectorOpen(false);
    }
    setTouchStartY(null);
    setDragOffsetY(0);
  };

  const handleNextStory = () => {
    setIsEmojiSelectorOpen(false);
    if (selectedStoryIndex !== null && selectedStoryIndex < stories.length - 1) {
      setSlideDirection('next');
      setSelectedStoryIndex(selectedStoryIndex + 1);
    } else {
      setSelectedStoryIndex(null);
    }
  };

  const handlePrevStory = () => {
    setIsEmojiSelectorOpen(false);
    if (selectedStoryIndex !== null && selectedStoryIndex > 0) {
      setSlideDirection('prev');
      setSelectedStoryIndex(selectedStoryIndex - 1);
    }
  };

  const handleMediaTouchStart = () => {
    touchStartTimeRef.current = Date.now();
    isHoldingRef.current = false;

    if (touchHoldTimerRef.current) {
      clearTimeout(touchHoldTimerRef.current);
    }

    touchHoldTimerRef.current = setTimeout(() => {
      isHoldingRef.current = true;
      setIsStoryPaused(true);
    }, 120);
  };

  const handleMediaTouchEnd = (isLeftTap: boolean) => {
    if (touchHoldTimerRef.current) {
      clearTimeout(touchHoldTimerRef.current);
      touchHoldTimerRef.current = null;
    }

    const holdDuration = Date.now() - touchStartTimeRef.current;

    if (isHoldingRef.current || holdDuration >= 180) {
      // Touch hold exit -> resume story playback
      setIsStoryPaused(false);
      isHoldingRef.current = false;
    } else {
      // Quick tap -> navigate story
      setIsStoryPaused(false);
      if (isLeftTap) {
        handlePrevStory();
      } else {
        handleNextStory();
      }
    }
  };

  const handleMediaTouchCancel = () => {
    if (touchHoldTimerRef.current) {
      clearTimeout(touchHoldTimerRef.current);
      touchHoldTimerRef.current = null;
    }
    setIsStoryPaused(false);
    isHoldingRef.current = false;
  };

  const resetEditor = () => {
    setTextOverlay('');
    setCropRatio('9:16');
    setZoomScale(1);
    setActiveFilter('none');
    setTextPosition('center');
    setTextStyle('pill-black');
    setTextColor('#ffffff');
  };

  const bakeStoryCanvas = (): Promise<string> => {
    return new Promise((resolve) => {
      if (!newMediaUrl) {
        resolve('');
        return;
      }

      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let targetWidth = 1080;
        let targetHeight = 1920; // Default 9:16

        if (cropRatio === '1:1') {
          targetWidth = 1080;
          targetHeight = 1080;
        } else if (cropRatio === '4:5') {
          targetWidth = 1080;
          targetHeight = 1350;
        }

        canvas.width = targetWidth;
        canvas.height = targetHeight;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(newMediaUrl);
          return;
        }

        // Dark background
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, targetWidth, targetHeight);

        // Filters
        if (activeFilter === 'vintage') {
          ctx.filter = 'sepia(0.35) contrast(1.1) brightness(0.95)';
        } else if (activeFilter === 'mono') {
          ctx.filter = 'grayscale(1) contrast(1.2)';
        } else if (activeFilter === 'cyber') {
          ctx.filter = 'hue-rotate(170deg) saturate(1.8) contrast(1.1)';
        } else if (activeFilter === 'warm') {
          ctx.filter = 'saturate(1.3) sepia(0.2)';
        } else if (activeFilter === 'cool') {
          ctx.filter = 'hue-rotate(-20deg) saturate(1.1)';
        } else {
          ctx.filter = 'none';
        }

        // Draw Image
        const imgAspect = img.width / img.height;
        const targetAspect = targetWidth / targetHeight;

        let renderW = targetWidth;
        let renderH = targetHeight;

        if (imgAspect > targetAspect) {
          renderH = targetHeight;
          renderW = targetHeight * imgAspect;
        } else {
          renderW = targetWidth;
          renderH = targetWidth / imgAspect;
        }

        renderW *= zoomScale;
        renderH *= zoomScale;

        const offsetX = (targetWidth - renderW) / 2;
        const offsetY = (targetHeight - renderH) / 2;

        ctx.drawImage(img, offsetX, offsetY, renderW, renderH);
        ctx.filter = 'none';

        // Text Overlay
        if (textOverlay.trim()) {
          const text = textOverlay.trim();
          ctx.font = 'bold 46px sans-serif';
          const textMetrics = ctx.measureText(text);
          const textWidth = textMetrics.width;
          const textHeight = 52;

          let posY = targetHeight / 2;
          if (textPosition === 'top') {
            posY = targetHeight * 0.22;
          } else if (textPosition === 'bottom') {
            posY = targetHeight * 0.78;
          }

          const posX = targetWidth / 2;
          const paddingX = 36;
          const paddingY = 18;
          const boxWidth = textWidth + paddingX * 2;
          const boxHeight = textHeight + paddingY * 2;
          const boxX = posX - boxWidth / 2;
          const boxY = posY - boxHeight / 2;

          // Pill background
          if (textStyle !== 'plain') {
            let bgStyle = 'rgba(15, 23, 42, 0.85)';
            if (textStyle === 'pill-white') bgStyle = 'rgba(255, 255, 255, 0.9)';
            if (textStyle === 'pill-indigo') bgStyle = 'rgba(79, 70, 229, 0.9)';
            if (textStyle === 'pill-pink') bgStyle = 'rgba(225, 29, 72, 0.9)';

            ctx.fillStyle = bgStyle;
            ctx.beginPath();
            ctx.roundRect(boxX, boxY, boxWidth, boxHeight, 28);
            ctx.fill();
          }

          // Text fill
          ctx.fillStyle = textColor || '#ffffff';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(text, posX, posY);
        }

        try {
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          resolve(dataUrl);
        } catch (err) {
          console.warn('Canvas export fallback:', err);
          resolve(newMediaUrl);
        }
      };
      img.onerror = () => {
        resolve(newMediaUrl);
      };
      img.src = newMediaUrl;
    });
  };

  const handleCreateStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaUrl) return;

    setIsPublishing(true);
    const finalMediaUrl = await bakeStoryCanvas();
    onAddStory(finalMediaUrl, 'image');
    setNewMediaUrl('');
    resetEditor();
    setIsPublishing(false);
    setIsAdding(false);
  };

  const triggerReaction = (emoji: string) => {
    if (!activeStory) return;

    onSendReaction?.(activeStory.id, emoji);

    // Generate floating emoji particles
    const newParticles = Array.from({ length: 5 }).map(() => ({
      id: `${Date.now()}-${Math.random()}`,
      emoji,
      left: Math.floor(Math.random() * 60) + 20,
    }));

    setFloatingReactions((prev) => [...prev, ...newParticles]);

    setTimeout(() => {
      setFloatingReactions((prev) =>
        prev.filter((p) => !newParticles.some((np) => np.id === p.id))
      );
    }, 1400);

    const message = `Reacted ${emoji} to @${activeStory.author.username}`;
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 2200);
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim() || !activeStory) return;

    const text = replyText.trim();
    onSendReaction?.(activeStory.id, '💬', text);

    const particle = {
      id: `${Date.now()}-${Math.random()}`,
      emoji: '💬',
      left: 50,
    };
    setFloatingReactions((prev) => [...prev, particle]);

    setTimeout(() => {
      setFloatingReactions((prev) => prev.filter((p) => p.id !== particle.id));
    }, 1400);

    const message = `Reply sent to @${activeStory.author.username}`;
    setToastMessage(message);
    setReplyText('');

    setTimeout(() => {
      setToastMessage((curr) => (curr === message ? null : curr));
    }, 2200);
  };

  if (isLoading) {
    return <InstagramStorySkeleton />;
  }

  return (
    <div
      data-no-swipe="true"
      className="w-full overflow-x-auto no-scrollbar py-4 px-4 bg-white border border-slate-200 rounded-2xl shadow-sm mb-4 no-swipe"
    >
      <div className="flex items-center gap-4">
        {/* Add Story Card */}
        <div className="flex flex-col items-center gap-1.5 cursor-pointer group flex-shrink-0">
          <div
            onClick={() => setIsAdding(true)}
            className="w-16 h-16 rounded-full border-2 border-indigo-500 p-0.5 flex items-center justify-center bg-slate-100 group-hover:border-indigo-600 transition-colors"
          >
            <div className="w-full h-full rounded-full bg-indigo-50 flex items-center justify-center relative overflow-hidden text-indigo-600">
              <Plus className="w-6 h-6 stroke-[2.5]" />
            </div>
          </div>
          <span className="text-xs text-slate-800 font-medium truncate w-16 text-center">
            Your Story
          </span>
        </div>

        {/* Stories List */}
        {stories.map((story, idx) => (
          <div
            key={story.id}
            onClick={() => setSelectedStoryIndex(idx)}
            className="flex flex-col items-center gap-1.5 cursor-pointer flex-shrink-0 group"
          >
            <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-indigo-500 via-pink-500 to-rose-500 transition-transform group-hover:scale-105">
              <div className="w-full h-full rounded-full border-2 border-white overflow-hidden bg-slate-100">
                <img
                  src={story.author.avatar}
                  alt={story.author.displayName}
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <span className="text-xs text-slate-800 font-medium truncate w-16 text-center">
              {story.author.username}
            </span>
          </div>
        ))}
      </div>

      {/* Story Viewer Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center p-2 md:p-4 select-none transition-colors duration-200"
          onWheel={handleWheelExit}
          onTouchStart={handleTouchStartExit}
          onTouchMove={handleTouchMoveExit}
          onTouchEnd={handleTouchEndExit}
          style={{
            backgroundColor: `rgba(0, 0, 0, ${Math.max(0.3, 0.95 - dragOffsetY / 400)})`,
          }}
        >
          {/* Desktop Left Nav Button */}
          {selectedStoryIndex !== null && selectedStoryIndex > 0 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrevStory();
              }}
              className="hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all hover:scale-110 mr-4 border border-white/10 shadow-lg"
              title="Previous Story"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <div
            className={`relative w-full bg-slate-900 overflow-hidden flex flex-col justify-between shadow-2xl transition-all ease-out duration-200 ${
              isFullscreen
                ? 'fixed inset-0 z-50 w-full h-full max-w-none rounded-none border-none'
                : 'max-w-sm h-[85vh] rounded-2xl border border-slate-800'
            }`}
            style={{
              transform: isFullscreen ? undefined : `translateY(${dragOffsetY}px) scale(${Math.max(0.85, 1 - dragOffsetY / 1000)})`,
              opacity: isFullscreen ? 1 : Math.max(0.4, 1 - dragOffsetY / 300),
            }}
          >
            {/* Top Bar with progress and author */}
            <div className={`absolute top-0 inset-x-0 p-3 z-10 bg-gradient-to-b from-black/80 to-transparent space-y-1.5 transition-opacity duration-200 ${isStoryPaused ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
              {/* Swipe/Scroll down indicator handle */}
              <div className="w-10 h-1 bg-white/40 rounded-full mx-auto" title="Scroll or swipe down to exit story" />

              {/* Progress Line */}
              <div className="w-full h-1 bg-white/20 rounded-full overflow-hidden">
                <div
                  key={`${activeStory.id}-${selectedStoryIndex}`}
                  className="h-full bg-white animate-[storyProgress_5s_linear]"
                  style={{
                    animationPlayState: isStoryPaused ? 'paused' : 'running',
                  }}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={activeStory.author.avatar}
                    alt={activeStory.author.displayName}
                    className="w-8 h-8 rounded-full border border-white/40 object-cover"
                  />
                  <div>
                    <span className="text-sm font-semibold text-white block leading-tight">
                      {activeStory.author.displayName}
                    </span>
                    <span className="text-[10px] text-slate-300 block">
                      {new Date(activeStory.createdAt).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsViewingViewers(true);
                    }}
                    className="flex items-center gap-1.5 px-2.5 py-1 bg-black/60 hover:bg-black/80 backdrop-blur-md rounded-full text-white text-xs border border-white/20 transition-all hover:scale-105 shadow-xs"
                    title="See who viewed this story"
                  >
                    <Eye className="w-3.5 h-3.5 text-indigo-400" />
                    <span className="font-bold">{currentStoryViewers.length}</span>
                  </button>

                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
                    title={isFullscreen ? 'Exit full screen' : 'View full screen'}
                  >
                    {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={handleCloseStory}
                    className="p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
                    title="Close story"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* STORY VIEWERS DRAWER OVERLAY */}
            {isViewingViewers && (
              <div className="absolute inset-0 z-40 bg-slate-950/95 backdrop-blur-xl flex flex-col text-white animate-in slide-in-from-bottom duration-300">
                {/* Drawer Header */}
                <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/80">
                  <div>
                    <div className="flex items-center gap-2">
                      <Eye className="w-4 h-4 text-indigo-400" />
                      <h3 className="text-sm font-bold text-white">Story Viewers</h3>
                      <span className="text-[11px] bg-indigo-500/20 text-indigo-300 font-extrabold px-2 py-0.5 rounded-full border border-indigo-500/30">
                        {currentStoryViewers.length} Unique
                      </span>
                    </div>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      Unique viewers & reactions for this story
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsViewingViewers(false)}
                    className="p-1.5 text-slate-400 hover:text-white rounded-full bg-slate-800 hover:bg-slate-700"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Search & Filter Bar */}
                <div className="p-3 border-b border-slate-800 bg-slate-900/40 space-y-2">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search viewers..."
                      value={viewerSearchQuery}
                      onChange={(e) => setViewerSearchQuery(e.target.value)}
                      className="w-full bg-slate-800/80 text-white placeholder-slate-400 text-xs pl-8 pr-7 py-1.5 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500"
                    />
                    {viewerSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setViewerSearchQuery('')}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-[11px] font-semibold">
                    <button
                      type="button"
                      onClick={() => setViewerTab('all')}
                      className={`flex-1 py-1 rounded-lg border transition-all text-center ${
                        viewerTab === 'all'
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-2xs'
                          : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      All ({currentStoryViewers.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewerTab('reactions')}
                      className={`flex-1 py-1 rounded-lg border transition-all text-center flex items-center justify-center gap-1 ${
                        viewerTab === 'reactions'
                          ? 'bg-indigo-600 text-white border-indigo-500 shadow-2xs'
                          : 'bg-slate-800/60 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      <Heart className="w-3 h-3 text-rose-400 fill-current" />
                      <span>Reactions ({reactionViewersCount})</span>
                    </button>
                  </div>
                </div>

                {/* Viewers List */}
                <div className="flex-1 overflow-y-auto p-3 space-y-2 divide-y divide-slate-800/50">
                  {filteredViewers.map((viewer, idx) => (
                    <div
                      key={viewer.user.id || idx}
                      className="pt-2 first:pt-0 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative flex-shrink-0">
                          <img
                            src={viewer.user.avatar}
                            alt={viewer.user.displayName}
                            className="w-9 h-9 rounded-full object-cover border border-slate-700"
                          />
                          {viewer.reaction && (
                            <span className="absolute -bottom-1 -right-1 bg-slate-900 border border-slate-700 text-[10px] rounded-full w-4.5 h-4.5 flex items-center justify-center shadow-xs">
                              {viewer.reaction}
                            </span>
                          )}
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="text-xs font-bold text-white truncate">
                              {viewer.user.displayName}
                            </span>
                            {viewer.user.isFollowing && (
                              <span className="text-[9px] bg-slate-800 text-indigo-300 px-1.5 py-0.2 rounded font-medium">
                                Follows
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                            <span>@{viewer.user.username}</span>
                            <span>•</span>
                            <span>{viewer.viewedAt}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setIsViewingViewers(false);
                            setSelectedStoryIndex(null);
                          }}
                          className="p-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-lg border border-slate-700 text-xs flex items-center gap-1 font-semibold"
                          title={`Message @${viewer.user.username}`}
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}

                  {filteredViewers.length === 0 && (
                    <div className="py-12 text-center text-slate-400 space-y-2">
                      <Users className="w-8 h-8 text-slate-600 mx-auto" />
                      <p className="text-xs font-semibold">No viewers match your search query.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Toast Notification */}
            {toastMessage && (
              <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 bg-slate-950/90 border border-indigo-500/40 text-white text-xs font-semibold px-3.5 py-1.5 rounded-full shadow-lg flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
                <span>{toastMessage}</span>
              </div>
            )}

            {/* Story Image / Media Container */}
            <div
              key={activeStory.id}
              className={`w-full h-full flex items-center justify-center bg-black relative overflow-hidden ${
                slideDirection === 'next' ? 'animate-story-next' : 'animate-story-prev'
              }`}
            >
              <img
                src={activeStory.mediaUrl}
                alt="Story content"
                className="w-full h-full object-cover select-none"
              />

              {/* Paused Status Indicator Badge */}
              {isStoryPaused && (
                <div className="absolute top-16 left-1/2 -translate-x-1/2 z-30 bg-black/70 backdrop-blur-md px-3 py-1 rounded-full text-white text-[10px] font-bold tracking-wider uppercase flex items-center gap-1.5 border border-white/20 shadow-lg pointer-events-none animate-in fade-in duration-150">
                  <Pause className="w-3 h-3 text-amber-400 fill-amber-400" />
                  <span>PAUSED</span>
                </div>
              )}

              {/* Floating Emoji Particles */}
              <div className="absolute inset-0 pointer-events-none z-20">
                {floatingReactions.map((item) => (
                  <span
                    key={item.id}
                    style={{ left: `${item.left}%`, bottom: '90px' }}
                    className="absolute text-3xl animate-float-up filter drop-shadow-md select-none"
                  >
                    {item.emoji}
                  </span>
                ))}
              </div>

              {/* Tap Left (1/3) & Right (2/3) Controls with Hold-To-Pause Gestures */}
              <div
                className="absolute left-0 top-0 bottom-0 w-1/3 z-10 cursor-pointer"
                onMouseDown={handleMediaTouchStart}
                onMouseUp={(e) => {
                  e.stopPropagation();
                  handleMediaTouchEnd(true);
                }}
                onMouseLeave={handleMediaTouchCancel}
                onTouchStart={handleMediaTouchStart}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                  handleMediaTouchEnd(true);
                }}
                onTouchCancel={handleMediaTouchCancel}
              />
              <div
                className="absolute right-0 top-0 bottom-0 w-2/3 z-10 cursor-pointer"
                onMouseDown={handleMediaTouchStart}
                onMouseUp={(e) => {
                  e.stopPropagation();
                  handleMediaTouchEnd(false);
                }}
                onMouseLeave={handleMediaTouchCancel}
                onTouchStart={handleMediaTouchStart}
                onTouchEnd={(e) => {
                  e.stopPropagation();
                  handleMediaTouchEnd(false);
                }}
                onTouchCancel={handleMediaTouchCancel}
              />
            </div>

            {/* Bottom Actions & Reaction Controls */}
            <div className={`relative z-20 bg-gradient-to-t from-black/95 via-black/80 to-transparent pt-3 pb-3 px-3 space-y-2.5 transition-opacity duration-200 ${isStoryPaused ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}>
              {/* Viewers Trigger Button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsViewingViewers(true);
                }}
                className="w-full flex items-center justify-between px-3 py-1.5 bg-white/10 hover:bg-white/15 backdrop-blur-md rounded-xl text-white text-xs border border-white/15 transition-all group"
              >
                <div className="flex items-center gap-2">
                  <Eye className="w-3.5 h-3.5 text-indigo-400 group-hover:scale-110 transition-transform" />
                  <span className="font-semibold text-slate-200">Story Viewers</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-indigo-300 bg-indigo-500/20 px-2 py-0.5 rounded-full border border-indigo-500/30 text-[11px]">
                    {currentStoryViewers.length} Unique
                  </span>
                </div>
              </button>

              {/* Quick Reaction Emoji Bar */}
              <div className="flex items-center justify-between gap-1 overflow-x-auto no-scrollbar px-1">
                {QUICK_REACTIONS.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      triggerReaction(emoji);
                    }}
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 border border-white/10 flex items-center justify-center text-sm transition-transform active:scale-125 hover:scale-110 shadow-xs"
                    title={`React ${emoji}`}
                  >
                    {emoji}
                  </button>
                ))}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsEmojiSelectorOpen((prev) => !prev);
                  }}
                  className={`w-8 h-8 rounded-full border transition-all flex items-center justify-center text-xs shadow-xs ${
                    isEmojiSelectorOpen
                      ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold scale-110'
                      : 'bg-white/10 hover:bg-white/20 border-white/15 text-amber-300'
                  }`}
                  title="More quick reactions"
                >
                  <Smile className="w-4 h-4" />
                </button>
              </div>

              {/* Message Reply Form */}
              <form onSubmit={handleSendReply} className="flex items-center gap-2">
                <div className="flex-1 relative flex items-center">
                  <input
                    type="text"
                    placeholder={`Reply to @${activeStory.author.username}...`}
                    value={replyText}
                    onChange={(e) => setReplyText(e.target.value)}
                    className="w-full bg-white/10 text-white placeholder-slate-400 text-xs py-2 pl-3.5 pr-8 rounded-full border border-white/20 focus:outline-none focus:border-indigo-400"
                  />
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsEmojiSelectorOpen((prev) => !prev);
                    }}
                    className="absolute right-2 text-slate-300 hover:text-amber-300 transition-colors p-1"
                    title="Open slide-up quick reaction selector"
                  >
                    <Smile className="w-4 h-4" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => triggerReaction('❤️')}
                  className="p-2 text-rose-500 hover:text-rose-400 transition-transform active:scale-125"
                  title="Send heart reaction"
                >
                  <Heart className="w-5 h-5 fill-current" />
                </button>
                <button
                  type="submit"
                  disabled={!replyText.trim()}
                  className="p-2 text-indigo-400 hover:text-indigo-300 disabled:opacity-40 transition-transform active:scale-110"
                  title="Send reply"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>

              {/* SLIDE-UP EMOJI SELECTOR DRAWER */}
              {isEmojiSelectorOpen && (
                <div
                  className="absolute inset-x-0 bottom-0 z-40 bg-slate-950/95 backdrop-blur-xl border-t border-slate-700/80 rounded-t-3xl p-4 flex flex-col gap-3 shadow-2xl animate-in slide-in-from-bottom duration-300"
                  onClick={(e) => e.stopPropagation()}
                >
                  {/* Drag Indicator & Header */}
                  <div className="flex flex-col gap-1.5">
                    <div
                      className="w-10 h-1 bg-white/30 rounded-full mx-auto cursor-pointer"
                      onClick={() => setIsEmojiSelectorOpen(false)}
                    />
                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center gap-2">
                        <Smile className="w-4 h-4 text-amber-400" />
                        <span className="text-xs font-bold text-white tracking-wide">Quick Reactions</span>
                        <span className="text-[10px] text-slate-400 font-medium">Tap to react</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsEmojiSelectorOpen(false)}
                        className="p-1 rounded-full text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Emoji Grid Selector */}
                  <div className="grid grid-cols-6 gap-2.5 pt-1 pb-1">
                    {EXTENDED_REACTIONS.map((emoji) => (
                      <button
                        key={emoji}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          triggerReaction(emoji);
                          setIsEmojiSelectorOpen(false);
                        }}
                        className="h-10 rounded-2xl bg-white/10 hover:bg-white/25 active:scale-125 border border-white/10 flex items-center justify-center text-xl transition-all hover:scale-110 shadow-xs hover:border-amber-400/50"
                        title={`Send ${emoji} reaction`}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Desktop Right Nav Button */}
          {selectedStoryIndex !== null && selectedStoryIndex < stories.length - 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNextStory();
              }}
              className="hidden md:flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white backdrop-blur-md transition-all hover:scale-110 ml-4 border border-white/10 shadow-lg"
              title="Next Story"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </div>
      )}

      {/* Add & Edit Story Modal */}
      {isAdding && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-xl overflow-hidden text-slate-900 shadow-2xl flex flex-col max-h-[92vh]">
            {/* Modal Header */}
            <div className="p-3.5 px-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">
                  Story Editor & Studio
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  resetEditor();
                }}
                className="p-1 hover:text-slate-900 text-slate-400 rounded-lg hover:bg-slate-200"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStory} className="flex-1 overflow-y-auto p-4 space-y-4">
              {/* Media URL / Presets Input */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Image Source / URL:
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    required
                    placeholder="Paste image URL..."
                    value={newMediaUrl}
                    onChange={(e) => setNewMediaUrl(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                  />
                </div>

                {/* Quick Presets */}
                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
                  <span className="text-[11px] text-slate-400 font-medium my-auto">Presets:</span>
                  {[
                    'https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&w=800&q=80',
                    'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
                  ].map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => setNewMediaUrl(preset)}
                      className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border transition-all flex-shrink-0 ${
                        newMediaUrl === preset
                          ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Preset #{i + 1}
                    </button>
                  ))}
                </div>
              </div>

              {/* LIVE EDITOR CANVAS PREVIEW */}
              {newMediaUrl ? (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                    <span>Live Story Preview</span>
                    <button
                      type="button"
                      onClick={resetEditor}
                      className="text-slate-400 hover:text-slate-600 flex items-center gap-1 font-normal text-[11px]"
                    >
                      <RotateCcw className="w-3 h-3" /> Reset Edits
                    </button>
                  </div>

                  {/* Stage container with simulated story ratio */}
                  <div className="w-full bg-slate-950 rounded-2xl overflow-hidden relative border border-slate-200 shadow-inner flex items-center justify-center min-h-[260px] max-h-[320px] p-2">
                    <div
                      className="relative overflow-hidden rounded-xl transition-all shadow-xl bg-slate-900"
                      style={{
                        aspectRatio: cropRatio === '9:16' ? '9/16' : cropRatio === '1:1' ? '1/1' : '4/5',
                        maxHeight: '290px',
                      }}
                    >
                      <img
                        src={newMediaUrl}
                        alt="Story Editor Preview"
                        className="w-full h-full object-cover transition-all duration-200"
                        style={{
                          transform: `scale(${zoomScale})`,
                          filter:
                            activeFilter === 'vintage'
                              ? 'sepia(0.35) contrast(1.1) brightness(0.95)'
                              : activeFilter === 'mono'
                              ? 'grayscale(1) contrast(1.2)'
                              : activeFilter === 'cyber'
                              ? 'hue-rotate(170deg) saturate(1.8) contrast(1.1)'
                              : activeFilter === 'warm'
                              ? 'saturate(1.3) sepia(0.2)'
                              : activeFilter === 'cool'
                              ? 'hue-rotate(-20deg) saturate(1.1)'
                              : 'none',
                        }}
                      />

                      {/* Text Overlay Preview */}
                      {textOverlay.trim() && (
                        <div
                          className={`absolute inset-x-2 flex justify-center pointer-events-none transition-all ${
                            textPosition === 'top'
                              ? 'top-4'
                              : textPosition === 'bottom'
                              ? 'bottom-4'
                              : 'top-1/2 -translate-y-1/2'
                          }`}
                        >
                          <span
                            style={{ color: textColor }}
                            className={`px-3.5 py-1.5 text-xs font-bold rounded-full text-center max-w-[90%] break-words shadow-lg ${
                              textStyle === 'pill-black'
                                ? 'bg-slate-900/85 backdrop-blur-xs'
                                : textStyle === 'pill-white'
                                ? 'bg-white/90 backdrop-blur-xs'
                                : textStyle === 'pill-indigo'
                                ? 'bg-indigo-600/90 text-white backdrop-blur-xs'
                                : textStyle === 'pill-pink'
                                ? 'bg-rose-600/90 text-white backdrop-blur-xs'
                                : 'bg-transparent drop-shadow-md'
                            }`}
                          >
                            {textOverlay}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* EDITOR TOOL TABS */}
                  <div className="flex border-b border-slate-200 text-xs font-semibold text-slate-500">
                    <button
                      type="button"
                      onClick={() => setEditorTab('text')}
                      className={`flex-1 py-2 flex items-center justify-center gap-1.5 border-b-2 ${
                        editorTab === 'text'
                          ? 'border-indigo-600 text-indigo-600'
                          : 'border-transparent hover:text-slate-800'
                      }`}
                    >
                      <Type className="w-3.5 h-3.5" /> Text Overlay
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab('crop')}
                      className={`flex-1 py-2 flex items-center justify-center gap-1.5 border-b-2 ${
                        editorTab === 'crop'
                          ? 'border-indigo-600 text-indigo-600'
                          : 'border-transparent hover:text-slate-800'
                      }`}
                    >
                      <Crop className="w-3.5 h-3.5" /> Crop & Zoom
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditorTab('filter')}
                      className={`flex-1 py-2 flex items-center justify-center gap-1.5 border-b-2 ${
                        editorTab === 'filter'
                          ? 'border-indigo-600 text-indigo-600'
                          : 'border-transparent hover:text-slate-800'
                      }`}
                    >
                      <Sliders className="w-3.5 h-3.5" /> Photo Filters
                    </button>
                  </div>

                  {/* TAB 1: TEXT OVERLAY CONTROLS */}
                  {editorTab === 'text' && (
                    <div className="space-y-3 pt-1 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Caption / Sticker Text
                        </label>
                        <input
                          type="text"
                          placeholder="e.g. Good Vibes Only ✨, Coffee Break ☕"
                          value={textOverlay}
                          onChange={(e) => setTextOverlay(e.target.value)}
                          className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                        />
                      </div>

                      {/* Quick Sticker Suggestions */}
                      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        {['Good Vibes ✨', 'Coffee Time ☕', 'Coding Mode 💻', 'Weekend Mode 🚀', 'Chilling 😎'].map((sample) => (
                          <button
                            key={sample}
                            type="button"
                            onClick={() => setTextOverlay(sample)}
                            className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-lg border border-slate-200 flex-shrink-0"
                          >
                            + {sample}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-3 pt-1">
                        {/* Position */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Vertical Position
                          </label>
                          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                            {(['top', 'center', 'bottom'] as const).map((pos) => (
                              <button
                                key={pos}
                                type="button"
                                onClick={() => setTextPosition(pos)}
                                className={`flex-1 py-1 text-[10px] font-bold capitalize rounded-lg transition-colors ${
                                  textPosition === pos
                                    ? 'bg-white text-indigo-700 shadow-2xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {pos}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Badge Pill Style */}
                        <div>
                          <label className="block text-[11px] font-bold text-slate-700 mb-1">
                            Pill Badge Style
                          </label>
                          <div className="flex bg-slate-100 p-0.5 rounded-xl border border-slate-200 overflow-x-auto no-scrollbar">
                            {[
                              { id: 'pill-black', name: 'Dark' },
                              { id: 'pill-white', name: 'Light' },
                              { id: 'pill-indigo', name: 'Indigo' },
                              { id: 'pill-pink', name: 'Rose' },
                              { id: 'plain', name: 'None' },
                            ].map((style) => (
                              <button
                                key={style.id}
                                type="button"
                                onClick={() => setTextStyle(style.id as any)}
                                className={`flex-1 px-1.5 py-1 text-[10px] font-bold rounded-lg transition-colors flex-shrink-0 ${
                                  textStyle === style.id
                                    ? 'bg-white text-indigo-700 shadow-2xs'
                                    : 'text-slate-600 hover:text-slate-900'
                                }`}
                              >
                                {style.name}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Text Color Selection */}
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                          <Palette className="w-3 h-3 text-slate-500" /> Text Color
                        </label>
                        <div className="flex items-center gap-2">
                          {[
                            '#ffffff',
                            '#facc15',
                            '#ec4899',
                            '#38bdf8',
                            '#4ade80',
                            '#0f172a',
                          ].map((hex) => (
                            <button
                              key={hex}
                              type="button"
                              onClick={() => setTextColor(hex)}
                              style={{ backgroundColor: hex }}
                              className={`w-6 h-6 rounded-full border-2 transition-transform ${
                                textColor === hex ? 'scale-110 border-indigo-600 ring-2 ring-indigo-600/30' : 'border-slate-300'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* TAB 2: CROP & ZOOM CONTROLS */}
                  {editorTab === 'crop' && (
                    <div className="space-y-3 pt-1 text-xs">
                      <div>
                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                          Aspect Ratio Preset
                        </label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: '9:16', label: '9:16 (Story)' },
                            { id: '1:1', label: '1:1 (Square)' },
                            { id: '4:5', label: '4:5 (Portrait)' },
                          ].map((ratio) => (
                            <button
                              key={ratio.id}
                              type="button"
                              onClick={() => setCropRatio(ratio.id as any)}
                              className={`py-2 px-3 text-xs font-bold rounded-xl border transition-all ${
                                cropRatio === ratio.id
                                  ? 'bg-indigo-50 border-indigo-600 text-indigo-700'
                                  : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                              }`}
                            >
                              {ratio.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center text-[11px] font-bold text-slate-700 mb-1">
                          <span>Zoom / Scale Image</span>
                          <span>{Math.round(zoomScale * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="1"
                          max="2"
                          step="0.05"
                          value={zoomScale}
                          onChange={(e) => setZoomScale(parseFloat(e.target.value))}
                          className="w-full accent-indigo-600"
                        />
                      </div>
                    </div>
                  )}

                  {/* TAB 3: PHOTO FILTERS */}
                  {editorTab === 'filter' && (
                    <div className="pt-1 text-xs space-y-2">
                      <label className="block text-[11px] font-bold text-slate-700">
                        Choose Filter Preset
                      </label>
                      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                        {[
                          { id: 'none', label: 'Normal' },
                          { id: 'warm', label: 'Warm' },
                          { id: 'cool', label: 'Cool' },
                          { id: 'vintage', label: 'Vintage' },
                          { id: 'mono', label: 'B&W' },
                          { id: 'cyber', label: 'Cyber' },
                        ].map((filter) => (
                          <button
                            key={filter.id}
                            type="button"
                            onClick={() => setActiveFilter(filter.id as any)}
                            className={`p-2 rounded-xl border text-center font-bold text-[11px] transition-all ${
                              activeFilter === filter.id
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                                : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                            }`}
                          >
                            {filter.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="p-8 border-2 border-dashed border-slate-200 rounded-2xl text-center space-y-2 bg-slate-50">
                  <Sparkles className="w-8 h-8 text-indigo-400 mx-auto animate-pulse" />
                  <p className="text-xs font-semibold text-slate-600">
                    Paste an image URL or choose a preset photo above to open the story editor stage.
                  </p>
                </div>
              )}

              {/* Submit / Action Footer */}
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setIsAdding(false);
                    resetEditor();
                  }}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newMediaUrl || isPublishing}
                  className="px-6 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-xs disabled:opacity-50 flex items-center gap-1.5"
                >
                  {isPublishing ? (
                    <span>Processing...</span>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Publish Story</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

