import React from 'react';
import { Camera, Instagram, Sparkles, RotateCw, Heart, MessageCircle, Share2, Bookmark, Film, Send, Search, Bell, User } from 'lucide-react';

/**
 * Base Shimmer Box component for customizable skeleton shapes
 */
export const Skeleton: React.FC<{
  className?: string;
  rounded?: string;
}> = ({ className = '', rounded = 'rounded-md' }) => {
  return (
    <div
      className={`bg-slate-200 dark:bg-slate-800 animate-shimmer ${rounded} ${className}`}
    />
  );
};

/**
 * Fullscreen Instagram Splash Screen
 */
export const InstagramSplashScreen: React.FC<{ fadeOut?: boolean }> = ({ fadeOut }) => {
  return (
    <div
      className={`fixed inset-0 z-[100] bg-white dark:bg-slate-950 flex flex-col items-center justify-between py-12 px-6 transition-opacity duration-500 ease-out ${
        fadeOut ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div />

      {/* Center Instagram Gradient Logo */}
      <div className="flex flex-col items-center gap-4 animate-in zoom-in-95 duration-700">
        <div className="relative group">
          {/* Glowing Ambient Background Gradient */}
          <div className="absolute -inset-2 bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 rounded-3xl blur-lg opacity-40 animate-pulse" />

          {/* Icon Badge */}
          <div className="relative w-24 h-24 rounded-3xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 p-[3px] shadow-2xl flex items-center justify-center">
            <div className="w-full h-full bg-white dark:bg-slate-900 rounded-[21px] flex items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 flex items-center justify-center text-white shadow-inner">
                <Instagram className="w-10 h-10 stroke-[1.8]" />
              </div>
            </div>
          </div>
        </div>

        <span className="text-2xl font-bold bg-gradient-to-r from-amber-500 via-rose-500 to-purple-600 bg-clip-text text-transparent tracking-tight">
          SocialEngine
        </span>
      </div>

      {/* Bottom Footer Branding */}
      <div className="flex flex-col items-center gap-1.5 text-slate-400">
        <span className="text-xs uppercase tracking-widest font-semibold text-slate-400/80">from</span>
        <div className="flex items-center gap-1.5 text-slate-700 dark:text-slate-300 font-bold text-sm tracking-wide">
          <Sparkles className="w-4 h-4 text-purple-600 animate-spin" style={{ animationDuration: '3s' }} />
          <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-rose-500 bg-clip-text text-transparent">
            AI STUDIO
          </span>
        </div>
      </div>
    </div>
  );
};

/**
 * Story Tray Shimmer Skeleton
 */
export const InstagramStorySkeleton: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 md:p-4 shadow-xs">
      <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1">
        {/* Current user add story skeleton */}
        <div className="flex flex-col items-center gap-1.5 flex-shrink-0">
          <div className="relative w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 p-0.5 flex items-center justify-center animate-shimmer">
            <div className="w-14 h-14 rounded-full bg-slate-200 dark:bg-slate-700/80" />
            <div className="absolute bottom-0 right-0 w-5 h-5 rounded-full bg-indigo-500/80 border-2 border-white dark:border-slate-900 flex items-center justify-center text-white text-xs font-bold">
              +
            </div>
          </div>
          <div className="w-12 h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
        </div>

        {/* Other users stories */}
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div key={i} className="flex flex-col items-center gap-1.5 flex-shrink-0">
            <div className="w-16 h-16 rounded-full p-[2.5px] bg-gradient-to-tr from-slate-200 via-slate-100 to-slate-200 dark:from-slate-800 dark:via-slate-700 dark:to-slate-800 animate-shimmer">
              <div className="w-full h-full rounded-full bg-slate-200 dark:bg-slate-700/70 border-2 border-white dark:border-slate-900" />
            </div>
            <div className="w-14 h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Single Post Card Shimmer Skeleton
 */
export const InstagramPostSkeleton: React.FC = () => {
  return (
    <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs mb-5 space-y-3">
      {/* Header Skeleton */}
      <div className="p-3.5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 animate-shimmer flex-shrink-0" />
          <div className="space-y-1.5">
            <div className="w-28 h-3 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
            <div className="w-16 h-2 bg-slate-100 dark:bg-slate-800/60 rounded-full animate-shimmer" />
          </div>
        </div>
        <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 animate-shimmer" />
      </div>

      {/* Media Box Skeleton */}
      <div className="w-full aspect-[4/3] bg-slate-100 dark:bg-slate-800/60 relative flex items-center justify-center animate-shimmer overflow-hidden">
        <Camera className="w-12 h-12 text-slate-300 dark:text-slate-700 opacity-60" />
      </div>

      {/* Action Bar Skeleton */}
      <div className="px-4 pt-1 space-y-3 pb-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-800 animate-shimmer" />
            <div className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-800 animate-shimmer" />
            <div className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-800 animate-shimmer" />
          </div>
          <div className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-800 animate-shimmer" />
        </div>

        {/* Likes Count Line */}
        <div className="w-32 h-3 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />

        {/* Caption Lines */}
        <div className="space-y-1.5 pt-1">
          <div className="w-full h-3 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
          <div className="w-3/4 h-3 bg-slate-100 dark:bg-slate-800/70 rounded-full animate-shimmer" />
        </div>
      </div>
    </article>
  );
};

/**
 * Feed Skeleton Container (Tray + Multiple Post Cards)
 */
export const InstagramFeedSkeleton: React.FC<{ count?: number }> = ({ count = 2 }) => {
  return (
    <div className="space-y-4">
      <InstagramStorySkeleton />
      <div className="space-y-4">
        {Array.from({ length: count }).map((_, idx) => (
          <InstagramPostSkeleton key={idx} />
        ))}
      </div>
    </div>
  );
};

/**
 * Explore Grid Skeleton (Search Bar + Trending Chips + Bento Grid)
 */
export const InstagramExploreSkeleton: React.FC = () => {
  return (
    <div className="space-y-4">
      {/* Search Bar Skeleton */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-xs">
        <div className="w-full h-10 bg-slate-100 dark:bg-slate-800 rounded-xl animate-shimmer flex items-center px-4 gap-3">
          <Search className="w-4 h-4 text-slate-300 dark:text-slate-600" />
          <div className="w-48 h-3 bg-slate-200 dark:bg-slate-700 rounded-full" />
        </div>
      </div>

      {/* Trending Tags Skeleton */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 space-y-3 shadow-xs">
        <div className="w-36 h-4 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
        <div className="flex gap-2 overflow-x-auto no-scrollbar py-1">
          {[1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className="w-24 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 animate-shimmer flex-shrink-0"
            />
          ))}
        </div>
      </div>

      {/* Bento Grid Media Shimmer */}
      <div className="grid grid-cols-3 gap-2 md:gap-3 rounded-2xl overflow-hidden">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => (
          <div
            key={i}
            className={`bg-slate-200 dark:bg-slate-800 rounded-xl animate-shimmer relative overflow-hidden flex items-center justify-center ${
              i === 2 ? 'col-span-2 row-span-2 aspect-square' : 'aspect-square'
            }`}
          >
            <Camera className="w-6 h-6 text-slate-300 dark:text-slate-700 opacity-50" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * User Profile Skeleton (Header, stats, bio, story highlights, 3x3 post grid)
 */
export const InstagramProfileSkeleton: React.FC = () => {
  return (
    <div className="space-y-4">
      {/* Header Profile Box */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 space-y-6 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <div className="w-24 h-24 rounded-full bg-slate-200 dark:bg-slate-800 animate-shimmer flex-shrink-0" />
          <div className="flex-1 space-y-3.5 text-center sm:text-left w-full">
            <div className="w-44 h-5 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto sm:mx-0 animate-shimmer" />
            
            {/* Followers / Following Stats */}
            <div className="flex items-center justify-center sm:justify-start gap-8">
              <div className="space-y-1 text-center">
                <div className="w-12 h-4 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto animate-shimmer" />
                <div className="w-10 h-2 bg-slate-100 dark:bg-slate-800/60 rounded-full mx-auto animate-shimmer" />
              </div>
              <div className="space-y-1 text-center">
                <div className="w-14 h-4 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto animate-shimmer" />
                <div className="w-12 h-2 bg-slate-100 dark:bg-slate-800/60 rounded-full mx-auto animate-shimmer" />
              </div>
              <div className="space-y-1 text-center">
                <div className="w-14 h-4 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto animate-shimmer" />
                <div className="w-12 h-2 bg-slate-100 dark:bg-slate-800/60 rounded-full mx-auto animate-shimmer" />
              </div>
            </div>

            {/* Bio Skeleton */}
            <div className="space-y-1.5 pt-1">
              <div className="w-3/4 h-3 bg-slate-200 dark:bg-slate-800 rounded-full mx-auto sm:mx-0 animate-shimmer" />
              <div className="w-1/2 h-3 bg-slate-100 dark:bg-slate-800/70 rounded-full mx-auto sm:mx-0 animate-shimmer" />
            </div>
          </div>
        </div>

        {/* Highlights Row Skeleton */}
        <div className="flex items-center gap-4 pt-2 overflow-x-auto no-scrollbar">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex flex-col items-center gap-1.5 flex-shrink-0">
              <div className="w-16 h-16 rounded-full bg-slate-200 dark:bg-slate-800 animate-shimmer p-1" />
              <div className="w-12 h-2 bg-slate-100 dark:bg-slate-800/60 rounded-full animate-shimmer" />
            </div>
          ))}
        </div>
      </div>

      {/* Profile Gallery Grid Skeleton */}
      <div className="grid grid-cols-3 gap-2 md:gap-3">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="aspect-square bg-slate-200 dark:bg-slate-800 rounded-xl animate-shimmer relative flex items-center justify-center"
          >
            <Camera className="w-6 h-6 text-slate-300 dark:text-slate-700 opacity-40" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Notifications View Skeleton
 */
export const InstagramNotificationSkeleton: React.FC = () => {
  return (
    <div className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 shadow-xs space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
        <div className="w-28 h-5 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
        <div className="w-20 h-4 bg-slate-100 dark:bg-slate-800/60 rounded-full animate-shimmer" />
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="w-16 h-7 rounded-xl bg-slate-100 dark:bg-slate-800 animate-shimmer flex-shrink-0"
          />
        ))}
      </div>

      {/* Notification Rows */}
      <div className="space-y-3 pt-1">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 flex-1">
              <div className="w-10 h-10 rounded-full bg-slate-200 dark:bg-slate-800 animate-shimmer flex-shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="w-3/4 h-3 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
                <div className="w-24 h-2 bg-slate-100 dark:bg-slate-800/60 rounded-full animate-shimmer" />
              </div>
            </div>
            <div className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 animate-shimmer flex-shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Chat List and Active Messages Skeleton
 */
export const InstagramChatSkeleton: React.FC = () => {
  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-xs h-[600px] flex">
      {/* Sidebar Threads Skeleton */}
      <div className="w-full md:w-80 border-r border-slate-200 dark:border-slate-800 p-4 space-y-4">
        <div className="flex items-center justify-between pb-2">
          <div className="w-20 h-5 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
          <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 animate-shimmer" />
        </div>
        <div className="w-full h-9 bg-slate-100 dark:bg-slate-800 rounded-xl animate-shimmer" />

        <div className="space-y-3 pt-2">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3 p-2 rounded-xl">
              <div className="w-11 h-11 rounded-full bg-slate-200 dark:bg-slate-800 animate-shimmer flex-shrink-0" />
              <div className="space-y-1.5 flex-1">
                <div className="w-28 h-3 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
                <div className="w-36 h-2 bg-slate-100 dark:bg-slate-800/60 rounded-full animate-shimmer" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Chat Area Skeleton (Desktop) */}
      <div className="hidden md:flex flex-1 flex-col justify-between p-4 bg-slate-50/50 dark:bg-slate-950/50">
        {/* Chat Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-slate-200 dark:bg-slate-800 animate-shimmer" />
            <div className="w-32 h-3.5 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
          </div>
          <div className="flex gap-2">
            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 animate-shimmer" />
            <div className="w-8 h-8 rounded-lg bg-slate-200 dark:bg-slate-800 animate-shimmer" />
          </div>
        </div>

        {/* Message Bubbles */}
        <div className="space-y-3 py-4 flex-1">
          <div className="flex justify-start">
            <div className="w-48 h-10 rounded-2xl rounded-tl-xs bg-slate-200 dark:bg-slate-800 animate-shimmer" />
          </div>
          <div className="flex justify-end">
            <div className="w-56 h-12 rounded-2xl rounded-tr-xs bg-indigo-200 dark:bg-indigo-900/60 animate-shimmer" />
          </div>
          <div className="flex justify-start">
            <div className="w-64 h-14 rounded-2xl rounded-tl-xs bg-slate-200 dark:bg-slate-800 animate-shimmer" />
          </div>
        </div>

        {/* Message Input Box */}
        <div className="w-full h-11 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl animate-shimmer" />
      </div>
    </div>
  );
};

/**
 * Comments Drawer Skeleton
 */
export const InstagramCommentsSkeleton: React.FC = () => {
  return (
    <div className="space-y-3 py-2">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 flex items-start gap-2.5 shadow-2xs"
        >
          <div className="w-7 h-7 rounded-full bg-slate-200 dark:bg-slate-800 animate-shimmer flex-shrink-0" />
          <div className="flex-1 space-y-1.5">
            <div className="w-24 h-2.5 bg-slate-200 dark:bg-slate-800 rounded-full animate-shimmer" />
            <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800/60 rounded-full animate-shimmer" />
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Authentic Instagram Pull To Refresh Gradient Spinner Indicator
 */
export const InstagramPullToRefreshIndicator: React.FC<{
  pullDistance: number;
  isRefreshing: boolean;
  onManualRefresh?: () => void;
}> = ({ pullDistance, isRefreshing, onManualRefresh }) => {
  if (pullDistance <= 0 && !isRefreshing) return null;

  const progress = Math.min(1, pullDistance / 60);

  return (
    <div
      onClick={onManualRefresh}
      className="flex items-center justify-center py-2 transition-all duration-200 ease-out z-30 cursor-pointer"
      style={{
        opacity: isRefreshing ? 1 : Math.max(0.3, progress),
        transform: `scale(${isRefreshing ? 1 : 0.6 + progress * 0.4})`,
      }}
    >
      <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-4 py-2 rounded-full shadow-lg border border-slate-200/80 dark:border-slate-800 flex items-center gap-2.5 text-xs font-bold text-slate-800 dark:text-slate-100 hover:shadow-xl transition-all">
        <div className="relative w-6 h-6 flex items-center justify-center">
          {/* Outer Gradient Spinner Ring */}
          <div
            className={`absolute inset-0 rounded-full p-[2.5px] bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 ${
              isRefreshing ? 'animate-spin' : ''
            }`}
            style={{
              transform: isRefreshing ? undefined : `rotate(${pullDistance * 6}deg)`,
            }}
          >
            <div className="w-full h-full bg-white dark:bg-slate-900 rounded-full flex items-center justify-center">
              <RotateCw className={`w-3.5 h-3.5 text-rose-500 ${isRefreshing ? 'animate-spin' : ''}`} />
            </div>
          </div>
        </div>
        <span className="bg-gradient-to-r from-amber-600 via-rose-600 to-purple-600 bg-clip-text text-transparent font-extrabold tracking-tight">
          {isRefreshing
            ? 'Refreshing Instagram Feed...'
            : pullDistance > 55
            ? 'Release to refresh'
            : 'Pull down to refresh'}
        </span>
      </div>
    </div>
  );
};
