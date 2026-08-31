import React, { useState, useEffect, useRef } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Music,
  Volume2,
  VolumeX,
  Play,
  Pause,
  ChevronUp,
  ChevronDown,
  X,
  Send,
  CornerDownRight,
  Pin,
  Smile,
  Maximize2,
  Minimize2,
  Check,
  UserPlus,
  UserCheck,
  Sparkles,
  Camera,
  MoreHorizontal,
  BarChart2,
  TrendingUp,
  Clock,
  Eye,
  Users,
  Zap,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Reel, User, Comment } from '../types';

interface ReelPlayerProps {
  reels: Reel[];
  currentUser: User;
  onLikeReel: (reelId: string) => void;
}

interface SingleReelCardProps {
  reel: Reel;
  currentUser: User;
  isMuted: boolean;
  isFullscreen: boolean;
  onToggleMute: () => void;
  onToggleFullscreen: () => void;
  onLikeReel: (reelId: string) => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
  index: number;
  total: number;
  onScrollNext: () => void;
  onScrollPrev: () => void;
}

const SingleReelCard: React.FC<SingleReelCardProps> = ({
  reel,
  currentUser,
  isMuted,
  isFullscreen,
  onToggleMute,
  onToggleFullscreen,
  onLikeReel,
  containerRef,
  index,
  total,
  onScrollNext,
  onScrollPrev,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isVisible, setIsVisible] = useState(false);
  const [commentsCount, setCommentsCount] = useState(reel.commentsCount);
  const [isCommentsOpen, setIsCommentsOpen] = useState(false);
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [replyingTo, setReplyingTo] = useState<{ id: string; username: string } | null>(null);
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});

  // Interactive reel states
  const [isSaved, setIsSaved] = useState(false);
  const [isFollowing, setIsFollowing] = useState(reel.author.isFollowing || false);
  const [sharesCount, setSharesCount] = useState(reel.sharesCount);
  const [isCaptionExpanded, setIsCaptionExpanded] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isInsightsOpen, setIsInsightsOpen] = useState(false);

  // Video progress
  const [videoProgress, setVideoProgress] = useState(0);

  // Double tap & center sound/play indicator pop
  const [lastTapTime, setLastTapTime] = useState(0);
  const [showCenterHeart, setShowCenterHeart] = useState(false);
  const [centerIconPop, setCenterIconPop] = useState<'play' | 'pause' | 'mute' | 'unmute' | null>(null);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: number; size: number }[]>([]);
  const tapTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const cardRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 2500);
  };

  const triggerDoubleTapLike = () => {
    if (!reel.isLiked) {
      onLikeReel(reel.id);
    }
    setShowCenterHeart(true);
    setTimeout(() => setShowCenterHeart(false), 1200);

    const newHearts = [0, 1, 2, 3, 4].map((i) => ({
      id: Date.now() + i + Math.random(),
      x: 25 + Math.random() * 50,
      size: 24 + Math.random() * 32,
    }));

    setFloatingHearts((prev) => [...prev, ...newHearts]);

    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 1300);
  };

  const triggerCenterPop = (type: 'play' | 'pause' | 'mute' | 'unmute') => {
    setCenterIconPop(type);
    setTimeout(() => {
      setCenterIconPop(null);
    }, 800);
  };

  const handleVideoCanvasClick = () => {
    if (isCommentsOpen) return;
    const now = Date.now();
    if (now - lastTapTime < 300) {
      if (tapTimeoutRef.current) {
        clearTimeout(tapTimeoutRef.current);
        tapTimeoutRef.current = null;
      }
      triggerDoubleTapLike();
    } else {
      tapTimeoutRef.current = setTimeout(() => {
        togglePlay();
      }, 250);
    }
    setLastTapTime(now);
  };

  const togglePlay = () => {
    if (!isCommentsOpen) {
      setIsPlaying((prev) => {
        const next = !prev;
        triggerCenterPop(next ? 'play' : 'pause');
        return next;
      });
    }
  };

  const handleMuteClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    onToggleMute();
    triggerCenterPop(isMuted ? 'unmute' : 'mute');
  };

  const handleSaveToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextSaved = !isSaved;
    setIsSaved(nextSaved);
    showToast(nextSaved ? 'Reel saved to collection' : 'Removed from saved');
  };

  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSharesCount((prev) => prev + 1);
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
    }
    showToast('Reel link copied to clipboard!');
  };

  const handleFollowToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextFollowing = !isFollowing;
    setIsFollowing(nextFollowing);
    showToast(nextFollowing ? `Following @${reel.author.username}` : `Unfollowed @${reel.author.username}`);
  };

  // Sync commentsCount if prop changes
  useEffect(() => {
    setCommentsCount(reel.commentsCount);
  }, [reel.commentsCount]);

  // Handle video progress update
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (video && video.duration) {
      setVideoProgress((video.currentTime / video.duration) * 100);
    }
  };

  // Fetch or initialize comments when comments drawer opens
  useEffect(() => {
    if (isCommentsOpen) {
      setIsLoadingComments(true);
      fetch(`/api/reels/${reel.id}/comments`)
        .then((res) => res.json())
        .then((data) => {
          let fetched: Comment[] = data.comments || [];
          if (fetched.length === 0) {
            fetched = [
              {
                id: `demo_cmt_1_${reel.id}`,
                postId: reel.id,
                userId: 'usr_maya',
                author: {
                  id: 'usr_maya',
                  username: 'maya_design',
                  displayName: 'Maya Lin',
                  email: 'maya@design.io',
                  avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80',
                  followersCount: 8900,
                  followingCount: 420,
                  isVerified: true,
                  isPrivate: false,
                  role: 'user',
                  twoFactorEnabled: false,
                  isOnline: true,
                  createdAt: '2026-01-15T10:00:00.000Z',
                },
                content: 'This lighting composition is unbelievable! 🔥 What camera setup did you use?',
                likesCount: 38,
                isLiked: true,
                isPinned: true,
                createdAt: new Date(Date.now() - 3600000 * 3).toISOString(),
              },
              {
                id: `demo_cmt_2_${reel.id}`,
                postId: reel.id,
                userId: 'usr_admin',
                author: {
                  id: 'usr_admin',
                  username: 'alex_nexus',
                  displayName: 'Alex Vance',
                  email: 'admin@nexus.social',
                  avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80',
                  followersCount: 14200,
                  followingCount: 380,
                  isVerified: true,
                  isPrivate: false,
                  role: 'admin',
                  twoFactorEnabled: true,
                  isOnline: true,
                  createdAt: '2026-01-01T00:00:00.000Z',
                },
                parentId: `demo_cmt_1_${reel.id}`,
                content: '@maya_design Shot with Sony A7SIII 24mm f/1.4 GM lens in S-Log3 profile!',
                likesCount: 19,
                isLiked: false,
                isPinned: false,
                createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
              },
            ];
          }
          setCommentsList(fetched);
        })
        .catch(() => {})
        .finally(() => setIsLoadingComments(false));
    }
  }, [isCommentsOpen, reel.id]);

  // IntersectionObserver to auto-play when this card is in view
  useEffect(() => {
    const cardEl = cardRef.current;
    const containerEl = containerRef.current;
    if (!cardEl) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsVisible(entry.isIntersecting);
      },
      {
        root: containerEl,
        threshold: 0.6,
      }
    );

    observer.observe(cardEl);
    return () => observer.disconnect();
  }, [containerRef]);

  // Manage video play/pause state when visibility or user play toggle changes
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isVisible && isPlaying && !isCommentsOpen) {
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise.catch((err) => {
          console.warn('Autoplay prevented:', err);
        });
      }
    } else {
      video.pause();
    }
  }, [isVisible, isPlaying, isCommentsOpen]);

  const handleAddComment = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!commentInput.trim()) return;

    const content = commentInput.trim();
    const parentId = replyingTo ? replyingTo.id : undefined;

    const newCommentObj: Comment = {
      id: `cmt_${Date.now()}`,
      postId: reel.id,
      userId: currentUser.id,
      author: currentUser,
      content,
      parentId,
      likesCount: 0,
      isLiked: false,
      isPinned: false,
      createdAt: new Date().toISOString(),
    };

    setCommentsList((prev) => [newCommentObj, ...prev]);
    setCommentsCount((prev) => prev + 1);
    setCommentInput('');
    setReplyingTo(null);

    if (parentId) {
      setExpandedReplies((prev) => ({ ...prev, [parentId]: true }));
    }

    fetch(`/api/reels/${reel.id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content, parentId }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.commentsCount !== undefined) {
          setCommentsCount(data.commentsCount);
        }
      })
      .catch((err) => console.error('Error posting comment:', err));
  };

  const handleToggleLikeComment = (commentId: string) => {
    setCommentsList((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          const nextIsLiked = !c.isLiked;
          return {
            ...c,
            isLiked: nextIsLiked,
            likesCount: c.likesCount + (nextIsLiked ? 1 : -1),
          };
        }
        return c;
      })
    );

    fetch(`/api/comments/${commentId}/like`, { method: 'POST' }).catch(console.error);
  };

  const topLevelComments = commentsList.filter((c) => !c.parentId);
  const getRepliesForComment = (parentId: string) =>
    commentsList.filter((c) => c.parentId === parentId);

  return (
    <div
      ref={cardRef}
      className="w-full h-full snap-start snap-always relative flex flex-col justify-between flex-shrink-0 select-none bg-black overflow-hidden group/card"
    >
      {/* Video Canvas & Media Container */}
      <div className="absolute inset-0 bg-black cursor-pointer" onClick={handleVideoCanvasClick}>
        <video
          ref={videoRef}
          src={reel.videoUrl}
          poster={reel.thumbnailUrl}
          loop
          muted={isMuted}
          playsInline
          onTimeUpdate={handleTimeUpdate}
          className="w-full h-full object-cover"
        />

        {/* Double-Tap Big Center Heart Pop */}
        {showCenterHeart && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
            <Heart className="w-32 h-32 text-rose-500 fill-rose-500 drop-shadow-[0_10px_35px_rgba(244,63,94,0.8)] animate-float-up" />
          </div>
        )}

        {/* Floating Heart Particles */}
        {floatingHearts.map((h) => (
          <div
            key={h.id}
            className="absolute bottom-20 pointer-events-none z-30 animate-float-up"
            style={{ left: `${h.x}%` }}
          >
            <Heart
              style={{ width: `${h.size}px`, height: `${h.size}px` }}
              className="text-rose-500 fill-rose-500 drop-shadow-lg"
            />
          </div>
        ))}

        {/* Quick Pop Center Feedback Indicator (Play, Pause, Mute, Unmute) */}
        {centerIconPop && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30 animate-in zoom-in-50 fade-in duration-150">
            <div className="p-5 rounded-full bg-black/60 text-white backdrop-blur-md border border-white/20 shadow-2xl">
              {centerIconPop === 'play' && <Play className="w-10 h-10 fill-current ml-1" />}
              {centerIconPop === 'pause' && <Pause className="w-10 h-10 fill-current" />}
              {centerIconPop === 'mute' && <VolumeX className="w-10 h-10" />}
              {centerIconPop === 'unmute' && <Volume2 className="w-10 h-10" />}
            </div>
          </div>
        )}

        {/* Permanent Play overlay indicator when video is manually paused */}
        {!isPlaying && !isCommentsOpen && !centerIconPop && (
          <div className="absolute inset-0 bg-black/30 flex items-center justify-center animate-in fade-in duration-200 z-10">
            <div className="w-16 h-16 rounded-full bg-black/60 text-white flex items-center justify-center shadow-2xl border border-white/20 backdrop-blur-md">
              <Play className="w-8 h-8 fill-current ml-1" />
            </div>
          </div>
        )}
      </div>

      {/* Floating Toast Message Overlay */}
      {toastMessage && (
        <div className="absolute top-16 left-1/2 -translate-x-1/2 z-40 bg-slate-900/90 text-white border border-white/20 text-xs font-semibold px-4 py-2 rounded-full shadow-2xl backdrop-blur-md animate-in fade-in slide-in-from-top-2 duration-200">
          {toastMessage}
        </div>
      )}

      {/* Instagram Top Bar Header */}
      <div className="relative z-20 p-4 flex items-center justify-between bg-gradient-to-b from-black/80 via-black/30 to-transparent">
        <div className="flex items-center gap-2">
          <Camera className="w-5 h-5 text-white drop-shadow-md" />
          <span className="text-base font-extrabold text-white tracking-wide drop-shadow-md">Reels</span>
          <span className="text-[10px] bg-white/20 text-white font-bold px-2 py-0.5 rounded-full backdrop-blur-md ml-1">
            {index + 1} / {total}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleMuteClick}
            className="p-2 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60 transition-colors border border-white/10"
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-rose-300" /> : <Volume2 className="w-4 h-4 text-white" />}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFullscreen();
            }}
            className="p-2 rounded-full bg-black/40 text-white backdrop-blur-md hover:bg-black/60 transition-colors border border-white/10"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Right Side Action Column (Instagram Vertical Button Stack) */}
      <div className="absolute right-3 bottom-16 z-20 flex flex-col items-center gap-5">
        {/* Author Avatar with Follow Plus Badge */}
        <div className="relative group/avatar cursor-pointer">
          <img
            src={reel.author.avatar}
            alt={reel.author.displayName}
            className="w-11 h-11 rounded-full border-2 border-indigo-500 object-cover shadow-2xl"
          />
          {!isFollowing && (
            <button
              onClick={handleFollowToggle}
              className="absolute -bottom-1 left-1/2 -translate-x-1/2 bg-rose-500 text-white rounded-full p-0.5 shadow-lg border border-black hover:scale-110 transition-transform"
              title="Follow author"
            >
              <UserPlus className="w-3 h-3" />
            </button>
          )}
        </div>

        {/* Like Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onLikeReel(reel.id);
            if (!reel.isLiked) {
              triggerDoubleTapLike();
            }
          }}
          className="flex flex-col items-center gap-1 group/like"
        >
          <div
            className={`p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 transition-all group-active/like:scale-125 ${
              reel.isLiked ? 'text-rose-500 bg-rose-500/20 border-rose-500/40' : 'text-white hover:bg-black/60'
            }`}
          >
            <Heart className={`w-6 h-6 ${reel.isLiked ? 'fill-current' : ''}`} />
          </div>
          <span className="text-xs font-bold text-white drop-shadow-md">
            {reel.likesCount}
          </span>
        </button>

        {/* Comments Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsCommentsOpen(true);
          }}
          className="flex flex-col items-center gap-1 group/comment"
        >
          <div className="p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-black/60 transition-all group-active/comment:scale-110">
            <MessageCircle className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-white drop-shadow-md">
            {commentsCount}
          </span>
        </button>

        {/* Share Button */}
        <button
          onClick={handleShareClick}
          className="flex flex-col items-center gap-1 group/share"
        >
          <div className="p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 text-white hover:bg-black/60 transition-all group-active/share:scale-110">
            <Share2 className="w-6 h-6" />
          </div>
          <span className="text-xs font-bold text-white drop-shadow-md">
            {sharesCount}
          </span>
        </button>

        {/* Save Bookmark Button */}
        <button
          onClick={handleSaveToggle}
          className="flex flex-col items-center gap-1 group/save"
        >
          <div
            className={`p-3 rounded-full bg-black/40 backdrop-blur-md border border-white/10 transition-all group-active/save:scale-110 ${
              isSaved ? 'text-amber-400 bg-amber-400/20 border-amber-400/40' : 'text-white hover:bg-black/60'
            }`}
          >
            <Bookmark className={`w-6 h-6 ${isSaved ? 'fill-current' : ''}`} />
          </div>
        </button>

        {/* View Insights Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            setIsInsightsOpen(true);
          }}
          className="flex flex-col items-center gap-1 group/insights"
          title="View Reel Insights"
        >
          <div className="p-3 rounded-full bg-indigo-600/40 backdrop-blur-md border border-indigo-400/40 text-indigo-300 hover:bg-indigo-600/60 transition-all group-active/insights:scale-110 shadow-lg">
            <BarChart2 className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold text-indigo-200 drop-shadow-md">
            Insights
          </span>
        </button>

        {/* Rotating Audio Album Disc (Instagram Music Cover Spinning) */}
        <div className="pt-2">
          <div
            className={`w-10 h-10 rounded-full border-2 border-white/40 p-0.5 bg-black/60 shadow-2xl relative flex items-center justify-center ${
              isPlaying ? 'animate-spin' : ''
            }`}
            style={{ animationDuration: '6s' }}
          >
            <img
              src={reel.author.avatar}
              alt="Audio Cover"
              className="w-full h-full rounded-full object-cover"
            />
            <div className="absolute inset-0 rounded-full border border-black/40" />
            <Music className="w-3.5 h-3.5 text-white absolute bottom-0.5 right-0.5 drop-shadow-md" />
          </div>
        </div>
      </div>

      {/* Bottom Info Section (Caption, User Info, Audio Track) */}
      <div className="relative z-20 p-4 bg-gradient-to-t from-black via-black/70 to-transparent pr-20 space-y-2">
        {/* User Handle & Follow Button */}
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-bold text-white tracking-wide drop-shadow-md">
            @{reel.author.username}
          </span>
          {reel.author.isVerified && (
            <span className="text-indigo-400 text-xs bg-indigo-500/20 px-1.5 py-0.2 rounded-full border border-indigo-500/30 font-bold">
              ✓
            </span>
          )}
          <button
            onClick={handleFollowToggle}
            className={`text-xs font-semibold px-3 py-1 rounded-full transition-all ${
              isFollowing
                ? 'bg-white/20 text-white border border-white/30'
                : 'bg-white text-black font-bold hover:bg-slate-100 shadow-md'
            }`}
          >
            {isFollowing ? 'Following' : 'Follow'}
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              setIsInsightsOpen(true);
            }}
            className="text-xs font-semibold px-2.5 py-1 rounded-full bg-indigo-500/30 hover:bg-indigo-500/50 text-indigo-200 border border-indigo-400/30 transition-all flex items-center gap-1 shadow-md ml-auto"
            title="View Reel Analytics"
          >
            <BarChart2 className="w-3.5 h-3.5 text-indigo-300" />
            <span>View Insights</span>
          </button>
        </div>

        {/* Caption */}
        <div>
          <p
            className={`text-xs text-slate-100 leading-relaxed drop-shadow-md ${
              isCaptionExpanded ? '' : 'line-clamp-2'
            }`}
          >
            {reel.caption}
          </p>
          {reel.caption && reel.caption.length > 70 && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setIsCaptionExpanded(!isCaptionExpanded);
              }}
              className="text-[11px] font-bold text-slate-300 hover:text-white pt-0.5"
            >
              {isCaptionExpanded ? 'less' : 'more'}
            </button>
          )}
        </div>

        {/* Audio Track Marquee */}
        <div className="flex items-center gap-2 text-xs text-slate-200 font-medium pt-1">
          <Music className={`w-3.5 h-3.5 text-indigo-400 ${isPlaying ? 'animate-bounce' : ''}`} />
          <span className="truncate max-w-[200px]">
            {reel.musicTitle || 'Original Audio'} • {reel.musicArtist || reel.author.displayName}
          </span>
        </div>
      </div>

      {/* Bottom Video Playback Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-30">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 to-rose-500 transition-all duration-100 ease-linear"
          style={{ width: `${videoProgress}%` }}
        />
      </div>

      {/* INSTAGRAM COMMENTS DRAWER */}
      {isCommentsOpen && (
        <div
          className="absolute inset-0 z-40 bg-black/80 backdrop-blur-md flex flex-col justify-end animate-in fade-in slide-in-from-bottom duration-300"
          onClick={() => setIsCommentsOpen(false)}
        >
          <div
            className="w-full h-[80%] bg-slate-900 border-t border-slate-700/80 rounded-t-3xl flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-3.5 border-b border-slate-800 flex items-center justify-between bg-slate-900/90 relative">
              <div className="absolute top-2 left-1/2 -translate-x-1/2 w-10 h-1 bg-slate-700 rounded-full" />
              <div className="flex items-center gap-2 pt-1">
                <span className="text-sm font-bold text-white tracking-tight">Comments</span>
                <span className="text-xs bg-indigo-500/20 text-indigo-300 font-semibold px-2 py-0.5 rounded-full border border-indigo-500/30">
                  {commentsCount}
                </span>
              </div>
              <button
                onClick={() => setIsCommentsOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Comments List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 no-scrollbar">
              {isLoadingComments ? (
                <div className="flex flex-col items-center justify-center h-32 text-slate-400 text-xs space-y-2">
                  <div className="w-6 h-6 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <span>Loading comments...</span>
                </div>
              ) : topLevelComments.length === 0 ? (
                <div className="text-center py-10 text-slate-400 text-xs space-y-1">
                  <MessageCircle className="w-8 h-8 text-slate-600 mx-auto" />
                  <p className="font-semibold">No comments yet</p>
                  <p className="text-slate-500">Start the conversation!</p>
                </div>
              ) : (
                topLevelComments.map((comment) => {
                  const replies = getRepliesForComment(comment.id);
                  const isExpanded = expandedReplies[comment.id] || false;

                  return (
                    <div key={comment.id} className="space-y-2">
                      <div className="flex gap-3 text-xs group">
                        <img
                          src={comment.author.avatar}
                          alt={comment.author.displayName}
                          className="w-8 h-8 rounded-full object-cover border border-slate-700 flex-shrink-0"
                        />
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="font-bold text-white">
                              {comment.author.displayName || comment.author.username}
                            </span>
                            {comment.author.isVerified && (
                              <span className="text-indigo-400 text-[10px]">✓</span>
                            )}
                            <span className="text-[10px] text-slate-400 ml-auto">
                              {new Date(comment.createdAt).toLocaleTimeString([], {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </span>
                          </div>

                          <p className="text-slate-200 leading-relaxed break-words">{comment.content}</p>

                          <div className="flex items-center gap-3 pt-0.5 text-[11px] font-semibold text-slate-400">
                            <button
                              onClick={() =>
                                setReplyingTo({ id: comment.id, username: comment.author.username })
                              }
                              className="hover:text-indigo-400 transition-colors"
                            >
                              Reply
                            </button>
                            {replies.length > 0 && !isExpanded && (
                              <button
                                onClick={() =>
                                  setExpandedReplies((prev) => ({
                                    ...prev,
                                    [comment.id]: true,
                                  }))
                                }
                                className="text-indigo-400 hover:underline font-semibold"
                              >
                                View {replies.length} {replies.length === 1 ? 'reply' : 'replies'}
                              </button>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggleLikeComment(comment.id)}
                          className="flex flex-col items-center gap-0.5 pt-0.5 text-slate-400 hover:text-rose-400 transition-colors"
                        >
                          <Heart
                            className={`w-4 h-4 ${
                              comment.isLiked ? 'text-rose-500 fill-rose-500' : ''
                            }`}
                          />
                          <span className="text-[10px]">{comment.likesCount}</span>
                        </button>
                      </div>

                      {/* Nested Replies */}
                      {replies.length > 0 && isExpanded && (
                        <div className="ml-6 pl-3 border-l-2 border-indigo-500/30 space-y-2.5 pt-1">
                          {replies.map((reply) => (
                            <div key={reply.id} className="flex gap-2.5 text-xs">
                              <CornerDownRight className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0 mt-1" />
                              <img
                                src={reply.author.avatar}
                                alt={reply.author.displayName}
                                className="w-6 h-6 rounded-full object-cover border border-slate-700 flex-shrink-0"
                              />
                              <div className="flex-1 space-y-0.5">
                                <div className="flex items-center gap-1.5">
                                  <span className="font-bold text-white text-[11px]">
                                    {reply.author.displayName || reply.author.username}
                                  </span>
                                </div>
                                <p className="text-slate-200 leading-snug break-words text-[11px]">
                                  {reply.content}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Replying Banner */}
            {replyingTo && (
              <div className="px-4 py-1.5 bg-indigo-950/60 border-t border-indigo-500/30 flex items-center justify-between text-xs text-indigo-200">
                <span className="flex items-center gap-1 font-medium">
                  <CornerDownRight className="w-3.5 h-3.5 text-indigo-400" />
                  Replying to <strong className="text-white">@{replyingTo.username}</strong>
                </span>
                <button
                  onClick={() => setReplyingTo(null)}
                  className="p-0.5 rounded-full hover:bg-indigo-900/50 text-indigo-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Input Bar */}
            <form
              onSubmit={handleAddComment}
              className="p-3 border-t border-slate-800 bg-slate-900 flex items-center gap-2"
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.displayName}
                className="w-8 h-8 rounded-full object-cover border border-indigo-500/50 flex-shrink-0"
              />
              <input
                type="text"
                value={commentInput}
                onChange={(e) => setCommentInput(e.target.value)}
                placeholder={
                  replyingTo ? `Reply to @${replyingTo.username}...` : 'Add a comment...'
                }
                className="flex-1 bg-slate-800 text-white placeholder-slate-400 text-xs rounded-full px-3 py-2 border border-slate-700 focus:outline-none focus:border-indigo-500 transition-colors"
              />
              <button
                type="submit"
                disabled={!commentInput.trim()}
                className="p-2 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white disabled:opacity-40 transition-all flex-shrink-0 shadow-md"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* REEL INSIGHTS MODAL */}
      {isInsightsOpen && (
        <div
          className="absolute inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 animate-in fade-in duration-200"
          onClick={() => setIsInsightsOpen(false)}
        >
          <div
            className="bg-slate-900 border border-slate-700/80 rounded-3xl w-full max-w-lg p-4 sm:p-5 text-white shadow-2xl overflow-y-auto max-h-[90vh] space-y-4 relative no-scrollbar"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-500/20 text-indigo-400 rounded-xl border border-indigo-500/30">
                  <BarChart2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold text-white">Reel Insights & Analytics</h3>
                  <p className="text-[11px] text-slate-400">
                    Performance for @{reel.author.username}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsInsightsOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Quick Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="bg-slate-800/80 border border-slate-700/60 p-2.5 rounded-2xl">
                <div className="flex items-center gap-1.5 text-indigo-400 text-[11px] font-semibold mb-1">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Avg Watch Time</span>
                </div>
                <div className="text-lg font-black text-white">8.4s</div>
                <div className="text-[10px] text-emerald-400 font-bold mt-0.5">70% Retention</div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/60 p-2.5 rounded-2xl">
                <div className="flex items-center gap-1.5 text-rose-400 text-[11px] font-semibold mb-1">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Engagement</span>
                </div>
                <div className="text-lg font-black text-white">
                  {(((reel.likesCount + commentsCount + sharesCount) / (reel.viewsCount || 12450)) * 100).toFixed(1)}%
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {reel.likesCount + commentsCount + sharesCount} actions
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/60 p-2.5 rounded-2xl">
                <div className="flex items-center gap-1.5 text-amber-400 text-[11px] font-semibold mb-1">
                  <Eye className="w-3.5 h-3.5" />
                  <span>Total Plays</span>
                </div>
                <div className="text-lg font-black text-white">
                  {(reel.viewsCount || 12450).toLocaleString()}
                </div>
                <div className="text-[10px] text-emerald-400 font-bold mt-0.5">+14% vs avg</div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/60 p-2.5 rounded-2xl">
                <div className="flex items-center gap-1.5 text-sky-400 text-[11px] font-semibold mb-1">
                  <Users className="w-3.5 h-3.5" />
                  <span>Reach</span>
                </div>
                <div className="text-lg font-black text-white">
                  {Math.round((reel.viewsCount || 12450) * 0.85).toLocaleString()}
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">85% non-followers</div>
              </div>
            </div>

            {/* Audience Retention Area Chart */}
            <div className="bg-slate-800/60 border border-slate-700/60 p-3 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-indigo-400" />
                  Audience Watch Time Retention
                </span>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 font-semibold px-2 py-0.5 rounded-full border border-indigo-500/30">
                  Duration: 12.0s
                </span>
              </div>
              <div className="h-36 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={[
                      { timestamp: '0s', retention: 100 },
                      { timestamp: '3s', retention: 86 },
                      { timestamp: '6s', retention: 74 },
                      { timestamp: '9s', retention: 68 },
                      { timestamp: '12s', retention: 62 },
                    ]}
                    margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="retentionGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.8} />
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="timestamp" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} unit="%" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        fontSize: '11px',
                        color: '#fff',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="retention"
                      stroke="#818cf8"
                      strokeWidth={2}
                      fillOpacity={1}
                      fill="url(#retentionGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Weekly Activity Bar Chart */}
            <div className="bg-slate-800/60 border border-slate-700/60 p-3 rounded-2xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <BarChart2 className="w-4 h-4 text-rose-400" />
                  Weekly Plays & Engagement Trend
                </span>
                <span className="text-[10px] text-slate-400 font-medium">Last 7 Days</span>
              </div>
              <div className="h-36 w-full pt-2">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={[
                      { day: 'Mon', views: Math.round((reel.viewsCount || 12450) * 0.08), likes: Math.round(reel.likesCount * 0.08) },
                      { day: 'Tue', views: Math.round((reel.viewsCount || 12450) * 0.12), likes: Math.round(reel.likesCount * 0.12) },
                      { day: 'Wed', views: Math.round((reel.viewsCount || 12450) * 0.18), likes: Math.round(reel.likesCount * 0.18) },
                      { day: 'Thu', views: Math.round((reel.viewsCount || 12450) * 0.15), likes: Math.round(reel.likesCount * 0.15) },
                      { day: 'Fri', views: Math.round((reel.viewsCount || 12450) * 0.22), likes: Math.round(reel.likesCount * 0.22) },
                      { day: 'Sat', views: Math.round((reel.viewsCount || 12450) * 0.15), likes: Math.round(reel.likesCount * 0.15) },
                      { day: 'Sun', views: Math.round((reel.viewsCount || 12450) * 0.10), likes: Math.round(reel.likesCount * 0.10) },
                    ]}
                    margin={{ top: 5, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                    <XAxis dataKey="day" stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#0f172a',
                        borderColor: '#334155',
                        borderRadius: '12px',
                        fontSize: '11px',
                        color: '#fff',
                      }}
                    />
                    <Bar dataKey="views" fill="#818cf8" radius={[4, 4, 0, 0]} name="Plays" />
                    <Bar dataKey="likes" fill="#f43f5e" radius={[4, 4, 0, 0]} name="Likes" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Close Button */}
            <button
              onClick={() => setIsInsightsOpen(false)}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-colors"
            >
              Done Viewing Insights
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export const ReelPlayer: React.FC<ReelPlayerProps> = ({ reels, currentUser, onLikeReel }) => {
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const toggleFullscreen = () => {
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

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        setIsFullscreen(false);
        if (document.exitFullscreen && document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen]);

  if (!reels || reels.length === 0) {
    return <div className="text-center py-12 text-slate-500">No reels available.</div>;
  }

  const scrollNext = () => {
    const container = containerRef.current;
    if (!container) return;
    container.scrollBy({ top: container.clientHeight, behavior: 'smooth' });
  };

  const scrollPrev = () => {
    const container = containerRef.current;
    if (!container) return;
    container.scrollBy({ top: -container.clientHeight, behavior: 'smooth' });
  };

  const handleWheelScroll = (e: React.WheelEvent<HTMLDivElement>) => {
    const container = containerRef.current;
    if (!container) return;
    if (Math.abs(e.deltaY) > 15) {
      e.preventDefault();
      if (e.deltaY > 0) {
        scrollNext();
      } else {
        scrollPrev();
      }
    }
  };

  return (
    <div
      className={`relative w-full transition-all duration-300 flex justify-center items-center ${
        isFullscreen
          ? 'fixed inset-0 z-50 w-full h-full bg-black'
          : 'w-full h-[calc(100vh-5rem)] md:h-[calc(100vh-2rem)]'
      }`}
    >
      {/* Scrollable Container with Instagram Vertical Snap */}
      <div
        ref={containerRef}
        onWheel={handleWheelScroll}
        className={`w-full max-w-md h-full bg-black overflow-y-scroll snap-y snap-mandatory scroll-smooth no-scrollbar relative transition-all duration-300 ${
          isFullscreen ? 'max-w-none rounded-none border-none shadow-none' : 'rounded-2xl md:rounded-3xl border border-slate-800 shadow-2xl'
        }`}
      >
        {reels.map((reel, idx) => (
          <SingleReelCard
            key={reel.id}
            reel={reel}
            currentUser={currentUser}
            isMuted={isMuted}
            isFullscreen={isFullscreen}
            onToggleMute={() => setIsMuted((prev) => !prev)}
            onToggleFullscreen={toggleFullscreen}
            onLikeReel={onLikeReel}
            containerRef={containerRef}
            index={idx}
            total={reels.length}
            onScrollNext={scrollNext}
            onScrollPrev={scrollPrev}
          />
        ))}
      </div>

      {/* Floating Scroll Nav Arrows on Desktop Right Side */}
      <div className="hidden lg:flex absolute right-6 top-1/2 -translate-y-1/2 z-30 flex-col gap-3">
        <button
          type="button"
          onClick={scrollPrev}
          className="p-3 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 border border-slate-700 shadow-xl backdrop-blur-md transition-all active:scale-95"
          title="Previous Reel (Scroll Up)"
        >
          <ChevronUp className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={scrollNext}
          className="p-3 rounded-full bg-slate-900/80 text-white hover:bg-slate-800 border border-slate-700 shadow-xl backdrop-blur-md transition-all active:scale-95"
          title="Next Reel (Scroll Down)"
        >
          <ChevronDown className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};
