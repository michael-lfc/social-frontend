// Shapes of the data your backend returns

export type ReactionType = 'LIKE' | 'LOVE' | 'HAHA' | 'WOW' | 'SAD' | 'ANGRY';

export type NotificationType =
  | 'POST_REACTION'
  | 'POST_COMMENT'
  | 'COMMENT_REPLY';

export interface PublicUser {
  id: string;
  username: string;
  firstName: string;
  lastName: string;
  bio: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface SelfUser extends PublicUser {
  email: string;
}

export interface Tokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthResponse {
  user: SelfUser;
  tokens: Tokens;
}

export interface PostImage {
  id: string;
  url: string;
}

export interface Post {
  id: string;
  content: string;
  authorId: string;
  author: PublicUser;
  images: PostImage[];
  createdAt: string;
  updatedAt: string;
  _count: { comments: number; reactions: number };
}

export interface Comment {
  id: string;
  content: string;
  postId: string;
  authorId: string;
  parentId: string | null;
  author: PublicUser;
  createdAt: string;
  updatedAt: string;
  _count: { replies: number };
}

export interface Paginated<T> {
  data: T[];
  nextCursor: string | null;
}

export interface ReactionSummary {
  total: number;
  counts: Record<ReactionType, number>;
  myReaction: ReactionType | null;
}

export interface AppNotification {
  id: string;
  type: NotificationType;
  isRead: boolean;
  reactionType: ReactionType | null;
  postId: string;
  commentId: string | null;
  recipientId: string;
  createdAt: string;
  actor: PublicUser;
}
