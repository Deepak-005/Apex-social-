import React, { useState } from 'react';
import {
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  MoreHorizontal,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Languages,
  Send,
  Pin,
  Flag,
  Trash2,
  Camera,
  CornerDownRight,
  Loader2,
  X,
} from 'lucide-react';
import { Post, Comment, User } from '../types';
import { InstagramCommentsSkeleton, Skeleton } from './InstagramLoadingUI';

interface PostCardProps {
  post: Post;
  currentUser: User;
  onLike: (postId: string) => void;
  onSave: (postId: string) => void;
  onShare: (postId: string) => void;
  onDelete?: (postId: string) => void;
  onReport?: (targetType: string, targetId: string) => void;
}

export const PostCard: React.FC<PostCardProps> = ({
  post,
  currentUser,
  onLike,
  onSave,
  onShare,
  onDelete,
  onReport,
}) => {
  const [currentMediaIdx, setCurrentMediaIdx] = useState(0);
  const [translatedText, setTranslatedText] = useState<string | null>(null);
  const [isTranslating, setIsTranslating] = useState(false);
  const [showComments, setShowComments] = useState(false);
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [isLoadingComments, setIsLoadingComments] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');
  const [expandedReplies, setExpandedReplies] = useState<Record<string, boolean>>({});
  const [repliesMap, setRepliesMap] = useState<Record<string, Comment[]>>({});
  const [loadingReplies, setLoadingReplies] = useState<Record<string, boolean>>({});
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyInputText, setReplyInputText] = useState('');
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [floatingHearts, setFloatingHearts] = useState<{ id: number; x: number; size: number }[]>([]);
  const [buttonHearts, setButtonHearts] = useState<
    { id: number; xDrift: number; rot: number; size: number; color: string }[]
  >([]);
  const [showCenterHeart, setShowCenterHeart] = useState(false);
  const [lastTapTime, setLastTapTime] = useState(0);
  const [lastButtonTapTime, setLastButtonTapTime] = useState(0);
  const [isImageLoading, setIsImageLoading] = useState(true);

  const spawnButtonHearts = () => {
    const newHearts = [
      { id: Date.now() + Math.random(), xDrift: -16, rot: -18, size: 16, color: 'text-rose-500 fill-rose-500' },
      { id: Date.now() + 1 + Math.random(), xDrift: 0, rot: 4, size: 22, color: 'text-pink-500 fill-pink-500' },
      { id: Date.now() + 2 + Math.random(), xDrift: 16, rot: 22, size: 18, color: 'text-rose-600 fill-rose-600' },
      { id: Date.now() + 3 + Math.random(), xDrift: -8, rot: -12, size: 14, color: 'text-red-500 fill-red-500' },
      { id: Date.now() + 4 + Math.random(), xDrift: 10, rot: 15, size: 20, color: 'text-rose-400 fill-rose-400' },
    ];
    setButtonHearts((prev) => [...prev, ...newHearts]);
    setTimeout(() => {
      setButtonHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 1000);
  };

  const triggerHeartAnimation = (isDoubleTap = false) => {
    if (isDoubleTap) {
      if (!post.isLiked) {
        onLike(post.id);
      }
      setShowCenterHeart(true);
      setTimeout(() => setShowCenterHeart(false), 1000);
    }

    spawnButtonHearts();

    // Spawn floating particles rising with animate-float-up
    const newHearts = [0, 1, 2, 3, 4].map((i) => ({
      id: Date.now() + i + Math.random(),
      x: 18 + Math.random() * 64,
      size: 20 + Math.random() * 26,
    }));

    setFloatingHearts((prev) => [...prev, ...newHearts]);

    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => !newHearts.some((nh) => nh.id === h.id)));
    }, 1300);
  };

  const handleMediaClick = () => {
    const now = Date.now();
    if (now - lastTapTime < 350) {
      triggerHeartAnimation(true);
    }
    setLastTapTime(now);
  };

  const handleLikeButtonClick = () => {
    const now = Date.now();
    const isDoubleTap = now - lastButtonTapTime < 350;
    setLastButtonTapTime(now);

    if (isDoubleTap) {
      triggerHeartAnimation(true);
      return;
    }

    onLike(post.id);
    triggerHeartAnimation(false);
  };

  // AI Translation call
  const handleTranslate = async () => {
    if (translatedText) {
      setTranslatedText(null);
      return;
    }
    setIsTranslating(true);
    try {
      const res = await fetch('/api/ai/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: post.caption, targetLanguage: 'Spanish' }),
      });
      const data = await res.json();
      setTranslatedText(data.translatedText);
    } catch (err) {
      console.error(err);
    } finally {
      setIsTranslating(false);
    }
  };

  // Fetch comments
  const handleToggleComments = async () => {
    if (!showComments) {
      setIsLoadingComments(true);
      try {
        const res = await fetch(`/api/posts/${post.id}/comments`);
        const data = await res.json();
        setCommentsList(data.comments || []);
      } catch (err) {
        console.error(err);
      } finally {
        setIsLoadingComments(false);
      }
    }
    setShowComments(!showComments);
  };

  // Add Comment
  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newCommentText }),
      });
      const data = await res.json();
      if (data.comment) {
        setCommentsList((prev) => [data.comment, ...prev]);
        post.commentsCount += 1;
        setNewCommentText('');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Like individual comment with optimistic UI update and backend call to /api/posts/comments/{commentId}/like
  const handleLikeComment = async (commentId: string) => {
    const previousComments = [...commentsList];

    // Optimistic UI update
    setCommentsList((prev) =>
      prev.map((c) => {
        if (c.id === commentId) {
          const nextIsLiked = !c.isLiked;
          const nextLikesCount = Math.max(0, (c.likesCount || 0) + (nextIsLiked ? 1 : -1));
          return {
            ...c,
            isLiked: nextIsLiked,
            likesCount: nextLikesCount,
          };
        }
        return c;
      })
    );

    try {
      const res = await fetch(`/api/posts/comments/${commentId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) {
        throw new Error(`Failed to like comment: ${res.statusText}`);
      }
      const data = await res.json();
      if (typeof data.isLiked === 'boolean') {
        setCommentsList((prev) =>
          prev.map((c) =>
            c.id === commentId
              ? { ...c, isLiked: data.isLiked, likesCount: data.likesCount }
              : c
          )
        );
      }
    } catch (err) {
      console.error('Error liking comment:', err);
      // Rollback optimistic update
      setCommentsList(previousComments);
    }
  };

  // Toggle / Fetch replies for a comment
  const handleToggleReplies = async (commentId: string) => {
    const isCurrentlyExpanded = !!expandedReplies[commentId];

    if (isCurrentlyExpanded) {
      setExpandedReplies((prev) => ({ ...prev, [commentId]: false }));
      return;
    }

    // Expand
    setExpandedReplies((prev) => ({ ...prev, [commentId]: true }));

    // If replies not already loaded for this comment, fetch from backend
    if (!repliesMap[commentId]) {
      setLoadingReplies((prev) => ({ ...prev, [commentId]: true }));
      try {
        const res = await fetch(`/api/posts/comments/${commentId}/replies`);
        if (!res.ok) {
          throw new Error('Failed to fetch replies');
        }
        const data = await res.json();
        setRepliesMap((prev) => ({ ...prev, [commentId]: data.replies || [] }));
      } catch (err) {
        console.error('Error fetching replies:', err);
      } finally {
        setLoadingReplies((prev) => ({ ...prev, [commentId]: false }));
      }
    }
  };

  // Submit a reply to a comment
  const handleSubmitReply = async (e: React.FormEvent, parentCommentId: string) => {
    e.preventDefault();
    if (!replyInputText.trim() || isSubmittingReply) return;

    setIsSubmittingReply(true);
    try {
      const res = await fetch(`/api/posts/${post.id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: replyInputText.trim(), parentId: parentCommentId }),
      });
      const data = await res.json();
      if (data.comment) {
        // Add new reply to repliesMap
        setRepliesMap((prev) => ({
          ...prev,
          [parentCommentId]: [...(prev[parentCommentId] || []), data.comment],
        }));

        // Update repliesCount on the parent comment in commentsList
        setCommentsList((prev) =>
          prev.map((c) =>
            c.id === parentCommentId
              ? { ...c, repliesCount: (c.repliesCount || 0) + 1 }
              : c
          )
        );

        // Increment post comments count
        post.commentsCount += 1;

        // Auto expand replies so the user sees their reply
        setExpandedReplies((prev) => ({ ...prev, [parentCommentId]: true }));

        // Clear input and active replying state
        setReplyInputText('');
        setReplyingToId(null);
      }
    } catch (err) {
      console.error('Error submitting reply:', err);
    } finally {
      setIsSubmittingReply(false);
    }
  };

  // Like individual reply
  const handleLikeReply = async (parentCommentId: string, replyId: string) => {
    const previousReplies = repliesMap[parentCommentId] || [];

    // Optimistic UI update
    setRepliesMap((prev) => ({
      ...prev,
      [parentCommentId]: (prev[parentCommentId] || []).map((r) => {
        if (r.id === replyId) {
          const nextIsLiked = !r.isLiked;
          const nextLikesCount = Math.max(0, (r.likesCount || 0) + (nextIsLiked ? 1 : -1));
          return { ...r, isLiked: nextIsLiked, likesCount: nextLikesCount };
        }
        return r;
      }),
    }));

    try {
      const res = await fetch(`/api/posts/comments/${replyId}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!res.ok) throw new Error('Failed to like reply');
      const data = await res.json();
      if (typeof data.isLiked === 'boolean') {
        setRepliesMap((prev) => ({
          ...prev,
          [parentCommentId]: (prev[parentCommentId] || []).map((r) =>
            r.id === replyId
              ? { ...r, isLiked: data.isLiked, likesCount: data.likesCount }
              : r
          ),
        }));
      }
    } catch (err) {
      console.error('Error liking reply:', err);
      setRepliesMap((prev) => ({ ...prev, [parentCommentId]: previousReplies }));
    }
  };

  return (
    <article className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden mb-5 transition-all">
      {/* Author Header */}
      <div className="p-4 flex items-center justify-between border-b border-slate-100">
        <div className="flex items-center gap-3">
          <img
            src={post.author.avatar}
            alt={post.author.displayName}
            className="w-10 h-10 rounded-full object-cover bg-slate-100"
          />
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-slate-900">
                {post.author.displayName}
              </span>
              {post.author.isVerified && (
                <span className="text-blue-500 text-xs" title="Verified Creator">
                  ✓
                </span>
              )}
              <span className="text-xs text-slate-400">•</span>
              <span className="text-xs text-slate-500">
                {new Date(post.createdAt).toLocaleDateString([], {
                  month: 'short',
                  day: 'numeric',
                })}
              </span>
            </div>
            {post.location && (
              <span className="text-[10px] text-slate-500 block font-medium">
                📍 {post.location}
              </span>
            )}
          </div>
        </div>

        {/* Options menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100"
          >
            <MoreHorizontal className="w-5 h-5" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 top-8 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 w-44 z-20 text-xs font-semibold">
              {post.userId === currentUser.id || currentUser.role === 'admin' ? (
                <button
                  onClick={() => {
                    onDelete?.(post.id);
                    setMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 text-rose-600 hover:bg-rose-50 flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" /> Delete Post
                </button>
              ) : null}
              <button
                onClick={() => {
                  onReport?.('post', post.id);
                  setMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-slate-700 hover:bg-slate-50 flex items-center gap-2"
              >
                <Flag className="w-4 h-4" /> Report Post
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Media Carousel / Content */}
      {post.mediaUrls && post.mediaUrls.length > 0 && (
        <div
          data-no-swipe={post.mediaUrls.length > 1 ? 'true' : undefined}
          className="relative bg-slate-100 dark:bg-slate-800/60 aspect-auto min-h-[280px] max-h-[500px] flex items-center justify-center overflow-hidden cursor-pointer select-none"
          onClick={handleMediaClick}
        >
          {isImageLoading && (
            <div className="absolute inset-0 bg-slate-200 dark:bg-slate-800 animate-shimmer flex items-center justify-center z-10">
              <Camera className="w-10 h-10 text-slate-300 dark:text-slate-600 opacity-60" />
            </div>
          )}

          <img
            src={post.mediaUrls[currentMediaIdx]}
            alt="Post content"
            onLoad={() => setIsImageLoading(false)}
            onError={() => setIsImageLoading(false)}
            style={{ filter: post.filter || 'none' }}
            className={`w-full h-auto max-h-[500px] object-contain transition-opacity duration-300 ${
              isImageLoading ? 'opacity-0' : 'opacity-100'
            }`}
          />

          {/* Big Double Tap Heart Pop */}
          {showCenterHeart && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-30">
              <Heart className="w-24 h-24 text-rose-500 fill-rose-500 drop-shadow-2xl animate-heart-pop" />
            </div>
          )}

          {/* Floating Hearts Rising */}
          {floatingHearts.map((heart) => (
            <div
              key={heart.id}
              className="absolute bottom-4 pointer-events-none z-30 animate-float-up"
              style={{ left: `${heart.x}%` }}
            >
              <Heart
                style={{ width: `${heart.size}px`, height: `${heart.size}px` }}
                className="text-rose-500 fill-rose-500 drop-shadow-lg"
              />
            </div>
          ))}

          {/* Carousel Arrows if multiple */}
          {post.mediaUrls.length > 1 && (
            <>
              {currentMediaIdx > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentMediaIdx(currentMediaIdx - 1);
                  }}
                  className="absolute left-2 p-1.5 rounded-full bg-white/80 text-slate-800 hover:bg-white shadow-sm"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
              )}
              {currentMediaIdx < post.mediaUrls.length - 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setCurrentMediaIdx(currentMediaIdx + 1);
                  }}
                  className="absolute right-2 p-1.5 rounded-full bg-white/80 text-slate-800 hover:bg-white shadow-sm"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              )}
              {/* Pagination Indicators */}
              <div className="absolute bottom-3 flex items-center gap-1.5">
                {post.mediaUrls.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all ${
                      idx === currentMediaIdx ? 'w-5 bg-indigo-600' : 'w-1.5 bg-slate-300'
                    }`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      {/* Action Bar */}
      <div className="px-4 py-3 flex items-center justify-between border-t border-slate-100 relative">
        <div className="flex items-center gap-4">
          <button
            onClick={handleLikeButtonClick}
            className={`flex items-center gap-1.5 text-sm font-semibold transition-transform active:scale-125 relative select-none ${
              post.isLiked ? 'text-rose-500' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Heart className={`w-5 h-5 transition-colors ${post.isLiked ? 'fill-current text-rose-500' : ''}`} />
            <span>{post.likesCount}</span>

            {/* Button Floating Hearts Rising */}
            {buttonHearts.map((heart) => (
              <div
                key={heart.id}
                className="absolute bottom-full left-1/2 -translate-x-1/2 pointer-events-none z-40 animate-button-heart"
                style={
                  {
                    '--x-drift': `${heart.xDrift}px`,
                    '--rot': `${heart.rot}deg`,
                  } as React.CSSProperties
                }
              >
                <Heart
                  style={{ width: `${heart.size}px`, height: `${heart.size}px` }}
                  className={`${heart.color} drop-shadow-md`}
                />
              </div>
            ))}
          </button>

          <button
            onClick={handleToggleComments}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <MessageCircle className="w-5 h-5" />
            <span>{post.commentsCount}</span>
          </button>

          <button
            onClick={() => onShare(post.id)}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
          >
            <Share2 className="w-5 h-5" />
            <span>{post.sharesCount}</span>
          </button>
        </div>

        <button
          onClick={() => onSave(post.id)}
          className={`text-slate-600 hover:text-slate-900 ${
            post.isSaved ? 'text-indigo-600 fill-current' : ''
          }`}
        >
          <Bookmark className={`w-5 h-5 ${post.isSaved ? 'fill-current text-indigo-600' : ''}`} />
        </button>
      </div>

      {/* Caption & Translation */}
      <div className="px-4 pb-3.5 text-xs text-slate-700 leading-relaxed space-y-2">
        <div>
          <span className="font-bold text-slate-900 mr-2">
            {post.author.username}
          </span>
          <span>{post.caption}</span>
        </div>

        {/* AI Translate Option */}
        <div className="flex items-center justify-between pt-1">
          <button
            onClick={handleTranslate}
            disabled={isTranslating}
            className="text-[11px] text-indigo-600 hover:text-indigo-800 font-semibold flex items-center gap-1"
          >
            <Languages className="w-3.5 h-3.5" />
            {isTranslating
              ? 'Translating with Gemini...'
              : translatedText
              ? 'Hide Translation'
              : 'Translate with AI'}
          </button>
        </div>

        {translatedText && (
          <div className="p-2.5 rounded-xl bg-indigo-50 border border-indigo-100 text-[11px] text-indigo-900">
            <span className="font-bold text-indigo-700 block mb-0.5">
              🤖 Gemini Translation (Spanish):
            </span>
            {translatedText}
          </div>
        )}
      </div>

      {/* Comments Drawer */}
      {showComments && (
        <div className="border-t border-slate-100 p-4 bg-slate-50/80 space-y-3">
          {/* Add Comment Input */}
          <form onSubmit={handleAddComment} className="flex gap-2">
            <input
              type="text"
              placeholder="Write a comment..."
              value={newCommentText}
              onChange={(e) => setNewCommentText(e.target.value)}
              className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-semibold shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>

          {/* Comments List */}
          {isLoadingComments ? (
            <InstagramCommentsSkeleton />
          ) : commentsList.length === 0 ? (
            <div className="text-center py-3 text-xs text-slate-500">
              No comments yet. Be the first to comment!
            </div>
          ) : (
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {commentsList.map((cmt) => {
                const isExpanded = !!expandedReplies[cmt.id];
                const isLoadingRep = !!loadingReplies[cmt.id];
                const replies = repliesMap[cmt.id] || [];
                const replyCount = cmt.repliesCount !== undefined ? cmt.repliesCount : replies.length;
                const hasReplies = replyCount > 0 || replies.length > 0;
                const isReplyingThis = replyingToId === cmt.id;

                return (
                  <div
                    key={cmt.id}
                    className="p-3 rounded-xl bg-white border border-slate-200/80 shadow-xs group hover:border-slate-300 transition-colors space-y-2"
                  >
                    {/* Top Comment Content Row */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex gap-2.5 flex-1 min-w-0">
                        <img
                          src={cmt.author.avatar}
                          alt={cmt.author.displayName}
                          className="w-7 h-7 rounded-full object-cover mt-0.5 bg-slate-100 flex-shrink-0"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <span className="text-xs font-bold text-slate-900 truncate">
                              {cmt.author.displayName}
                            </span>
                            <span className="text-[11px] text-slate-400">@{cmt.author.username}</span>
                            {cmt.isPinned && (
                              <span className="bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] px-1 rounded flex items-center gap-0.5 font-semibold">
                                <Pin className="w-2.5 h-2.5" /> Pinned
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-700 break-words mt-0.5">{cmt.content}</p>

                          {/* Sub-actions under comment: Timestamp, Reply Button, and View Replies Toggle */}
                          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-slate-400 select-none flex-wrap">
                            <span>
                              {new Date(cmt.createdAt).toLocaleDateString([], {
                                month: 'short',
                                day: 'numeric',
                              })}
                            </span>

                            {/* Reply Trigger */}
                            <button
                              type="button"
                              onClick={() => {
                                if (replyingToId === cmt.id) {
                                  setReplyingToId(null);
                                  setReplyInputText('');
                                } else {
                                  setReplyingToId(cmt.id);
                                  setReplyInputText(`@${cmt.author.username} `);
                                }
                              }}
                              className="font-semibold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer"
                            >
                              {replyingToId === cmt.id ? 'Cancel' : 'Reply'}
                            </button>

                            {/* View Replies Toggle Button */}
                            {hasReplies && (
                              <button
                                type="button"
                                onClick={() => handleToggleReplies(cmt.id)}
                                disabled={isLoadingRep}
                                className="flex items-center gap-1 font-semibold text-indigo-600 hover:text-indigo-800 transition-colors cursor-pointer group/toggle"
                              >
                                <span className="inline-block w-4 h-[1px] bg-indigo-300 group-hover/toggle:w-5 transition-all" />
                                <span>
                                  {isExpanded
                                    ? 'Hide replies'
                                    : `View ${replyCount} ${replyCount === 1 ? 'reply' : 'replies'}`}
                                </span>
                                {isLoadingRep ? (
                                  <Loader2 className="w-3 h-3 animate-spin text-indigo-600 ml-0.5" />
                                ) : isExpanded ? (
                                  <ChevronUp className="w-3 h-3 text-indigo-600" />
                                ) : (
                                  <ChevronDown className="w-3 h-3 text-indigo-600" />
                                )}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Individual Comment Like Button */}
                      <button
                        id={`like-comment-${cmt.id}`}
                        type="button"
                        onClick={() => handleLikeComment(cmt.id)}
                        title={cmt.isLiked ? 'Unlike comment' : 'Like comment'}
                        aria-label={cmt.isLiked ? 'Unlike comment' : 'Like comment'}
                        className="flex flex-col items-center justify-center gap-0.5 p-1 rounded-lg hover:bg-slate-100 transition-all active:scale-90 flex-shrink-0 cursor-pointer"
                      >
                        <Heart
                          className={`w-3.5 h-3.5 transition-all duration-150 ${
                            cmt.isLiked
                              ? 'text-rose-500 fill-rose-500 scale-110'
                              : 'text-slate-400 hover:text-slate-600'
                          }`}
                        />
                        {(cmt.likesCount ?? 0) > 0 && (
                          <span
                            className={`text-[10px] font-medium leading-none ${
                              cmt.isLiked ? 'text-rose-600 font-semibold' : 'text-slate-400'
                            }`}
                          >
                            {cmt.likesCount}
                          </span>
                        )}
                      </button>
                    </div>

                    {/* Expanded Nested Replies Section */}
                    {isExpanded && (
                      <div className="ml-8 pl-3 border-l-2 border-indigo-100/80 space-y-2 pt-1">
                        {isLoadingRep && replies.length === 0 ? (
                          <div className="flex items-center gap-2 py-2 text-xs text-indigo-600 font-medium">
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Loading replies...</span>
                          </div>
                        ) : replies.length === 0 ? (
                          <div className="text-[11px] text-slate-400 py-1">No replies yet.</div>
                        ) : (
                          replies.map((reply) => (
                            <div
                              key={reply.id}
                              className="flex items-start justify-between gap-2 p-2 rounded-lg bg-slate-50/70 border border-slate-200/60 hover:bg-slate-50 transition-colors"
                            >
                              <div className="flex gap-2 flex-1 min-w-0">
                                <img
                                  src={reply.author.avatar}
                                  alt={reply.author.displayName}
                                  className="w-5 h-5 rounded-full object-cover mt-0.5 bg-slate-100 flex-shrink-0"
                                />
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-[11px] font-bold text-slate-900 truncate">
                                      {reply.author.displayName}
                                    </span>
                                    <span className="text-[10px] text-slate-400">@{reply.author.username}</span>
                                  </div>
                                  <p className="text-xs text-slate-700 break-words mt-0.5">{reply.content}</p>
                                  <div className="flex items-center gap-2.5 mt-1 text-[10px] text-slate-400">
                                    <span>
                                      {new Date(reply.createdAt).toLocaleDateString([], {
                                        month: 'short',
                                        day: 'numeric',
                                      })}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setReplyingToId(cmt.id);
                                        setReplyInputText(`@${reply.author.username} `);
                                      }}
                                      className="font-semibold text-slate-500 hover:text-indigo-600 cursor-pointer"
                                    >
                                      Reply
                                    </button>
                                  </div>
                                </div>
                              </div>

                              {/* Reply Like Button */}
                              <button
                                type="button"
                                onClick={() => handleLikeReply(cmt.id, reply.id)}
                                title={reply.isLiked ? 'Unlike reply' : 'Like reply'}
                                aria-label={reply.isLiked ? 'Unlike reply' : 'Like reply'}
                                className="flex flex-col items-center justify-center gap-0.5 p-1 rounded hover:bg-white transition-all active:scale-90 flex-shrink-0 cursor-pointer"
                              >
                                <Heart
                                  className={`w-3 h-3 transition-all duration-150 ${
                                    reply.isLiked
                                      ? 'text-rose-500 fill-rose-500 scale-110'
                                      : 'text-slate-400 hover:text-slate-600'
                                  }`}
                                />
                                {(reply.likesCount ?? 0) > 0 && (
                                  <span
                                    className={`text-[9px] font-medium leading-none ${
                                      reply.isLiked ? 'text-rose-600 font-semibold' : 'text-slate-400'
                                    }`}
                                  >
                                    {reply.likesCount}
                                  </span>
                                )}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}

                    {/* Inline Reply Input when replying to this comment */}
                    {isReplyingThis && (
                      <form
                        onSubmit={(e) => handleSubmitReply(e, cmt.id)}
                        className="ml-8 mt-2 flex gap-1.5 items-center p-1.5 bg-indigo-50/70 border border-indigo-100 rounded-xl"
                      >
                        <input
                          type="text"
                          placeholder={`Reply to @${cmt.author.username}...`}
                          value={replyInputText}
                          onChange={(e) => setReplyInputText(e.target.value)}
                          autoFocus
                          className="flex-1 bg-white border border-indigo-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            setReplyingToId(null);
                            setReplyInputText('');
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
                          title="Cancel"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="submit"
                          disabled={!replyInputText.trim() || isSubmittingReply}
                          className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold flex items-center gap-1 shadow-xs cursor-pointer"
                        >
                          {isSubmittingReply ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                          ) : (
                            <Send className="w-3 h-3" />
                          )}
                        </button>
                      </form>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </article>
  );
};
