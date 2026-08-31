import React, { useState } from 'react';
import { Search, TrendingUp, UserPlus, Sparkles, Flame } from 'lucide-react';
import { User, Post, Reel } from '../types';
import { InstagramExploreSkeleton } from './InstagramLoadingUI';

interface ExploreViewProps {
  users: User[];
  posts: Post[];
  reels: Reel[];
  currentUser: User;
  onSelectUser: (user: User) => void;
  onFollowToggle: (userId: string) => void;
  isLoading?: boolean;
}

export const ExploreView: React.FC<ExploreViewProps> = ({
  users,
  posts,
  reels,
  currentUser,
  onSelectUser,
  onFollowToggle,
  isLoading = false,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const trendingHashtags = [
    { tag: 'SocialEngine', postsCount: '18.4K' },
    { tag: 'GenerativeArt', postsCount: '12.1K' },
    { tag: 'WebRTC2026', postsCount: '9.8K' },
    { tag: 'React19', postsCount: '6.5K' },
    { tag: 'ViteV6', postsCount: '4.2K' },
  ];

  const filteredUsers = users.filter(
    (u) =>
      u.id !== currentUser.id &&
      (u.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.bio && u.bio.toLowerCase().includes(searchQuery.toLowerCase())))
  );

  if (isLoading) {
    return <InstagramExploreSkeleton />;
  }

  return (
    <div className="w-full space-y-5">
      {/* Search Input */}
      <div className="bg-white border border-slate-200 rounded-2xl p-3 shadow-sm">
        <div className="flex items-center gap-3 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm">
          <Search className="w-5 h-5 text-indigo-600" />
          <input
            type="text"
            placeholder="Search users, #hashtags, topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-transparent text-slate-900 placeholder-slate-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Trending Hashtags Section */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Flame className="w-5 h-5 text-amber-500 fill-amber-500/20" />
            <h2 className="text-sm font-bold text-slate-900">Trending Hashtags</h2>
          </div>
          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
            Realtime Insights
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
          {trendingHashtags.map((item, idx) => (
            <div
              key={idx}
              className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl cursor-pointer hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
            >
              <span className="text-xs font-bold text-slate-800 block">#{item.tag}</span>
              <span className="text-[11px] text-slate-500 block mt-0.5">{item.postsCount} posts</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommended Creators Grid */}
      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-indigo-600" />
            <h2 className="text-sm font-bold text-slate-900">Who to follow</h2>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className="p-3.5 bg-slate-50 border border-slate-200/80 rounded-xl flex items-center justify-between gap-3 hover:border-slate-300 transition-colors"
            >
              <div
                className="flex items-center gap-3 cursor-pointer truncate"
                onClick={() => onSelectUser(user)}
              >
                <img
                  src={user.avatar}
                  alt={user.displayName}
                  className="w-10 h-10 rounded-full object-cover bg-slate-200"
                />
                <div className="truncate">
                  <div className="flex items-center gap-1">
                    <span className="text-xs font-bold text-slate-900 truncate">
                      {user.displayName}
                    </span>
                    {user.isVerified && <span className="text-blue-500 text-xs">✓</span>}
                  </div>
                  <span className="text-[11px] text-slate-500 block truncate">
                    @{user.username}
                  </span>
                </div>
              </div>

              <button
                onClick={() => onFollowToggle(user.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all flex-shrink-0 ${
                  user.isFollowing
                    ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-xs'
                }`}
              >
                {user.isFollowing ? 'Following' : 'Follow'}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Media Explore Grid */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold text-slate-900 px-1">Explore Media</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {posts.map((post) => (
            <div
              key={post.id}
              className="aspect-square bg-slate-200 rounded-xl overflow-hidden relative group border border-slate-200"
            >
              <img
                src={
                  post.mediaUrls?.[0] ||
                  'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80'
                }
                alt="media"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 text-white font-bold text-xs">
                <span>❤️ {post.likesCount}</span>
                <span>💬 {post.commentsCount}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
