import React, { useState } from 'react';
import {
  Grid,
  Film,
  Bookmark,
  CheckCircle2,
  Globe,
  Twitter,
  Github,
  Instagram,
  Edit3,
  UserPlus,
  UserCheck,
  MessageSquare,
  Plus,
  X,
  ChevronLeft,
  ChevronRight,
  Trash2,
  Check,
  Sparkles,
} from 'lucide-react';
import { User, Post, Reel, Story, Highlight } from '../types';
import { InstagramProfileSkeleton } from './InstagramLoadingUI';

interface UserProfileViewProps {
  profileUser: User;
  currentUser: User;
  posts: Post[];
  reels: Reel[];
  stories?: Story[];
  onFollowToggle: (userId: string) => void;
  onOpenChatWith: (user: User) => void;
  isLoading?: boolean;
}

export const UserProfileView: React.FC<UserProfileViewProps> = ({
  profileUser,
  currentUser,
  posts,
  reels,
  stories = [],
  onFollowToggle,
  onOpenChatWith,
  isLoading = false,
}) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'reels' | 'saved'>('posts');
  const [isEditing, setIsEditing] = useState(false);
  const [bioInput, setBioInput] = useState(profileUser.bio || '');
  const [displayNameInput, setDisplayNameInput] = useState(profileUser.displayName);
  const [websiteInput, setWebsiteInput] = useState(profileUser.website || '');

  // Default Story Pool for Highlights
  const userStories = stories.length > 0
    ? stories
    : [
        {
          id: 's1',
          userId: profileUser.id,
          author: profileUser,
          mediaUrl: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=800&q=80',
          type: 'image' as const,
          durationSeconds: 5,
          createdAt: new Date().toISOString(),
          expiresAt: new Date().toISOString(),
          viewsCount: 42,
          privacy: 'public' as const,
        },
        {
          id: 's2',
          userId: profileUser.id,
          author: profileUser,
          mediaUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80',
          type: 'image' as const,
          durationSeconds: 5,
          createdAt: new Date().toISOString(),
          expiresAt: new Date().toISOString(),
          viewsCount: 88,
          privacy: 'public' as const,
        },
        {
          id: 's3',
          userId: profileUser.id,
          author: profileUser,
          mediaUrl: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80',
          type: 'image' as const,
          durationSeconds: 5,
          createdAt: new Date().toISOString(),
          expiresAt: new Date().toISOString(),
          viewsCount: 156,
          privacy: 'public' as const,
        },
        {
          id: 's4',
          userId: profileUser.id,
          author: profileUser,
          mediaUrl: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80',
          type: 'image' as const,
          durationSeconds: 5,
          createdAt: new Date().toISOString(),
          expiresAt: new Date().toISOString(),
          viewsCount: 94,
          privacy: 'public' as const,
        },
      ];

  // Story Highlights State
  const [highlights, setHighlights] = useState<Highlight[]>([
    {
      id: 'hl-1',
      userId: profileUser.id,
      title: 'Travel ✈️',
      coverUrl: userStories[0]?.mediaUrl || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=400&q=80',
      stories: [userStories[0], userStories[1]].filter(Boolean),
      createdAt: '2026-01-15',
    },
    {
      id: 'hl-2',
      userId: profileUser.id,
      title: 'Tech & Code 💻',
      coverUrl: userStories[2]?.mediaUrl || 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80',
      stories: [userStories[2]].filter(Boolean),
      createdAt: '2026-02-01',
    },
    {
      id: 'hl-3',
      userId: profileUser.id,
      title: 'Vibes ✨',
      coverUrl: userStories[3]?.mediaUrl || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80',
      stories: [userStories[3]].filter(Boolean),
      createdAt: '2026-02-10',
    },
  ]);

  // Highlights Modal States
  const [viewingHighlight, setViewingHighlight] = useState<Highlight | null>(null);
  const [activeHighlightIndex, setActiveHighlightIndex] = useState(0);
  const [isCreatingHighlight, setIsCreatingHighlight] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [selectedStoryIds, setSelectedStoryIds] = useState<string[]>([]);

  const isSelf = profileUser.id === currentUser.id;
  const userPosts = posts.filter((p) => p.userId === profileUser.id);
  const userReels = reels.filter((r) => r.userId === profileUser.id);
  const savedPosts = posts.filter((p) => p.isSaved);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetch('/api/users/profile', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: displayNameInput,
          bio: bioInput,
          website: websiteInput,
        }),
      });
      profileUser.displayName = displayNameInput;
      profileUser.bio = bioInput;
      profileUser.website = websiteInput;
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateHighlight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || selectedStoryIds.length === 0) return;

    const chosenStories = userStories.filter((s) => selectedStoryIds.includes(s.id));
    const newHL: Highlight = {
      id: `hl-${Date.now()}`,
      userId: profileUser.id,
      title: newTitle.trim(),
      coverUrl: chosenStories[0]?.mediaUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=400&q=80',
      stories: chosenStories,
      createdAt: new Date().toISOString(),
    };

    setHighlights((prev) => [...prev, newHL]);
    setNewTitle('');
    setSelectedStoryIds([]);
    setIsCreatingHighlight(false);
  };

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleDeleteHighlight = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setHighlights((prev) => prev.filter((h) => h.id !== id));
    if (viewingHighlight?.id === id) {
      setViewingHighlight(null);
    }
    showToast('Story highlight collection removed');
  };

  const handleRemoveCurrentStoryFromHighlight = () => {
    if (!viewingHighlight) return;

    const updatedStories = viewingHighlight.stories.filter((_, idx) => idx !== activeHighlightIndex);

    if (updatedStories.length === 0) {
      // Delete whole highlight if empty
      handleDeleteHighlight(viewingHighlight.id);
    } else {
      const updatedHL = {
        ...viewingHighlight,
        stories: updatedStories,
        coverUrl: updatedStories[0]?.mediaUrl || viewingHighlight.coverUrl,
      };

      setViewingHighlight(updatedHL);
      setHighlights((prev) => prev.map((h) => (h.id === updatedHL.id ? updatedHL : h)));
      setActiveHighlightIndex((prev) => (prev >= updatedStories.length ? updatedStories.length - 1 : prev));
      showToast('Story removed from highlight collection');
    }
  };

  if (isLoading) {
    return <InstagramProfileSkeleton />;
  }

  return (
    <div className="w-full space-y-4 relative">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-full shadow-xl flex items-center gap-2 border border-slate-700 animate-in fade-in slide-in-from-top-3">
          <Check className="w-4 h-4 text-emerald-400" />
          <span>{toastMessage}</span>
        </div>
      )}
      {/* Cover Photo Header */}
      <div className="relative rounded-2xl overflow-hidden bg-white border border-slate-200 shadow-sm">
        <div className="h-44 md:h-56 bg-slate-100 relative">
          {profileUser.coverPhoto ? (
            <img
              src={profileUser.coverPhoto}
              alt="Cover"
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-indigo-600" />
          )}
        </div>

        {/* Profile Avatar & Actions */}
        <div className="px-5 pb-5 pt-0 relative flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="flex flex-col md:flex-row md:items-end gap-4 -mt-14 md:-mt-16">
            <img
              src={profileUser.avatar}
              alt={profileUser.displayName}
              className="w-24 h-24 md:w-32 md:h-32 rounded-full border-4 border-white object-cover shadow-md bg-slate-100"
            />

            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h1 className="text-xl md:text-2xl font-black text-slate-900">
                  {profileUser.displayName}
                </h1>
                {profileUser.isVerified && (
                  <CheckCircle2 className="w-5 h-5 text-blue-500 fill-blue-500/10" />
                )}
                {profileUser.role === 'admin' && (
                  <span className="bg-purple-100 text-purple-700 border border-purple-200 text-[10px] font-bold px-2 py-0.5 rounded uppercase">
                    Admin
                  </span>
                )}
              </div>
              <span className="text-xs text-slate-500 font-medium block">
                @{profileUser.username}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2">
            {isSelf ? (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
                <span>Edit Profile</span>
              </button>
            ) : (
              <>
                <button
                  onClick={() => onFollowToggle(profileUser.id)}
                  className={`px-5 py-2 text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 transition-all ${
                    profileUser.isFollowing
                      ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {profileUser.isFollowing ? (
                    <>
                      <UserCheck className="w-4 h-4" /> Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" /> Follow
                    </>
                  )}
                </button>

                <button
                  onClick={() => onOpenChatWith(profileUser)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-xl border border-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-4 h-4" /> Message
                </button>
              </>
            )}
          </div>
        </div>

        {/* Bio & Social Links */}
        <div className="px-5 pb-5 space-y-3 text-xs text-slate-700">
          {profileUser.bio && <p className="leading-relaxed max-w-2xl text-slate-800">{profileUser.bio}</p>}

          <div className="flex flex-wrap items-center gap-4 text-slate-500">
            {profileUser.website && (
              <a
                href={profileUser.website}
                target="_blank"
                rel="noreferrer"
                className="text-indigo-600 hover:underline flex items-center gap-1 font-medium"
              >
                <Globe className="w-3.5 h-3.5" /> {profileUser.website.replace('https://', '')}
              </a>
            )}
            {profileUser.socialLinks?.twitter && (
              <span className="flex items-center gap-1 font-medium">
                <Twitter className="w-3.5 h-3.5 text-sky-500" /> @{profileUser.socialLinks.twitter}
              </span>
            )}
            {profileUser.socialLinks?.github && (
              <span className="flex items-center gap-1 font-medium">
                <Github className="w-3.5 h-3.5 text-slate-800" /> {profileUser.socialLinks.github}
              </span>
            )}
          </div>

          {/* Story Highlights Bar */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Story Highlights
              </span>
              {isSelf && (
                <button
                  onClick={() => setIsCreatingHighlight(true)}
                  className="text-[11px] text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> New Collection
                </button>
              )}
            </div>

            <div className="flex items-center gap-4 overflow-x-auto no-scrollbar py-1">
              {/* New Highlight Button for Self */}
              {isSelf && (
                <button
                  onClick={() => setIsCreatingHighlight(true)}
                  className="flex flex-col items-center gap-1.5 group flex-shrink-0"
                >
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-slate-300 group-hover:border-indigo-600 flex items-center justify-center bg-slate-50 transition-colors shadow-2xs">
                    <Plus className="w-6 h-6 text-slate-400 group-hover:text-indigo-600" />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-600 group-hover:text-indigo-600">
                    New
                  </span>
                </button>
              )}

              {/* Highlights List */}
              {highlights.map((hl) => (
                <div
                  key={hl.id}
                  onClick={() => {
                    setViewingHighlight(hl);
                    setActiveHighlightIndex(0);
                  }}
                  className="flex flex-col items-center gap-1.5 cursor-pointer group flex-shrink-0 relative"
                >
                  <div className="w-16 h-16 rounded-full p-0.5 bg-gradient-to-tr from-amber-400 via-rose-500 to-indigo-600 group-hover:scale-105 transition-transform shadow-2xs">
                    <img
                      src={hl.coverUrl}
                      alt={hl.title}
                      className="w-full h-full rounded-full object-cover border-2 border-white"
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-slate-800 max-w-[70px] truncate text-center">
                    {hl.title}
                  </span>

                  {/* Delete Highlight Icon for Profile Owner */}
                  {isSelf && (
                    <button
                      onClick={(e) => handleDeleteHighlight(hl.id, e)}
                      className="absolute -top-1 -right-1 bg-rose-600 border border-white text-white p-1 rounded-full shadow-md hover:bg-rose-700 transition-all z-10"
                      title="Remove highlight collection"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  )}
                </div>
              ))}

              {highlights.length === 0 && !isSelf && (
                <span className="text-xs text-slate-400 italic">No story highlights shared yet.</span>
              )}
            </div>
          </div>

          {/* Stats Bar */}
          <div className="flex items-center gap-6 pt-3 border-t border-slate-100">
            <div>
              <span className="font-bold text-slate-900 text-sm">{userPosts.length}</span>
              <span className="text-slate-500 ml-1">Posts</span>
            </div>
            <div>
              <span className="font-bold text-slate-900 text-sm">{profileUser.followersCount}</span>
              <span className="text-slate-500 ml-1">Followers</span>
            </div>
            <div>
              <span className="font-bold text-slate-900 text-sm">{profileUser.followingCount}</span>
              <span className="text-slate-500 ml-1">Following</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center justify-center border-b border-slate-200 bg-white rounded-xl shadow-xs">
        <button
          onClick={() => setActiveTab('posts')}
          className={`flex items-center gap-2 px-6 py-3 text-xs font-bold border-b-2 transition-colors ${
            activeTab === 'posts'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Grid className="w-4 h-4" /> Posts ({userPosts.length})
        </button>

        <button
          onClick={() => setActiveTab('reels')}
          className={`flex items-center gap-2 px-6 py-3 text-xs font-bold border-b-2 transition-colors ${
            activeTab === 'reels'
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Film className="w-4 h-4" /> Reels ({userReels.length})
        </button>

        {isSelf && (
          <button
            onClick={() => setActiveTab('saved')}
            className={`flex items-center gap-2 px-6 py-3 text-xs font-bold border-b-2 transition-colors ${
              activeTab === 'saved'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <Bookmark className="w-4 h-4" /> Saved ({savedPosts.length})
          </button>
        )}
      </div>

      {/* Tab Content Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2">
        {(activeTab === 'posts' ? userPosts : activeTab === 'reels' ? userReels : savedPosts).map(
          (item: any) => (
            <div
              key={item.id}
              className="aspect-square bg-slate-200 rounded-xl overflow-hidden relative group border border-slate-200"
            >
              <img
                src={item.mediaUrls?.[0] || item.thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80'}
                alt="content"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform"
              />
              <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3 text-white font-bold text-xs">
                <span>❤️ {item.likesCount}</span>
                <span>💬 {item.commentsCount}</span>
              </div>
            </div>
          )
        )}
      </div>

      {/* MODAL 1: VIEW HIGHLIGHT PLAYER */}
      {viewingHighlight && (
        <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 md:p-4">
          <div className="relative w-full max-w-sm h-[82vh] bg-slate-900 rounded-3xl overflow-hidden shadow-2xl flex flex-col justify-between text-white border border-slate-800">
            {/* Top Story Progress Bar */}
            <div className="absolute top-0 inset-x-0 p-3 z-30 bg-gradient-to-b from-slate-950/90 via-slate-950/50 to-transparent space-y-2">
              <div className="flex gap-1">
                {viewingHighlight.stories.map((_, idx) => (
                  <div
                    key={idx}
                    className="h-1 flex-1 bg-white/30 rounded-full overflow-hidden"
                  >
                    <div
                      className={`h-full bg-white transition-all duration-300 ${
                        idx < activeHighlightIndex
                          ? 'w-full'
                          : idx === activeHighlightIndex
                          ? 'w-full'
                          : 'w-0'
                      }`}
                    />
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={profileUser.avatar}
                    alt={profileUser.displayName}
                    className="w-8 h-8 rounded-full border border-white/50 object-cover"
                  />
                  <div>
                    <span className="text-xs font-bold block text-white">
                      {viewingHighlight.title}
                    </span>
                    <span className="text-[10px] text-slate-300">
                      @{profileUser.username}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {isSelf && (
                    <button
                      type="button"
                      onClick={() => handleDeleteHighlight(viewingHighlight.id)}
                      className="p-1.5 text-rose-300 hover:text-white rounded-full bg-rose-600/80 hover:bg-rose-600 transition-colors flex items-center gap-1 px-2.5 text-xs font-semibold"
                      title="Remove highlight collection"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Remove</span>
                    </button>
                  )}
                  <button
                    onClick={() => setViewingHighlight(null)}
                    className="p-1.5 text-slate-300 hover:text-white rounded-full bg-slate-900/60 hover:bg-slate-900/90"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Media Display */}
            <div className="relative w-full h-full flex items-center justify-center bg-black">
              {viewingHighlight.stories[activeHighlightIndex] && (
                <img
                  src={viewingHighlight.stories[activeHighlightIndex].mediaUrl}
                  alt={viewingHighlight.title}
                  className="w-full h-full object-cover"
                />
              )}

              {/* Tap Navigation Overlays */}
              <button
                type="button"
                onClick={() =>
                  setActiveHighlightIndex((prev) => Math.max(0, prev - 1))
                }
                disabled={activeHighlightIndex === 0}
                className="absolute left-0 top-0 bottom-0 w-1/3 z-20 flex items-center justify-start pl-2 group disabled:opacity-0"
              >
                <div className="p-2 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronLeft className="w-6 h-6" />
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setActiveHighlightIndex((prev) =>
                    Math.min(viewingHighlight.stories.length - 1, prev + 1)
                  )
                }
                disabled={activeHighlightIndex === viewingHighlight.stories.length - 1}
                className="absolute right-0 top-0 bottom-0 w-1/3 z-20 flex items-center justify-end pr-2 group disabled:opacity-0"
              >
                <div className="p-2 rounded-full bg-black/40 text-white opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="w-6 h-6" />
                </div>
              </button>
            </div>

            {/* Bottom Caption / Info */}
            <div className="relative z-30 p-3 bg-gradient-to-t from-slate-950/95 via-slate-950/80 to-transparent flex items-center justify-between gap-2">
              <span className="text-[11px] text-slate-300 font-medium">
                {activeHighlightIndex + 1} of {viewingHighlight.stories.length} stories
              </span>

              {isSelf && (
                <button
                  type="button"
                  onClick={handleRemoveCurrentStoryFromHighlight}
                  className="px-2.5 py-1 bg-slate-800/80 hover:bg-rose-900/60 text-slate-200 hover:text-rose-200 text-[11px] font-semibold rounded-lg border border-slate-700/80 flex items-center gap-1 transition-all"
                  title="Remove this story from this highlight collection"
                >
                  <Trash2 className="w-3 h-3 text-rose-400" />
                  <span>Remove Story</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: CREATE NEW HIGHLIGHT */}
      {isCreatingHighlight && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 text-slate-900 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" />
                <h3 className="text-base font-bold">New Story Highlight</h3>
              </div>
              <button
                onClick={() => setIsCreatingHighlight(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateHighlight} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  Collection Title
                </label>
                <input
                  type="text"
                  placeholder="e.g. Summer '26 ☀️, Travel ✈️, Music 🎵"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  required
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-600 text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-bold mb-1.5">
                  Select Stories to Include ({selectedStoryIds.length} selected)
                </label>
                <div className="grid grid-cols-3 gap-2.5 max-h-56 overflow-y-auto p-1 border border-slate-200 rounded-xl bg-slate-50">
                  {userStories.map((story) => {
                    const isSelected = selectedStoryIds.includes(story.id);
                    return (
                      <div
                        key={story.id}
                        onClick={() => {
                          if (isSelected) {
                            setSelectedStoryIds((prev) =>
                              prev.filter((id) => id !== story.id)
                            );
                          } else {
                            setSelectedStoryIds((prev) => [...prev, story.id]);
                          }
                        }}
                        className={`aspect-square rounded-xl overflow-hidden relative cursor-pointer border-2 transition-all ${
                          isSelected
                            ? 'border-indigo-600 ring-2 ring-indigo-600/30'
                            : 'border-transparent opacity-80 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={story.mediaUrl}
                          alt="story preview"
                          className="w-full h-full object-cover"
                        />
                        {isSelected && (
                          <div className="absolute top-1 right-1 bg-indigo-600 text-white rounded-full p-0.5 shadow-xs">
                            <Check className="w-3.5 h-3.5" />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsCreatingHighlight(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTitle.trim() || selectedStoryIds.length === 0}
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl disabled:opacity-50 shadow-xs"
                >
                  Create Collection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Profile Modal */}
      {isEditing && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 rounded-2xl w-full max-w-md p-6 text-slate-900 shadow-xl space-y-4">
            <h3 className="text-base font-bold">Edit Profile Info</h3>
            <form onSubmit={handleSaveProfile} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 mb-1 font-medium">Display Name</label>
                <input
                  type="text"
                  value={displayNameInput}
                  onChange={(e) => setDisplayNameInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-medium">Bio</label>
                <textarea
                  rows={3}
                  value={bioInput}
                  onChange={(e) => setBioInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-500 resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-700 mb-1 font-medium">Website URL</label>
                <input
                  type="url"
                  value={websiteInput}
                  onChange={(e) => setWebsiteInput(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-slate-900 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

