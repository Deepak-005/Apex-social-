import React, { useState, useEffect, useRef } from 'react';
import { RefreshCw, ArrowDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Analytics } from '@vercel/analytics/react';
import { Navigation } from './components/Navigation';
import { StoryTray } from './components/StoryTray';
import { PostCard } from './components/PostCard';
import { PostComposerModal } from './components/PostComposerModal';
import { ReelPlayer } from './components/ReelPlayer';
import { ChatView } from './components/ChatView';
import { WebRTCCallModal } from './components/WebRTCCallModal';
import { UserProfileView } from './components/UserProfileView';
import { ExploreView } from './components/ExploreView';
import { NotificationsView } from './components/NotificationsView';
import { SettingsView } from './components/SettingsView';
import { OfflineStatusBar, QueuedAction } from './components/OfflineStatusBar';
import {
  InstagramSplashScreen,
  InstagramStorySkeleton,
  InstagramPostSkeleton,
  InstagramFeedSkeleton,
  InstagramExploreSkeleton,
  InstagramProfileSkeleton,
  InstagramPullToRefreshIndicator,
} from './components/InstagramLoadingUI';
import { User, Post, Story, Reel, Conversation, AppNotification } from './types';

const TABS_ORDER = ['feed', 'explore', 'reels', 'chat', 'notifications', 'profile', 'settings'];

