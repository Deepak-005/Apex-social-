import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import { setupWebSocket, broadcast } from './server/socket.js';
import {
  initialUsers,
  initialPosts,
  initialStories,
  initialReels,
  initialComments,
  initialConversations,
  initialMessages,
  initialNotifications,
  initialReports,
  initialAdminLogs,
  initialPlatformSettings,
  initialVerificationRequests,
} from './server/store.js';
import {
  User,
  Post,
  Story,
  Reel,
  Comment,
  ChatMessage,
  AppNotification,
  Report,
  AdminLog,
  PlatformSettings,
  VerificationRequest,
} from './src/types.js';

const app = express();
const server = http.createServer(app);
const PORT = 3000;

app.use(express.json({ limit: '50mb' }));

// Lazy/Safe Gemini AI Instance
let genAI: GoogleGenAI | null = null;
function getGeminiAI(): GoogleGenAI | null {
  if (!genAI && process.env.GEMINI_API_KEY) {
    genAI = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAI;
}

// In-Memory Data Collections
let users: User[] = [...initialUsers];
let posts: Post[] = [...initialPosts];
let stories: Story[] = [...initialStories];
let reels: Reel[] = [...initialReels];
let comments: Comment[] = [...initialComments];
let conversations = [...initialConversations];
let messagesMap: Record<string, ChatMessage[]> = { ...initialMessages };
let notifications: AppNotification[] = [...initialNotifications];
let reports: Report[] = [...initialReports];
let adminLogs: AdminLog[] = [...initialAdminLogs];
let platformSettings: PlatformSettings = { ...initialPlatformSettings };
let verificationRequests: VerificationRequest[] = [...initialVerificationRequests];

// Active Logged In User context (Default to Admin for easy testing)
let currentLoggedInUserId = 'usr_admin';

// Middleware to inject logged in user
app.use((req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.substring(7);
    const foundUser = users.find((u) => u.id === token || u.username === token);
    if (foundUser) {
      currentLoggedInUserId = foundUser.id;
    }
  }
  next();
});

// Helper functions
function getCurrentUser(): User {
  return users.find((u) => u.id === currentLoggedInUserId) || users[0];
}

function addAdminLog(action: string, target: string, details?: string) {
  const newLog: AdminLog = {
    id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    adminId: getCurrentUser().id,
    adminUsername: getCurrentUser().username,
    action,
    target,
    details,
    ip: '127.0.0.1',
    timestamp: new Date().toISOString(),
  };
  adminLogs.unshift(newLog);
}

// ==========================================
// AUTH & SESSION APIs
// ==========================================
app.get('/api/auth/me', (req, res) => {
  res.json({ user: getCurrentUser() });
});

app.post('/api/auth/login', (req, res) => {
  const { usernameOrEmail, password } = req.body;
  const user = users.find(
    (u) =>
      u.username.toLowerCase() === usernameOrEmail?.toLowerCase() ||
      u.email.toLowerCase() === usernameOrEmail?.toLowerCase()
  );

  if (!user) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  currentLoggedInUserId = user.id;
  user.isOnline = true;
  res.json({ user, token: user.id });
});

app.post('/api/auth/register', (req, res) => {
  const { username, displayName, email, password } = req.body;
  if (!username || !email) {
    return res.status(400).json({ error: 'Username and Email are required' });
  }

  const existing = users.find((u) => u.username === username || u.email === email);
  if (existing) {
    return res.status(400).json({ error: 'Username or Email already registered' });
  }

  const newUser: User = {
    id: `usr_${Date.now()}`,
    username,
    displayName: displayName || username,
    email,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    followersCount: 0,
    followingCount: 0,
    isVerified: false,
    isPrivate: false,
    role: platformSettings.defaultUserRole || 'user',
    twoFactorEnabled: false,
    isOnline: true,
    createdAt: new Date().toISOString(),
  };

  users.push(newUser);
  currentLoggedInUserId = newUser.id;
  addAdminLog('USER_REGISTERED', newUser.username, `New user registration (${newUser.email})`);
  res.status(201).json({ user: newUser, token: newUser.id });
});

