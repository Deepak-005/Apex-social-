import React, { useState } from 'react';
import { Heart, MessageSquare, UserPlus, AtSign, ShieldAlert, Check } from 'lucide-react';
import { AppNotification } from '../types';
import { InstagramNotificationSkeleton } from './InstagramLoadingUI';

interface NotificationsViewProps {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  isLoading?: boolean;
}

export const NotificationsView: React.FC<NotificationsViewProps> = ({
  notifications,
  onMarkAllRead,
  isLoading = false,
}) => {
  const [filter, setFilter] = useState<string>('all');

  const getIcon = (type: string) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-rose-500 fill-current" />;
      case 'comment':
        return <MessageSquare className="w-4 h-4 text-indigo-600" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-emerald-600" />;
      case 'mention':
        return <AtSign className="w-4 h-4 text-amber-600" />;
      case 'system':
      default:
        return <ShieldAlert className="w-4 h-4 text-purple-600" />;
    }
  };

  const filteredNotifs = notifications.filter((n) => {
    if (filter === 'all') return true;
    return n.type === filter;
  });

  if (isLoading) {
    return <InstagramNotificationSkeleton />;
  }

  return (
    <div className="w-full bg-white border border-slate-200 rounded-2xl p-4 shadow-sm space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="text-base font-bold text-slate-900">Notifications</h2>
        <button
          onClick={onMarkAllRead}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
        >
          <Check className="w-3.5 h-3.5" /> Mark all read
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {[
          { id: 'all', label: 'All' },
          { id: 'like', label: 'Likes' },
          { id: 'comment', label: 'Comments' },
          { id: 'follow', label: 'Follows' },
          { id: 'system', label: 'System' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
              filter === tab.id
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-50 text-slate-600 hover:text-slate-900 border border-slate-200/80'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      <div className="space-y-2">
        {filteredNotifs.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400">No notifications found</div>
        ) : (
          filteredNotifs.map((notif) => (
            <div
              key={notif.id}
              className={`p-3 rounded-xl border flex items-center gap-3 transition-colors ${
                notif.read
                  ? 'bg-white border-slate-100 text-slate-700'
                  : 'bg-indigo-50/50 border-indigo-100 text-slate-900 font-medium'
              }`}
            >
              <div className="p-2 rounded-full bg-slate-50 border border-slate-200 flex-shrink-0">
                {getIcon(notif.type)}
              </div>

              <div className="flex-1 text-xs leading-relaxed">
                <span className="font-bold mr-1 text-slate-900">{notif.actor.displayName}</span>
                <span>{notif.content}</span>
                <span className="block text-[10px] text-slate-400 mt-0.5">
                  {new Date(notif.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