const TAB_LABELS: Record<string, string> = {
  feed: 'Home Feed',
  explore: 'Explore',
  reels: 'Reels',
  chat: 'Messages',
  notifications: 'Notifications',
  profile: 'Profile',
  settings: 'Settings',
};

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<string>(() => {
    try {
      return localStorage.getItem('socialengine_active_tab') || 'feed';
    } catch (e) {
      return 'feed';
    }
  });
  const [feedTab, setFeedTab] = useState<'for_you' | 'following' | 'trending'>('for_you');

  useEffect(() => {
    try {
      localStorage.setItem('socialengine_active_tab', activeTab);
    } catch (e) {}
  }, [activeTab]);

  // Loading UI States
  const [isAppInitialLoading, setIsAppInitialLoading] = useState(true);
  const [isSplashFadingOut, setIsSplashFadingOut] = useState(false);
  const [isFeedLoading, setIsFeedLoading] = useState(true);

  // Core Data Collections
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [reels, setReels] = useState<Reel[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [allUsers, setAllUsers] = useState<User[]>([]);

  // Selected Profile for Viewing
  const [selectedProfileUser, setSelectedProfileUser] = useState<User | null>(null);

  // Modals & Active Calls
  const [isComposerOpen, setIsComposerOpen] = useState(false);
  const [activeCall, setActiveCall] = useState<{
    recipient: User;
    type: 'voice' | 'video';
  } | null>(null);

  // Offline Actions Queue State & Local Persistence
  const [queuedActions, setQueuedActions] = useState<QueuedAction[]>(() => {
    try {
      const saved = localStorage.getItem('socialengine_offline_queue');
      return saved ? JSON.parse(saved) : [];
    } catch (e) {
      return [];
    }
  });
  const [isSyncingQueue, setIsSyncingQueue] = useState(false);

  // Navigation and Swipe Handlers
  const handleNavigateTab = (targetTab: string) => {
    setActiveTab(targetTab);
    if (targetTab === 'profile') {
      setSelectedProfileUser(currentUser);
    }
  };

  const handleSwipeNext = () => {
    if (isComposerOpen || activeCall) return;
    const currentIndex = TABS_ORDER.indexOf(activeTab);
    if (currentIndex < TABS_ORDER.length - 1) {
      const nextTab = TABS_ORDER[currentIndex + 1];
      setActiveTab(nextTab);
      if (nextTab === 'profile') {
        setSelectedProfileUser(currentUser);
      }
    }
  };

  const handleSwipePrev = () => {
    if (isComposerOpen || activeCall) return;
    const currentIndex = TABS_ORDER.indexOf(activeTab);
    if (currentIndex > 0) {
      const prevTab = TABS_ORDER[currentIndex - 1];
      setActiveTab(prevTab);
      if (prevTab === 'profile') {
        setSelectedProfileUser(currentUser);
      }
    }
  };

  // Keyboard Navigation Shortcuts: Alt+Left / Alt+Right or [ / ]
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        (e.target as HTMLElement)?.isContentEditable ||
        isComposerOpen ||
        activeCall
      ) {
        return;
      }

      if ((e.altKey && e.key === 'ArrowRight') || e.key === ']') {
        e.preventDefault();
        handleSwipeNext();
      } else if ((e.altKey && e.key === 'ArrowLeft') || e.key === '[') {
        e.preventDefault();
        handleSwipePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, isComposerOpen, activeCall, currentUser]);

  useEffect(() => {
    try {
      localStorage.setItem('socialengine_offline_queue', JSON.stringify(queuedActions));
    } catch (e) {
      console.error(e);
    }
  }, [queuedActions]);

  const queueOfflineAction = (type: QueuedAction['type'], description: string, payload: any) => {
    const newAction: QueuedAction = {
      id: `${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type,
      description,
      timestamp: Date.now(),
      payload,
    };
    setQueuedActions((prev) => [...prev, newAction]);
  };

  const syncOfflineQueue = async () => {
    if (queuedActions.length === 0 || isSyncingQueue) return;
    setIsSyncingQueue(true);
    try {
      const currentQueue = [...queuedActions];
      for (const act of currentQueue) {
        try {
          if (act.type === 'like_post') {
            await fetch(`/api/posts/${act.payload.postId}/like`, { method: 'POST' });
          } else if (act.type === 'save_post') {
            await fetch(`/api/posts/${act.payload.postId}/save`, { method: 'POST' });
          } else if (act.type === 'share_post') {
            await fetch(`/api/posts/${act.payload.postId}/share`, { method: 'POST' });
          } else if (act.type === 'delete_post') {
            await fetch(`/api/posts/${act.payload.postId}`, { method: 'DELETE' });
          } else if (act.type === 'create_post') {
            await fetch('/api/posts', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(act.payload),
            });
          } else if (act.type === 'like_reel') {
            await fetch(`/api/reels/${act.payload.reelId}/like`, { method: 'POST' });
          } else if (act.type === 'follow_user') {
            await fetch(`/api/users/${act.payload.userId}/follow`, { method: 'POST' });
          }
        } catch (err) {
          console.error('Error syncing queued item:', act, err);
        }
      }
      setQueuedActions([]);
      handleRefreshAll();
    } catch (err) {
      console.error('Failed processing offline queue:', err);
    } finally {
      setIsSyncingQueue(false);
    }
  };

  // Initial Data Fetch
  useEffect(() => {
    // Splash screen timer for authentic Instagram loading experience
    const splashTimer = setTimeout(() => {
      setIsSplashFadingOut(true);
      setTimeout(() => {
        setIsAppInitialLoading(false);
      }, 500);
    }, 1200);

    // 1. Get Me
    fetch('/api/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setCurrentUser(data.user);
          setSelectedProfileUser(data.user);
        }
      })
      .catch(console.error);

    // 2. Load Feed
    fetchPosts('for_you');

    // 3. Load Stories
    fetch('/api/stories')
      .then((res) => res.json())
      .then((data) => setStories(data.stories || []))
      .catch(console.error);

    // 4. Load Reels
    fetch('/api/reels')
      .then((res) => res.json())
      .then((data) => setReels(data.reels || []))
      .catch(console.error);

    // 5. Load Chats
    fetch('/api/chats')
      .then((res) => res.json())
      .then((data) => setConversations(data.conversations || []))
      .catch(console.error);

    // 6. Load Notifications
    fetch('/api/notifications')
      .then((res) => res.json())
      .then((data) => setNotifications(data.notifications || []))
      .catch(console.error);

    // 7. Load Users list
    fetch('/api/admin/users')
      .then((res) => res.json())
      .then((data) => setAllUsers(data.users || []))
      .catch(console.error);

    return () => clearTimeout(splashTimer);
  }, []);

  // Pull-To-Refresh State & Gestures
  const [isPullRefreshing, setIsPullRefreshing] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshToast, setRefreshToast] = useState<string | null>(null);

  const handleRefreshAll = async () => {
    setIsPullRefreshing(true);
    setIsFeedLoading(true);
    setPullDistance(60);
    try {
      await Promise.all([
        fetch(`/api/posts/feed?tab=${feedTab}`)
          .then((r) => r.json())
          .then((data) => setPosts(data.posts || [])),
        fetch('/api/stories')
          .then((r) => r.json())
          .then((data) => setStories(data.stories || [])),
        fetch('/api/reels')
          .then((r) => r.json())
          .then((data) => setReels(data.reels || [])),
        fetch('/api/chats')
          .then((r) => r.json())
          .then((data) => setConversations(data.conversations || [])),
        fetch('/api/notifications')
          .then((r) => r.json())
          .then((data) => setNotifications(data.notifications || [])),
      ]);
      setRefreshToast('Instagram Feed updated! ✨');
      setTimeout(() => setRefreshToast(null), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setIsFeedLoading(false);
      setTimeout(() => {
        setIsPullRefreshing(false);
        setPullDistance(0);
      }, 500);
    }
  };

  const touchStartXRef = useRef<number>(0);
  const touchStartYRef = useRef<number>(0);
  const touchStartTimeRef = useRef<number>(0);
  const isSwipeCandidateRef = useRef<boolean>(false);
  const isPullingRef = useRef<boolean>(false);

  const isInsideNoSwipeElement = (target: EventTarget | null): boolean => {
    if (!(target instanceof HTMLElement)) return false;

    // Ignore interactive elements
    if (
      target.closest(
        'input, textarea, select, button, [role="slider"], [data-no-swipe], .no-swipe, video, audio'
      )
    ) {
      return true;
    }

    // Ignore horizontally scrollable containers (like StoryTray or media carousels)
    let curr: HTMLElement | null = target;
    while (curr && curr !== document.body) {
      if (curr.scrollWidth > curr.clientWidth + 10) {
        const overflowX = window.getComputedStyle(curr).overflowX;
        if (overflowX === 'auto' || overflowX === 'scroll') {
          return true;
        }
      }
      curr = curr.parentElement;
    }
    return false;
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (isComposerOpen || activeCall) return;

    const touch = e.touches[0];
    touchStartXRef.current = touch.clientX;
    touchStartYRef.current = touch.clientY;
    touchStartTimeRef.current = Date.now();
    isSwipeCandidateRef.current = !isInsideNoSwipeElement(e.target);

    if (activeTab === 'feed' && window.scrollY === 0) {
      isPullingRef.current = true;
    } else {
      isPullingRef.current = false;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const deltaX = touch.clientX - touchStartXRef.current;
    const deltaY = touch.clientY - touchStartYRef.current;

    // If clearly swiping horizontally, cancel vertical pull
    if (Math.abs(deltaX) > Math.abs(deltaY) && Math.abs(deltaX) > 15) {
      isPullingRef.current = false;
      if (pullDistance > 0) setPullDistance(0);
      return;
    }

    if (!isPullingRef.current || window.scrollY > 0) return;
    if (deltaY > 0) {
      const distance = Math.min(85, Math.pow(deltaY, 0.82));
      setPullDistance(distance);
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (isPullingRef.current) {
      isPullingRef.current = false;
      if (pullDistance > 50) {
        handleRefreshAll();
      } else {
        setPullDistance(0);
      }
    }

    // Process Left / Right Swipe
    if (isSwipeCandidateRef.current && e.changedTouches && e.changedTouches.length > 0) {
      const touch = e.changedTouches[0];
      const deltaX = touch.clientX - touchStartXRef.current;
      const deltaY = touch.clientY - touchStartYRef.current;
      const elapsed = Date.now() - touchStartTimeRef.current;

      // Minimum swipe distance of 45px, predominantly horizontal, within 800ms
      if (
        Math.abs(deltaX) >= 45 &&
        Math.abs(deltaX) > Math.abs(deltaY) * 1.15 &&
        elapsed < 800
      ) {
        if (deltaX < 0) {
          // Swipe Left -> Next Tab (e.g. Feed -> Explore -> Reels -> Chat -> Notifications -> Profile)
          handleSwipeNext();
        } else {
          // Swipe Right -> Previous Tab (e.g. Profile -> Notifications -> Chat -> Reels -> Explore -> Feed)
          handleSwipePrev();
        }
      }
    }
  };

  const fetchPosts = (tab: string) => {
    setIsFeedLoading(true);
    fetch(`/api/posts/feed?tab=${tab}`)
      .then((res) => res.json())
      .then((data) => {
        setPosts(data.posts || []);
      })
      .catch(console.error)
      .finally(() => {
        setIsFeedLoading(false);
      });
  };

  const handleFeedTabChange = (tab: 'for_you' | 'following' | 'trending') => {
    setFeedTab(tab);
    fetchPosts(tab);
  };

  // User Actions: Post Likes, Saves, Shares, Deletes
  const handleLikePost = async (postId: string) => {
    // Optimistic local update
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id !== postId) return p;
        const nextLiked = !p.isLiked;
        return {
          ...p,
          isLiked: nextLiked,
          likesCount: nextLiked ? p.likesCount + 1 : Math.max(0, p.likesCount - 1),
        };
      })
    );

    if (!navigator.onLine) {
      queueOfflineAction('like_post', `Liked post`, { postId });
      return;
    }

    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) =>
          p.id === postId
            ? { ...p, isLiked: data.isLiked, likesCount: data.likesCount }
            : p
        )
      );
    } catch (err) {
      queueOfflineAction('like_post', `Liked post`, { postId });
    }
  };

  const handleSavePost = async (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, isSaved: !p.isSaved } : p))
    );

    if (!navigator.onLine) {
      queueOfflineAction('save_post', `Saved post`, { postId });
      return;
    }

    try {
      const res = await fetch(`/api/posts/${postId}/save`, { method: 'POST' });
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, isSaved: data.isSaved } : p))
      );
    } catch (err) {
      queueOfflineAction('save_post', `Saved post`, { postId });
    }
  };

  const handleSharePost = async (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, sharesCount: p.sharesCount + 1 } : p))
    );
    alert('Post link copied to clipboard!');

    if (!navigator.onLine) {
      queueOfflineAction('share_post', `Shared post`, { postId });
      return;
    }

    try {
      const res = await fetch(`/api/posts/${postId}/share`, { method: 'POST' });
      const data = await res.json();
      setPosts((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, sharesCount: data.sharesCount } : p))
      );
    } catch (err) {
      queueOfflineAction('share_post', `Shared post`, { postId });
    }
  };

  const handleDeletePost = async (postId: string) => {
    setPosts((prev) => prev.filter((p) => p.id !== postId));

    if (!navigator.onLine) {
      queueOfflineAction('delete_post', `Deleted post`, { postId });
      return;
    }

    try {
      await fetch(`/api/posts/${postId}`, { method: 'DELETE' });
    } catch (err) {
      queueOfflineAction('delete_post', `Deleted post`, { postId });
    }
  };

  const handleReportContent = async (targetType: string, targetId: string) => {
    try {
      await fetch('/api/users/report', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetType,
          targetId,
          reason: 'Inappropriate content / Spam',
        }),
      });
      alert('Report submitted for admin review!');
    } catch (err) {
      console.error(err);
    }
  };

  // Add New Story
  const handleAddStory = async (mediaUrl: string, type: 'image' | 'video', poll?: any) => {
    try {
      const res = await fetch('/api/stories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mediaUrl, type, poll }),
      });
      const data = await res.json();
      if (data.story) {
        setStories((prev) => [data.story, ...prev]);
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Vote on Story Poll
  const handleVoteStoryPoll = async (storyId: string, optionId: string) => {
    try {
      const res = await fetch(`/api/stories/${storyId}/vote`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ optionId }),
      });
      const data = await res.json();
      if (data.story) {
        setStories((prev) => prev.map((s) => (s.id === storyId ? data.story : s)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create New Post
  const handlePostCreated = async (postData: any) => {
    const tempPost: Post = {
      id: `temp_${Date.now()}`,
      userId: currentUser!.id,
      author: currentUser!,
      type: postData.type || 'image',
      caption: postData.caption || '',
      mediaUrls: postData.mediaUrls || (postData.mediaUrl ? [postData.mediaUrl] : []),
      hashtags: postData.tags || [],
      mentions: [],
      location: postData.location,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      commentsCount: 0,
      sharesCount: 0,
      isLiked: false,
      isSaved: false,
    };
    setPosts((prev) => [tempPost, ...prev]);

    if (!navigator.onLine) {
      queueOfflineAction('create_post', `Created new post`, postData);
      return;
    }

    try {
      const res = await fetch('/api/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(postData),
      });
      const data = await res.json();
      if (data.post) {
        setPosts((prev) => prev.map((p) => (p.id === tempPost.id ? data.post : p)));
      }
    } catch (err) {
      queueOfflineAction('create_post', `Created new post`, postData);
    }
  };

  // Create New Reel
  const handleReelCreated = async (reelData: any) => {
    try {
      const res = await fetch('/api/reels', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reelData),
      });
      const data = await res.json();
      if (data.reel) {
        setReels((prev) => [data.reel, ...prev]);
        setActiveTab('reels');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Reel Like
  const handleLikeReel = async (reelId: string) => {
    setReels((prev) =>
      prev.map((r) => {
        if (r.id !== reelId) return r;
        const nextLiked = !r.isLiked;
        return {
          ...r,
          isLiked: nextLiked,
          likesCount: nextLiked ? r.likesCount + 1 : Math.max(0, r.likesCount - 1),
        };
      })
    );

    if (!navigator.onLine) {
      queueOfflineAction('like_reel', `Liked reel`, { reelId });
      return;
    }

    try {
      const res = await fetch(`/api/reels/${reelId}/like`, { method: 'POST' });
      const data = await res.json();
      setReels((prev) =>
        prev.map((r) =>
          r.id === reelId
            ? { ...r, isLiked: data.isLiked, likesCount: data.likesCount }
            : r
        )
      );
    } catch (err) {
      queueOfflineAction('like_reel', `Liked reel`, { reelId });
    }
  };

  // Follow User
  const handleFollowToggle = async (userId: string) => {
    setAllUsers((prev) =>
      prev.map((u) => {
        if (u.id !== userId) return u;
        const nextFollowing = !u.isFollowing;
        return {
          ...u,
          isFollowing: nextFollowing,
          followersCount: nextFollowing ? u.followersCount + 1 : Math.max(0, u.followersCount - 1),
        };
      })
    );

    if (!navigator.onLine) {
      queueOfflineAction('follow_user', `Followed/Unfollowed user`, { userId });
      return;
    }

    try {
      const res = await fetch(`/api/users/${userId}/follow`, { method: 'POST' });
      const data = await res.json();
      setAllUsers((prev) =>
        prev.map((u) =>
          u.id === userId
            ? { ...u, isFollowing: data.isFollowing, followersCount: data.followersCount }
            : u
        )
      );
    } catch (err) {
      queueOfflineAction('follow_user', `Followed/Unfollowed user`, { userId });
    }
  };

  // Start Call
  const handleStartCall = (recipient: User, type: 'voice' | 'video') => {
    setActiveCall({ recipient, type });
  };

  // Switch User (Demo Utility)
  const handleSwitchUser = () => {
    const usernames = ['alex_nexus', 'maya_design', 'leo_tech', 'sophia_travels'];
    const currentIdx = usernames.indexOf(currentUser?.username || 'alex_nexus');
    const nextUsername = usernames[(currentIdx + 1) % usernames.length];

    fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ usernameOrEmail: nextUsername }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.user) {
          setCurrentUser(data.user);
          setSelectedProfileUser(data.user);
        }
      });
  };

  if (!currentUser) {
    return <InstagramSplashScreen />;
  }

  const unreadChatCount = conversations.reduce((acc, c) => acc + c.unreadCount, 0);
  const unreadNotifCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-800 flex flex-col antialiased selection:bg-indigo-600 selection:text-white relative">
      {/* Subtle Offline Status Indicator & Sync Manager */}
      <OfflineStatusBar
        queuedActions={queuedActions}
        onSyncQueue={syncOfflineQueue}
        onClearQueue={() => setQueuedActions([])}
        isSyncing={isSyncingQueue}
      />

      <div className="flex-1 flex flex-col md:flex-row relative">
        {/* Instagram Launcher Splash Screen */}
        {isAppInitialLoading && (
          <InstagramSplashScreen fadeOut={isSplashFadingOut} />
        )}

        {/* Navigation (Sidebar & Header & Bottom Bar) */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={handleNavigateTab}
        currentUser={currentUser}
        unreadChatCount={unreadChatCount}
        unreadNotifCount={unreadNotifCount}
        onOpenComposer={() => setIsComposerOpen(true)}
        onSwitchUser={handleSwitchUser}
        onRefresh={handleRefreshAll}
        isRefreshing={isPullRefreshing}
      />

      {/* Floating Refresh Success Toast Notification */}
      {refreshToast && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-white text-xs font-bold px-4 py-2.5 rounded-full shadow-2xl border border-slate-700/80 flex items-center gap-2 animate-in fade-in slide-in-from-top-3 duration-200">
          <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>{refreshToast}</span>
        </div>
      )}

      {/* Main Content Body with Global Left/Right Swipe Gestures */}
      <main
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`flex-1 w-full mx-auto select-none md:select-auto ${
          activeTab === 'reels'
            ? 'max-w-none p-0 pb-16 md:pb-0 overflow-hidden bg-black'
            : 'max-w-4xl p-3 md:p-6 pb-20 md:pb-6 overflow-x-hidden'
        }`}
      >
        <div className="w-full">
            {/* VIEW 1: HOME FEED */}
            {activeTab === 'feed' && (
              <div
                className="space-y-4 relative transition-transform duration-100 ease-out"
                style={{
                  transform: pullDistance > 0 ? `translateY(${pullDistance * 0.6}px)` : 'none',
                }}
              >
                {/* Pull-To-Refresh Visual Indicator Banner */}
                <InstagramPullToRefreshIndicator
                  pullDistance={pullDistance}
                  isRefreshing={isPullRefreshing}
                  onManualRefresh={handleRefreshAll}
                />

                {/* 24-Hour Stories Bar */}
                <StoryTray
                  stories={stories}
                  currentUser={currentUser}
                  onAddStory={handleAddStory}
                  onVotePoll={handleVoteStoryPoll}
                  isLoading={isFeedLoading || isPullRefreshing || (stories.length === 0 && isAppInitialLoading)}
                />

                {/* Feed Filter Tabs & Manual Refresh */}
                <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                  <div className="flex items-center gap-2">
                    {[
                      { id: 'for_you', label: 'For You' },
                      { id: 'following', label: 'Following' },
                      { id: 'trending', label: 'Trending 🔥' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => handleFeedTabChange(tab.id as any)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all ${
                          feedTab === tab.id
                            ? 'bg-indigo-600 text-white shadow-sm'
                            : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={handleRefreshAll}
                      disabled={isPullRefreshing}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-slate-700 hover:text-indigo-600 hover:border-indigo-300 text-xs font-bold shadow-xs hover:shadow-sm transition-all active:scale-95 disabled:opacity-50"
                      title="Reload & Refresh Feed"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 text-indigo-600 ${isPullRefreshing ? 'animate-spin' : ''}`} />
                      <span className="hidden sm:inline">{isPullRefreshing ? 'Refreshing...' : 'Refresh'}</span>
                    </button>
                  </div>
                </div>

                {/* Posts List or Shimmer Skeletons */}
                {isFeedLoading || isPullRefreshing || (posts.length === 0 && isAppInitialLoading) ? (
                  <div className="space-y-4">
                    <InstagramPostSkeleton />
                    <InstagramPostSkeleton />
                    <InstagramPostSkeleton />
                  </div>
                ) : (
                  <div className="space-y-4">
                    {posts.map((post) => (
                      <PostCard
                        key={post.id}
                        post={post}
                        currentUser={currentUser}
                        onLike={handleLikePost}
                        onSave={handleSavePost}
                        onShare={handleSharePost}
                        onDelete={handleDeletePost}
                        onReport={handleReportContent}
                      />
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* VIEW 2: EXPLORE & SEARCH */}
            {activeTab === 'explore' && (
              <ExploreView
                users={allUsers}
                posts={posts}
                reels={reels}
                currentUser={currentUser}
                onSelectUser={(user) => {
                  setSelectedProfileUser(user);
                  handleNavigateTab('profile');
                }}
                onFollowToggle={handleFollowToggle}
                isLoading={isPullRefreshing || (allUsers.length === 0 && posts.length === 0)}
              />
            )}

            {/* VIEW 3: REELS */}
            {activeTab === 'reels' && (
              <ReelPlayer
                reels={reels}
                currentUser={currentUser}
                onLikeReel={handleLikeReel}
              />
            )}

            {/* VIEW 4: CHAT */}
            {activeTab === 'chat' && (
              <ChatView
                conversations={conversations}
                currentUser={currentUser}
                onStartCall={handleStartCall}
                isLoading={isPullRefreshing || conversations.length === 0}
              />
            )}

            {/* VIEW 5: NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <NotificationsView
                notifications={notifications}
                onMarkAllRead={() => {
                  fetch('/api/notifications/mark-read', { method: 'POST' });
                  setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
                }}
                isLoading={isPullRefreshing || (notifications.length === 0 && isFeedLoading)}
              />
            )}

            {/* VIEW 6: USER PROFILE */}
            {activeTab === 'profile' && selectedProfileUser && (
              <UserProfileView
                profileUser={selectedProfileUser}
                currentUser={currentUser}
                posts={posts}
                reels={reels}
                stories={stories}
                onFollowToggle={handleFollowToggle}
                onOpenChatWith={() => {
                  handleNavigateTab('chat');
                }}
                isLoading={isPullRefreshing}
              />
            )}

            {/* VIEW 7: SETTINGS */}
            {activeTab === 'settings' && (
              <SettingsView
                currentUser={currentUser}
                onToggle2FA={() => {
                  fetch('/api/auth/toggle-2fa', { method: 'POST' });
                }}
              />
            )}
        </div>
      </main>

      {/* OVERLAY 1: CREATE POST COMPOSER MODAL */}
      {isComposerOpen && (
        <PostComposerModal
          currentUser={currentUser}
          onClose={() => setIsComposerOpen(false)}
          onPostCreated={handlePostCreated}
          onReelCreated={handleReelCreated}
          onStoryCreated={async (storyData) => {
            await handleAddStory(storyData.mediaUrl, storyData.type || 'image', storyData.poll);
            setActiveTab('feed');
          }}
          onLiveStarted={() => {
            setActiveTab('reels');
          }}
        />
      )}

      {/* OVERLAY 2: WEBRTC CALLING MODAL */}
      {activeCall && (
        <WebRTCCallModal
          recipient={activeCall.recipient}
          callType={activeCall.type}
          onEndCall={() => setActiveCall(null)}
        />
      )}
      </div>
      <Analytics />
    </div>
  );
}