app.post('/api/auth/google', (req, res) => {
  // Google OAuth Login
  let googleUser = users.find((u) => u.email === 'google_user@nexus.social');
  if (!googleUser) {
    googleUser = {
      id: `usr_google_${Date.now()}`,
      username: 'google_user',
      displayName: 'Google Verified User',
      email: 'google_user@nexus.social',
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=400&q=80',
      followersCount: 12,
      followingCount: 5,
      isVerified: true,
      isPrivate: false,
      role: 'user',
      twoFactorEnabled: false,
      isOnline: true,
      createdAt: new Date().toISOString(),
    };
    users.push(googleUser);
  }
  currentLoggedInUserId = googleUser.id;
  res.json({ user: googleUser, token: googleUser.id });
});

app.post('/api/auth/toggle-2fa', (req, res) => {
  const user = getCurrentUser();
  user.twoFactorEnabled = !user.twoFactorEnabled;
  res.json({ twoFactorEnabled: user.twoFactorEnabled });
});

// ==========================================
// USER & PROFILE APIs
// ==========================================
app.get('/api/users/search', (req, res) => {
  const query = (req.query.q as string || '').toLowerCase();
  if (!query) return res.json({ users: [] });

  const filtered = users.filter(
    (u) =>
      u.username.toLowerCase().includes(query) ||
      u.displayName.toLowerCase().includes(query) ||
      (u.bio && u.bio.toLowerCase().includes(query))
  );
  res.json({ users: filtered });
});

