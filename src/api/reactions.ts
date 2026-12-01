import type { ReactionSummary, ReactionType } from '../types/api';
import { api } from './client';

export async function fetchReactionSummary(
  postId: string,
): Promise<ReactionSummary> {
  const { data } = await api.get<ReactionSummary>(`/posts/${postId}/reactions`);
  return data;
}

// Adds a reaction, or swaps it if you already reacted to this post
export async function reactToPost(
  postId: string,
  type: ReactionType,
): Promise<void> {
  await api.put(`/posts/${postId}/reaction`, { type });
}

export async function removeReaction(postId: string): Promise<void> {
  await api.delete(`/posts/${postId}/reaction`);
}