export type UserRole = 'user' | 'moderator' | 'admin';

export interface User {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatar: string;
  coverPhoto?: string;
  bio?: string;
  website?: string;
  socialLinks?: {
    twitter?: string;
    github?: string;
    linkedin?: string;
    instagram?: string;
  };
  followersCount: number;
  followingCount: number;
  isVerified: boolean;
  isPrivate: boolean;
  role: UserRole;
  twoFactorEnabled: boolean;
  isOnline: boolean;
  lastSeen?: string;
  isFollowing?: boolean;
  isBlocked?: boolean;
  createdAt: string;
}

export type PostMediaType = 'image' | 'video' | 'text' | 'carousel';

export interface Post {
  id: string;
  userId: string;
  author: User;
  type: PostMediaType;
  mediaUrls: string[];
  caption: string;
  hashtags: string[];
  mentions: string[];
  location?: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  isLiked: boolean;
  isSaved: boolean;
  isArchived?: boolean;
  isScheduled?: boolean;
  scheduledAt?: string;
  filter?: string;
  createdAt: string;
  aiModerated?: boolean;
  aiSpamScore?: number;
}

export interface StoryViewer {
  user: User;
  viewedAt: string;
  reaction?: string;
  votedPollOptionId?: string;
}

export interface StoryPollOption {
  id: string;
  text: string;
  votesCount: number;
}

export interface StoryPoll {
  id: string;
  question: string;
  options: StoryPollOption[];
  userVotedOptionId?: string;
  totalVotes: number;
}

export interface Story {
  id: string;
  userId: string;
  author: User;
  mediaUrl: string;
  type: 'image' | 'video';
  durationSeconds: number;
  createdAt: string;
  expiresAt: string;
  viewsCount: number;
  privacy: 'public' | 'followers' | 'close_friends';
  hasViewed?: boolean;
  viewers?: StoryViewer[];
  poll?: StoryPoll;
}

export interface LiveComment {
  id: string;
  user: User;
  text: string;
  createdAt: string;
}

export interface LiveBroadcast {
  id: string;
  userId: string;
  author: User;
  title: string;
  streamUrl?: string;
  thumbnailUrl?: string;
  viewersCount: number;
  startedAt: string;
  isLive: boolean;
  comments?: LiveComment[];
}

export interface Highlight {
  id: string;
  userId: string;
  title: string;
  coverUrl: string;
  stories: Story[];
  createdAt: string;
}

export interface Reel {
  id: string;
  userId: string;
  author: User;
  videoUrl: string;
  thumbnailUrl: string;
  caption: string;
  musicTitle: string;
  musicArtist: string;
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
  viewsCount: number;
  isLiked: boolean;
  isSaved: boolean;
  createdAt: string;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  author: User;
  content: string;
  parentId?: string;
  replies?: Comment[];
  repliesCount?: number;
  likesCount: number;
  isLiked: boolean;
  isPinned: boolean;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  recipientId?: string;
  text: string;
  mediaUrl?: string;
  mediaType?: 'image' | 'audio' | 'file';
  voiceDuration?: number;
  isRead: boolean;
  reactions?: Record<string, string>; // emoji -> count or list of userIds
  deletedForEveryone?: boolean;
  createdAt: string;
}

export interface Conversation {
  id: string;
  participants: User[];
  isGroup: boolean;
  groupName?: string;
  groupAvatar?: string;
  lastMessage?: ChatMessage;
  unreadCount: number;
  updatedAt: string;
}

export interface CallSession {
  id: string;
  caller: User;
  recipient: User;
  type: 'voice' | 'video';
  status: 'calling' | 'ongoing' | 'ended' | 'declined';
  startedAt: string;
  offer?: any;
  answer?: any;
}

export type NotificationType =
  | 'like'
  | 'comment'
  | 'mention'
  | 'follow'
  | 'follow_request'
  | 'message'
  | 'story'
  | 'system';

export interface AppNotification {
  id: string;
  recipientId: string;
  actor: User;
  type: NotificationType;
  targetId?: string;
  content: string;
  read: boolean;
  createdAt: string;
}

export interface Report {
  id: string;
  reporter: User;
  targetType: 'user' | 'post' | 'comment' | 'reel' | 'story';
  targetId: string;
  targetSummary?: string;
  reason: string;
  status: 'pending' | 'reviewed' | 'actioned' | 'dismissed';
  createdAt: string;
}

export interface AdminLog {
  id: string;
  adminId: string;
  adminUsername: string;
  action: string;
  target: string;
  details?: string;
  ip: string;
  timestamp: string;
}

export interface PlatformSettings {
  maintenanceMode: boolean;
  allowRegistrations: boolean;
  defaultUserRole: UserRole;
  requireEmailVerification: boolean;
  aiModerationEnabled: boolean;
  autoSpamFilter: boolean;
  maxUploadMb: number;
  trendingHashtags: string[];
  announcementBanner?: string;
}

export interface VerificationRequest {
  id: string;
  userId: string;
  user: User;
  documentType: string;
  status: 'pending' | 'approved' | 'rejected';
  reason?: string;
  createdAt: string;
}