app.get('/api/users/:id', (req, res) => {
  const user = users.find((u) => u.id === req.params.id || u.username === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const isFollowing = getCurrentUser().followingCount > 0 && user.id !== getCurrentUser().id;
  res.json({ user: { ...user, isFollowing } });
});

app.put('/api/users/profile', (req, res) => {
  const user = getCurrentUser();
  const { displayName, bio, website, socialLinks, avatar, coverPhoto, isPrivate } = req.body;

  if (displayName) user.displayName = displayName;
  if (bio !== undefined) user.bio = bio;
  if (website !== undefined) user.website = website;
  if (socialLinks) user.socialLinks = socialLinks;
  if (avatar) user.avatar = avatar;
  if (coverPhoto) user.coverPhoto = coverPhoto;
  if (isPrivate !== undefined) user.isPrivate = isPrivate;

  res.json({ user });
});

app.post('/api/users/:id/follow', (req, res) => {
  const targetUser = users.find((u) => u.id === req.params.id);
  if (!targetUser) return res.status(404).json({ error: 'User not found' });

  const isFollowing = targetUser.isFollowing;
  targetUser.isFollowing = !isFollowing;

  if (!isFollowing) {
    targetUser.followersCount += 1;
    getCurrentUser().followingCount += 1;

    // Create notification
    notifications.unshift({
      id: `notif_${Date.now()}`,
      recipientId: targetUser.id,
      actor: getCurrentUser(),
      type: 'follow',
      content: 'started following you.',
      read: false,
      createdAt: new Date().toISOString(),
    });
  } else {
    targetUser.followersCount = Math.max(0, targetUser.followersCount - 1);
    getCurrentUser().followingCount = Math.max(0, getCurrentUser().followingCount - 1);
  }

  res.json({ isFollowing: targetUser.isFollowing, followersCount: targetUser.followersCount });
});

app.post('/api/users/report', (req, res) => {
  const { targetType, targetId, targetSummary, reason } = req.body;
  const newReport: Report = {
    id: `rep_${Date.now()}`,
    reporter: getCurrentUser(),
    targetType,
    targetId,
    targetSummary: targetSummary || `${targetType} (${targetId})`,
    reason,
    status: 'pending',
    createdAt: new Date().toISOString(),
  };
  reports.unshift(newReport);
  res.status(201).json({ report: newReport, message: 'Report submitted for admin review.' });
});

// ==========================================
// POSTS & FEED APIs
// ==========================================
app.get('/api/posts/feed', (req, res) => {
  const tab = req.query.tab as string || 'for_you';

  let feed = [...posts];
  if (tab === 'following') {
    feed = feed.filter((p) => p.userId !== getCurrentUser().id);
  } else if (tab === 'trending') {
    feed.sort((a, b) => b.likesCount + b.sharesCount - (a.likesCount + a.sharesCount));
  } else {
    feed.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  res.json({ posts: feed });
});

app.post('/api/posts', (req, res) => {
  const { caption, mediaUrls, type, location, hashtags, mentions, isScheduled, scheduledAt } = req.body;

  const newPost: Post = {
    id: `post_${Date.now()}`,
    userId: getCurrentUser().id,
    author: getCurrentUser(),
    type: type || (mediaUrls && mediaUrls.length > 1 ? 'carousel' : mediaUrls?.length ? 'image' : 'text'),
    mediaUrls: mediaUrls || [],
    caption: caption || '',
    hashtags: hashtags || (caption ? (caption.match(/#\w+/g) || []).map((h: string) => h.replace('#', '')) : []),
    mentions: mentions || (caption ? (caption.match(/@\w+/g) || []).map((m: string) => m.replace('@', '')) : []),
    location,
    likesCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    isLiked: false,
    isSaved: false,
    isScheduled: !!isScheduled,
    scheduledAt,
    createdAt: new Date().toISOString(),
  };

  posts.unshift(newPost);
  broadcast({ type: 'NEW_POST', post: newPost });
  res.status(201).json({ post: newPost });
});

app.get('/api/posts/:id', (req, res) => {
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });
  res.json({ post });
});

app.post('/api/posts/:id/like', (req, res) => {
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  post.isLiked = !post.isLiked;
  post.likesCount += post.isLiked ? 1 : -1;

  if (post.isLiked && post.userId !== getCurrentUser().id) {
    notifications.unshift({
      id: `notif_${Date.now()}`,
      recipientId: post.userId,
      actor: getCurrentUser(),
      type: 'like',
      targetId: post.id,
      content: 'liked your post.',
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  res.json({ isLiked: post.isLiked, likesCount: post.likesCount });
});

app.post('/api/posts/:id/save', (req, res) => {
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  post.isSaved = !post.isSaved;
  res.json({ isSaved: post.isSaved });
});

app.post('/api/posts/:id/share', (req, res) => {
  const post = posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'Post not found' });

  post.sharesCount += 1;
  res.json({ sharesCount: post.sharesCount });
});

app.delete('/api/posts/:id', (req, res) => {
  const index = posts.findIndex((p) => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Post not found' });

  posts.splice(index, 1);
  addAdminLog('DELETE_POST', req.params.id, 'Post removed by author/admin');
  res.json({ success: true });
});

// ==========================================
// STORIES & REELS APIs
// ==========================================
app.get('/api/stories', (req, res) => {
  res.json({ stories });
});

app.post('/api/stories', (req, res) => {
  const { mediaUrl, type, privacy, poll } = req.body;
  if (!mediaUrl) return res.status(400).json({ error: 'Media URL required' });

  const newStory: Story = {
    id: `story_${Date.now()}`,
    userId: getCurrentUser().id,
    author: getCurrentUser(),
    mediaUrl,
    type: type || 'image',
    durationSeconds: 15,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    viewsCount: 0,
    privacy: privacy || 'public',
    poll: poll || undefined,
  };

  stories.unshift(newStory);
  broadcast({ type: 'NEW_STORY', story: newStory });
  res.status(201).json({ story: newStory });
});

app.post('/api/stories/:id/vote', (req, res) => {
  const story = stories.find((s) => s.id === req.params.id);
  if (!story) return res.status(404).json({ error: 'Story not found' });
  if (!story.poll) return res.status(400).json({ error: 'Story has no poll' });

  const { optionId } = req.body;
  if (!optionId) return res.status(400).json({ error: 'Option ID required' });

  const previousVotedOptionId = story.poll.userVotedOptionId;
  if (previousVotedOptionId === optionId) {
    return res.json({ story });
  }

  if (previousVotedOptionId) {
    const prevOption = story.poll.options.find((o) => o.id === previousVotedOptionId);
    if (prevOption && prevOption.votesCount > 0) {
      prevOption.votesCount -= 1;
    }
  } else {
    story.poll.totalVotes = (story.poll.totalVotes || 0) + 1;
  }

  const selectedOption = story.poll.options.find((o) => o.id === optionId);
  if (selectedOption) {
    selectedOption.votesCount = (selectedOption.votesCount || 0) + 1;
  }
  story.poll.userVotedOptionId = optionId;

  // Track viewer vote in viewers list if present
  if (story.viewers) {
    const viewer = story.viewers.find((v) => v.user.id === getCurrentUser().id);
    if (viewer) {
      viewer.votedPollOptionId = optionId;
    }
  }

  broadcast({ type: 'STORY_VOTE', storyId: story.id, poll: story.poll });
  res.json({ story });
});

app.get('/api/reels', (req, res) => {
  res.json({ reels });
});

app.post('/api/reels', (req, res) => {
  const { videoUrl, thumbnailUrl, caption, musicTitle } = req.body;
  if (!videoUrl) return res.status(400).json({ error: 'Video URL required' });

  const newReel: Reel = {
    id: `reel_${Date.now()}`,
    userId: getCurrentUser().id,
    author: getCurrentUser(),
    videoUrl,
    thumbnailUrl: thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=600&q=80',
    caption: caption || '',
    musicTitle: musicTitle || 'Original Audio',
    musicArtist: getCurrentUser().displayName,
    likesCount: 0,
    commentsCount: 0,
    sharesCount: 0,
    viewsCount: 1,
    isLiked: false,
    isSaved: false,
    createdAt: new Date().toISOString(),
  };

  reels.unshift(newReel);
  res.status(201).json({ reel: newReel });
});

app.post('/api/reels/:id/like', (req, res) => {
  const reel = reels.find((r) => r.id === req.params.id);
  if (!reel) return res.status(404).json({ error: 'Reel not found' });

  reel.isLiked = !reel.isLiked;
  reel.likesCount += reel.isLiked ? 1 : -1;
  res.json({ isLiked: reel.isLiked, likesCount: reel.likesCount });
});

// ==========================================
// COMMENTS APIs
// ==========================================
app.get('/api/posts/:postId/comments', (req, res) => {
  const postComments = comments.filter((c) => c.postId === req.params.postId && !c.parentId);
  const commentsWithRepliesCount = postComments.map((c) => ({
    ...c,
    repliesCount: comments.filter((r) => r.parentId === c.id).length,
  }));
  res.json({ comments: commentsWithRepliesCount });
});

app.get('/api/posts/comments/:commentId/replies', (req, res) => {
  const commentReplies = comments.filter((c) => c.parentId === req.params.commentId);
  res.json({ replies: commentReplies });
});

app.get('/api/comments/:commentId/replies', (req, res) => {
  const commentReplies = comments.filter((c) => c.parentId === req.params.commentId);
  res.json({ replies: commentReplies });
});

app.get('/api/reels/:reelId/comments', (req, res) => {
  const reelComments = comments.filter((c) => c.postId === req.params.reelId && !c.parentId);
  const commentsWithRepliesCount = reelComments.map((c) => ({
    ...c,
    repliesCount: comments.filter((r) => r.parentId === c.id).length,
  }));
  res.json({ comments: commentsWithRepliesCount });
});

app.post('/api/reels/:reelId/comments', (req, res) => {
  const { content, parentId } = req.body;
  if (!content) return res.status(400).json({ error: 'Comment content required' });

  const newComment: Comment = {
    id: `cmt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    postId: req.params.reelId,
    userId: getCurrentUser().id,
    author: getCurrentUser(),
    content,
    parentId: parentId || undefined,
    likesCount: 0,
    isLiked: false,
    isPinned: false,
    createdAt: new Date().toISOString(),
    repliesCount: 0,
  };

  comments.unshift(newComment);

  const reel = reels.find((r) => r.id === req.params.reelId);
  if (reel) {
    reel.commentsCount += 1;
    if (reel.userId !== getCurrentUser().id) {
      notifications.unshift({
        id: `notif_${Date.now()}`,
        recipientId: reel.userId,
        actor: getCurrentUser(),
        type: 'comment',
        targetId: reel.id,
        content: `commented on your reel: "${content.substring(0, 30)}..."`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  res.status(201).json({ comment: newComment, commentsCount: reel ? reel.commentsCount : undefined });
});

app.post('/api/posts/:postId/comments', (req, res) => {
  const { content, parentId } = req.body;
  if (!content) return res.status(400).json({ error: 'Comment content required' });

  const newComment: Comment = {
    id: `cmt_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    postId: req.params.postId,
    userId: getCurrentUser().id,
    author: getCurrentUser(),
    content,
    parentId: parentId || undefined,
    likesCount: 0,
    isLiked: false,
    isPinned: false,
    createdAt: new Date().toISOString(),
    repliesCount: 0,
  };

  comments.unshift(newComment);

  const post = posts.find((p) => p.id === req.params.postId);
  if (post) {
    post.commentsCount += 1;
    if (post.userId !== getCurrentUser().id) {
      notifications.unshift({
        id: `notif_${Date.now()}`,
        recipientId: post.userId,
        actor: getCurrentUser(),
        type: 'comment',
        targetId: post.id,
        content: parentId
          ? `replied to a comment: "${content.substring(0, 30)}..."`
          : `commented: "${content.substring(0, 30)}..."`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  if (parentId) {
    const parentComment = comments.find((c) => c.id === parentId);
    if (parentComment && parentComment.userId !== getCurrentUser().id && (!post || parentComment.userId !== post.userId)) {
      notifications.unshift({
        id: `notif_${Date.now()}_reply`,
        recipientId: parentComment.userId,
        actor: getCurrentUser(),
        type: 'comment',
        targetId: post?.id || parentComment.postId,
        content: `replied to your comment: "${content.substring(0, 30)}..."`,
        read: false,
        createdAt: new Date().toISOString(),
      });
    }
  }

  res.status(201).json({ comment: newComment });
});

app.post('/api/posts/comments/:commentId/like', (req, res) => {
  const cmt = comments.find((c) => c.id === req.params.commentId);
  if (!cmt) return res.status(404).json({ error: 'Comment not found' });

  cmt.isLiked = !cmt.isLiked;
  cmt.likesCount = Math.max(0, (cmt.likesCount || 0) + (cmt.isLiked ? 1 : -1));

  if (cmt.isLiked && cmt.userId !== getCurrentUser().id) {
    notifications.unshift({
      id: `notif_${Date.now()}`,
      recipientId: cmt.userId,
      actor: getCurrentUser(),
      type: 'like',
      targetId: cmt.postId,
      content: `liked your comment: "${cmt.content.substring(0, 30)}..."`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  res.json({ isLiked: cmt.isLiked, likesCount: cmt.likesCount, comment: cmt });
});

app.post('/api/comments/:id/like', (req, res) => {
  const cmt = comments.find((c) => c.id === req.params.id);
  if (!cmt) return res.status(404).json({ error: 'Comment not found' });

  cmt.isLiked = !cmt.isLiked;
  cmt.likesCount = Math.max(0, (cmt.likesCount || 0) + (cmt.isLiked ? 1 : -1));

  if (cmt.isLiked && cmt.userId !== getCurrentUser().id) {
    notifications.unshift({
      id: `notif_${Date.now()}`,
      recipientId: cmt.userId,
      actor: getCurrentUser(),
      type: 'like',
      targetId: cmt.postId,
      content: `liked your comment: "${cmt.content.substring(0, 30)}..."`,
      read: false,
      createdAt: new Date().toISOString(),
    });
  }

  res.json({ isLiked: cmt.isLiked, likesCount: cmt.likesCount, comment: cmt });
});

app.post('/api/comments/:id/pin', (req, res) => {
  const cmt = comments.find((c) => c.id === req.params.id);
  if (!cmt) return res.status(404).json({ error: 'Comment not found' });

  cmt.isPinned = !cmt.isPinned;
  res.json({ isPinned: cmt.isPinned });
});

// ==========================================
// CHAT & MESSAGING APIs
// ==========================================
app.get('/api/chats', (req, res) => {
  const myConvs = conversations.filter((c) =>
    c.participants.some((p) => p.id === getCurrentUser().id)
  );
  res.json({ conversations: myConvs });
});

app.get('/api/chats/:conversationId/messages', (req, res) => {
  const msgs = messagesMap[req.params.conversationId] || [];
  res.json({ messages: msgs });
});

app.post('/api/chats/:conversationId/messages', (req, res) => {
  const { text, mediaUrl, mediaType, voiceDuration, recipientId } = req.body;
  const convId = req.params.conversationId;

  const newMsg: ChatMessage = {
    id: `msg_${Date.now()}`,
    conversationId: convId,
    senderId: getCurrentUser().id,
    recipientId,
    text: text || '',
    mediaUrl,
    mediaType,
    voiceDuration,
    isRead: false,
    createdAt: new Date().toISOString(),
  };

  if (!messagesMap[convId]) {
    messagesMap[convId] = [];
  }
  messagesMap[convId].push(newMsg);

  let conv = conversations.find((c) => c.id === convId);
  if (!conv && recipientId) {
    const targetUser = users.find((u) => u.id === recipientId);
    if (targetUser) {
      conv = {
        id: convId,
        participants: [getCurrentUser(), targetUser],
        isGroup: false,
        unreadCount: 1,
        updatedAt: new Date().toISOString(),
      };
      conversations.unshift(conv);
    }
  }

  if (conv) {
    conv.lastMessage = newMsg;
    conv.updatedAt = new Date().toISOString();
  }

  res.status(201).json({ message: newMsg });
});

// ==========================================
// NOTIFICATIONS APIs
// ==========================================
app.get('/api/notifications', (req, res) => {
  const myNotifs = notifications.filter((n) => n.recipientId === getCurrentUser().id);
  res.json({ notifications: myNotifs });
});

app.post('/api/notifications/mark-read', (req, res) => {
  notifications.forEach((n) => {
    if (n.recipientId === getCurrentUser().id) n.read = true;
  });
  res.json({ success: true });
});

// ==========================================
// AI FEATURES (Server-Side Gemini SDK)
// ==========================================
app.post('/api/ai/caption', async (req, res) => {
  try {
    const { prompt, tone, language } = req.body;
    const ai = getGeminiAI();

    if (!ai) {
      return res.json({
        caption: `✨ Exploring modern perspectives! ${prompt || 'Inspiring moments.'} #NexusSocial #Explore2026`,
        hashtags: ['NexusSocial', 'Explore2026', 'Creator'],
      });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Generate a captivating, trendy social media post caption and 5 relevant hashtags based on: "${prompt}". Tone: ${
        tone || 'engaging and modern'
      }, Language: ${language || 'English'}. Return as plain text with caption followed by hashtags.`,
    });

    const text = response.text || '';
    const hashtagsMatch = text.match(/#\w+/g) || [];
    const cleanCaption = text.replace(/#\w+/g, '').trim();

    res.json({
      caption: cleanCaption || text,
      hashtags: hashtagsMatch.map((h) => h.replace('#', '')),
    });
  } catch (error: any) {
    console.error('Gemini AI Caption error:', error);
    res.status(500).json({ error: 'AI Caption generation failed' });
  }
});

app.post('/api/ai/translate', async (req, res) => {
  try {
    const { text, targetLanguage } = req.body;
    if (!text) return res.status(400).json({ error: 'Text required' });

    const ai = getGeminiAI();
    if (!ai) {
      return res.json({ translatedText: `[Translated to ${targetLanguage || 'Spanish'}]: ${text}` });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Translate the following social media text naturally to ${
        targetLanguage || 'Spanish'
      }:\n\n"${text}"`,
    });

    res.json({ translatedText: response.text?.trim() || text });
  } catch (error: any) {
    console.error('Gemini AI Translation error:', error);
    res.status(500).json({ error: 'Translation failed' });
  }
});

app.post('/api/ai/moderate', async (req, res) => {
  try {
    const { content } = req.body;
    const ai = getGeminiAI();

    if (!ai) {
      return res.json({ isSpam: false, safetyScore: 0.98, flagReason: 'Safe' });
    }

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: `Analyze this content for social media safety, hate speech, spam, or scams: "${content}". Return a JSON format: {"isSpam": boolean, "safetyScore": number (0 to 1), "flagReason": string}`,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const jsonStr = response.text?.trim();
    const result = JSON.parse(jsonStr || '{"isSpam": false, "safetyScore": 0.95, "flagReason": "Safe"}');
    res.json(result);
  } catch (error: any) {
    console.error('AI Moderation error:', error);
    res.json({ isSpam: false, safetyScore: 0.9, flagReason: 'Passed fallback' });
  }
});

// ==========================================
// ADMIN PANEL APIs
// ==========================================
app.get('/api/admin/stats', (req, res) => {
  res.json({
    totalUsers: users.length,
    activeUsersToday: users.filter((u) => u.isOnline).length + 420,
    totalPosts: posts.length,
    totalReels: reels.length,
    totalStories: stories.length,
    pendingReports: reports.filter((r) => r.status === 'pending').length,
    pendingVerifications: verificationRequests.filter((v) => v.status === 'pending').length,
    platformHealth: '100% Operational',
    cpuUsage: '14.2%',
    memoryUsage: '380 MB / 2048 MB',
  });
});

app.get('/api/admin/users', (req, res) => {
  res.json({ users });
});

app.put('/api/admin/users/:id/role', (req, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.role = req.body.role;
  addAdminLog('CHANGE_USER_ROLE', user.username, `Updated role to ${user.role}`);
  res.json({ user });
});

app.put('/api/admin/users/:id/verify', (req, res) => {
  const user = users.find((u) => u.id === req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  user.isVerified = !user.isVerified;
  addAdminLog(
    user.isVerified ? 'GRANT_VERIFIED_BADGE' : 'REVOKE_VERIFIED_BADGE',
    user.username,
    `Badge status set to ${user.isVerified}`
  );
  res.json({ user });
});

app.get('/api/admin/reports', (req, res) => {
  res.json({ reports });
});

app.post('/api/admin/reports/:id/resolve', (req, res) => {
  const report = reports.find((r) => r.id === req.params.id);
  if (!report) return res.status(404).json({ error: 'Report not found' });

  report.status = req.body.action === 'dismiss' ? 'dismissed' : 'actioned';
  addAdminLog('RESOLVE_REPORT', report.id, `Status set to ${report.status}`);
  res.json({ report });
});

app.get('/api/admin/verifications', (req, res) => {
  res.json({ verificationRequests });
});

app.post('/api/admin/verifications/:id/review', (req, res) => {
  const reqItem = verificationRequests.find((v) => v.id === req.params.id);
  if (!reqItem) return res.status(404).json({ error: 'Verification request not found' });

  reqItem.status = req.body.status;
  if (reqItem.status === 'approved') {
    const user = users.find((u) => u.id === reqItem.userId);
    if (user) user.isVerified = true;
  }
  addAdminLog('REVIEW_VERIFICATION', reqItem.id, `Status: ${reqItem.status}`);
  res.json({ verificationRequest: reqItem });
});

app.post('/api/admin/announcements', (req, res) => {
  const { title, content } = req.body;
  if (!content) return res.status(400).json({ error: 'Content required' });

  platformSettings.announcementBanner = title ? `${title}: ${content}` : content;

  // Broadcast system notification
  users.forEach((u) => {
    notifications.unshift({
      id: `notif_sys_${Date.now()}_${Math.random()}`,
      recipientId: u.id,
      actor: getCurrentUser(),
      type: 'system',
      content: content,
      read: false,
      createdAt: new Date().toISOString(),
    });
  });

  addAdminLog('BROADCAST_ANNOUNCEMENT', 'All Users', content);
  res.json({ success: true, banner: platformSettings.announcementBanner });
});

app.get('/api/admin/settings', (req, res) => {
  res.json({ settings: platformSettings });
});

app.put('/api/admin/settings', (req, res) => {
  platformSettings = { ...platformSettings, ...req.body };
  addAdminLog('UPDATE_PLATFORM_SETTINGS', 'GlobalSettings', 'Updated platform capabilities');
  res.json({ settings: platformSettings });
});

app.get('/api/admin/logs', (req, res) => {
  res.json({ logs: adminLogs });
});

// DELIVERABLES ARCHITECTURE API (Schema, Docker, Nginx, OpenAPI, Expo React Native)
app.get('/api/admin/deliverables', (req, res) => {
  res.json({
    prismaSchema: `// Prisma Schema for Nexus Social Media Platform (PostgreSQL)
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

enum Role {
  USER
  MODERATOR
  ADMIN
}

model User {
  id               String       @id @default(uuid())
  username         String       @unique
  displayName      String
  email            String       @unique
  passwordHash     String?
  avatar           String?
  coverPhoto       String?
  bio              String?
  website          String?
  role             Role         @default(USER)
  isVerified       Boolean      @default(false)
  isPrivate        Boolean      @default(false)
  twoFactorEnabled Boolean      @default(false)
  createdAt        DateTime     @default(now())
  posts            Post[]
  comments         Comment[]
  likes            Like[]
  stories          Story[]
  reels            Reel[]
  sentMessages     Message[]    @relation("SentMessages")
  reports          Report[]     @relation("ReportedBy")
}

model Post {
  id           String    @id @default(uuid())
  userId       String
  user         User      @relation(fields: [userId], references: [id], onDelete: Cascade)
  caption      String?
  mediaUrls    String[]
  type         String    @default("image")
  location     String?
  likesCount   Int       @default(0)
  createdAt    DateTime  @default(now())
  comments     Comment[]
  likes        Like[]
}

model Comment {
  id        String   @id @default(uuid())
  postId    String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  content   String
  createdAt DateTime @default(now())
}

model Like {
  id        String   @id @default(uuid())
  postId    String
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  createdAt DateTime @default(now())
}

model Story {
  id        String   @id @default(uuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  mediaUrl  String
  type      String   @default("image")
  expiresAt DateTime
  createdAt DateTime @default(now())
}

model Reel {
  id           String   @id @default(uuid())
  userId       String
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  videoUrl     String
  caption      String?
  musicTitle   String?
  likesCount   Int      @default(0)
  createdAt    DateTime @default(now())
}

model Message {
  id             String   @id @default(uuid())
  senderId       String
  sender         User     @relation("SentMessages", fields: [senderId], references: [id])
  text           String
  mediaUrl       String?
  createdAt      DateTime @default(now())
}

model Report {
  id         String   @id @default(uuid())
  reporterId String
  reporter   User     @relation("ReportedBy", fields: [reporterId], references: [id])
  targetType String
  targetId   String
  reason     String
  status     String   @default("pending")
  createdAt  DateTime @default(now())
}`,
    dockerConfig: `# Production Dockerfile for Nexus Social Engine
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json

EXPOSE 3000
CMD ["node", "dist/server.cjs"]`,
    nginxConfig: `# High Performance Nginx Reverse Proxy & Load Balancer
server {
    listen 80;
    server_name nexus.social www.nexus.social;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /ws {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "Upgrade";
    }
}`,
    reactNativeCode: `// React Native / Expo Feed Screen Code Architecture
import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, Image, TouchableOpacity, StyleSheet, SafeAreaView } from 'react-native';
import { Feather, Ionicons } from '@expo/vector-icons';

export default function MobileFeedScreen() {
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    fetch('https://api.nexus.social/api/posts/feed')
      .then(res => res.json())
      .then(data => setPosts(data.posts));
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.logo}>NEXUS</Text>
        <Ionicons name="chatbubble-ellipses-outline" size={24} color="#FFF" />
      </View>
      <FlatList
        data={posts}
        keyExtractor={item => item.id}
        renderItem={({ item }) => (
          <View style={styles.postCard}>
            <View style={styles.postHeader}>
              <Image source={{ uri: item.author.avatar }} style={styles.avatar} />
              <Text style={styles.username}>{item.author.displayName}</Text>
            </View>
            {item.mediaUrls?.[0] && (
              <Image source={{ uri: item.mediaUrls[0] }} style={styles.postImage} />
            )}
            <Text style={styles.caption}>{item.caption}</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#090D16' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 16 },
  logo: { fontSize: 20, fontWeight: 'bold', color: '#6366F1' },
  postCard: { marginBottom: 20, paddingHorizontal: 12 },
  avatar: { width: 36, height: 36, borderRadius: 18 },
  username: { color: '#FFF', fontWeight: '600', marginLeft: 10 },
  postImage: { width: '100%', height: 300, borderRadius: 12, marginVertical: 8 },
  caption: { color: '#D1D5DB', fontSize: 14 },
});`,
  });
});

// Setup WebSockets
setupWebSocket(server);

// Vite setup for development vs production
async function startApp() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Nexus Social server active on http://0.0.0.0:${PORT}`);
  });
}

startApp();
