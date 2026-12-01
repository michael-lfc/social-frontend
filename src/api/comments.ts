import type { Comment, Paginated } from '../types/api';
import { api } from './client';

// Top-level comments of a post, oldest first, one batch at a time
export async function fetchComments(
  postId: string,
  cursor?: string,
): Promise<Paginated<Comment>> {
  const { data } = await api.get<Paginated<Comment>>(
    `/posts/${postId}/comments`,
    { params: { cursor, limit: 10 } },
  );
  return data;
}

// Replies of one comment
export async function fetchReplies(
  commentId: string,
  cursor?: string,
): Promise<Paginated<Comment>> {
  const { data } = await api.get<Paginated<Comment>>(
    `/comments/${commentId}/replies`,
    { params: { cursor, limit: 10 } },
  );
  return data;
}

// Add a comment. Pass parentId to reply to another comment.
export async function createComment(
  postId: string,
  content: string,
  parentId?: string,
): Promise<Comment> {
  const { data } = await api.post<Comment>(`/posts/${postId}/comments`, {
    content,
    parentId,
  });
  return data;
}

export async function updateComment(
  commentId: string,
  content: string,
): Promise<Comment> {
  const { data } = await api.patch<Comment>(`/comments/${commentId}`, {
    content,
  });
  return data;
}

export async function deleteComment(commentId: string): Promise<void> {
  await api.delete(`/comments/${commentId}`);
}