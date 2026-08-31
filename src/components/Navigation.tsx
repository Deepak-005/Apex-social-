import React from 'react';
import {
  Home,
  Search,
  Film,
  MessageSquare,
  Heart,
  PlusSquare,
  User as UserIcon,
  ShieldAlert,
  Settings,
  LogOut,
  Sparkles,
  RotateCw,
} from 'lucide-react';
import { User } from '../types';

interface NavigationProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  currentUser: User;
  unreadChatCount: number;
  unreadNotifCount: number;
  onOpenComposer: () => void;
  onSwitchUser?: () => void;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  currentUser,
  unreadChatCount,
  unreadNotifCount,
  onOpenComposer,
  onSwitchUser,
  onRefresh,
  isRefreshing,
}) => {
  const navItems: { id: string; label: string; icon: any; badge?: number; highlight?: boolean }[] = [
    { id: 'feed', label: 'Home', icon: Home },
    { id: 'explore', label: 'Explore', icon: Search },
    { id: 'reels', label: 'Reels', icon: Film },
    { id: 'chat', label: 'Messages', icon: MessageSquare, badge: unreadChatCount },
    { id: 'notifications', label: 'Notifications', icon: Heart, badge: unreadNotifCount },
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex flex-col w-64 h-screen sticky top-0 border-r border-slate-200 bg-white p-4 text-slate-800 z-30 justify-between shadow-sm">
        <div className="space-y-6">
          {/* Logo & Quick Refresh */}
          <div className="flex items-center justify-between px-2 py-1">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('feed')}>
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-bold text-xl shadow-sm">
                S
              </div>
              <div>
                <span className="text-xl font-bold tracking-tight text-slate-900">
                  SocialEngine
                </span>
                <span className="block text-[10px] font-semibold uppercase tracking-wider text-indigo-600">
                  2026 Social
                </span>
              </div>
            </div>

            {onRefresh && (
              <button
                onClick={onRefresh}
                disabled={isRefreshing}
                title="Refresh Instagram Feed"
                className="p-2 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl border border-slate-200 transition-all active:scale-95 disabled:opacity-50"
              >
                <RotateCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-indigo-600' : ''}`} />
              </button>
            )}
          </div>

          {/* Nav Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              const isNotif = item.id === 'notifications';
              const hasUnreadNotif = isNotif && unreadNotifCount > 0;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg font-medium text-sm transition-colors ${
                    isActive
                      ? 'bg-indigo-50 text-indigo-700 font-semibold'
                      : item.highlight
                      ? 'bg-purple-50 text-purple-700 hover:bg-purple-100 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="relative flex items-center justify-center">
                      <Icon
                        className={`w-5 h-5 ${
                          isActive
                            ? 'text-indigo-600'
                            : item.highlight
                            ? 'text-purple-600'
                            : hasUnreadNotif
                            ? 'text-rose-500 animate-pulse'
                            : 'text-slate-500'
                        }`}
                      />
                      {hasUnreadNotif && (
                        <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                        </span>
                      )}
                    </div>
                    <span>{item.label}</span>
                  </div>
                  {item.badge ? (
                    <span className="relative flex items-center justify-center">
                      {hasUnreadNotif && (
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-60" />
                      )}
                      <span className="relative bg-rose-500 text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold shadow-xs">
                        {item.badge}
                      </span>
                    </span>
                  ) : item.highlight ? (
                    <span className="bg-purple-100 text-purple-700 text-[10px] font-bold px-1.5 py-0.5 rounded uppercase">
                      Admin
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Create Post Button */}
          <button
            onClick={onOpenComposer}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors active:scale-[0.98]"
          >
            <PlusSquare className="w-5 h-5" />
            <span>Create Post</span>
          </button>
        </div>

        {/* Current User Card */}
        <div className="pt-4 border-t border-slate-100">
          <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <div
              className="flex items-center gap-3 cursor-pointer overflow-hidden"
              onClick={() => setActiveTab('profile')}
            >
              <img
                src={currentUser.avatar}
                alt={currentUser.displayName}
                className="w-10 h-10 rounded-full object-cover bg-slate-200"
              />
              <div className="truncate">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {currentUser.displayName}
                  </span>
                  {currentUser.isVerified && (
                    <span className="text-indigo-600 text-[11px]">✓</span>
                  )}
                </div>
                <span className="text-[11px] text-slate-500 truncate block">
                  @{currentUser.username}
                </span>
              </div>
            </div>

            {onSwitchUser && (
              <button
                onClick={onSwitchUser}
                title="Switch User / Quick Role Test"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Top Header (Visible only on Home / Feed screen) */}
      {activeTab === 'feed' && (
        <header className="md:hidden sticky top-0 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 py-3 flex items-center justify-between z-30 shadow-xs">
          <div
            className="flex items-center gap-2.5 cursor-pointer"
            onClick={() => setActiveTab('feed')}
            id="mobile-header-logo"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-xs">
              S
            </div>
            <span className="text-lg font-bold text-slate-900 dark:text-white tracking-tight">
              SocialEngine
            </span>
          </div>

          {/* Header Action Buttons: Only 2 buttons (Plus button & Notification button) */}
          <div className="flex items-center gap-2">
            {/* 1. Plus Button */}
            <button
              id="header-plus-btn"
              onClick={onOpenComposer}
              title="Create Post"
              aria-label="Create Post"
              className="p-2 text-slate-700 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 transition-all active:scale-95 flex items-center justify-center shadow-2xs"
            >
              <PlusSquare className="w-5 h-5" />
            </button>

            {/* 2. Notification Button */}
            <button
              id="header-notification-btn"
              onClick={() => setActiveTab('notifications')}
              title="Notifications"
              aria-label="Notifications"
              className={`p-2 relative rounded-xl border border-slate-200 dark:border-slate-700 transition-all active:scale-95 flex items-center justify-center shadow-2xs ${
                activeTab === 'notifications'
                  ? 'bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800'
                  : 'text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Heart
                className={`w-5 h-5 transition-colors ${
                  unreadNotifCount > 0
                    ? 'text-rose-500 fill-rose-500 animate-pulse'
                    : ''
                }`}
              />
              {unreadNotifCount > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-rose-500" />
                </span>
              )}
            </button>
          </div>
        </header>
      )}

      {/* Mobile Bottom Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-xl border-t border-slate-200 px-2 py-2 flex items-center justify-around z-30">
        {[
          { id: 'feed', icon: Home, label: 'Home' },
          { id: 'explore', icon: Search, label: 'Search' },
          { id: 'reels', icon: Film, label: 'Reels' },
          { id: 'chat', icon: MessageSquare, label: 'Chat', badge: unreadChatCount },
          { id: 'profile', icon: UserIcon, label: 'Profile' },
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center gap-0.5 p-1.5 relative ${
                isActive ? 'text-indigo-600 font-semibold' : 'text-slate-500'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{item.label}</span>
              {item.badge ? (
                <span className="absolute top-1 right-2 w-2 h-2 rounded-full bg-rose-500" />
              ) : null}
            </button>
          );
        })}
      </nav>
    </>
  );
};
