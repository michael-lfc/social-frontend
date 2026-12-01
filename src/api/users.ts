import type { Paginated, Post, PublicUser, SelfUser } from '../types/api';
import { api } from './client';

export async function fetchProfile(id: string): Promise<PublicUser> {
  const { data } = await api.get<PublicUser>(`/users/${id}`);
  return data;
}

// One person's posts, newest first, one batch at a time
export async function fetchUserPosts(
  userId: string,
  cursor?: string,
): Promise<Paginated<Post>> {
  const { data } = await api.get<Paginated<Post>>(`/posts/user/${userId}`, {
    params: { cursor, limit: 10 },
  });
  return data;
}

export interface UpdateProfileInput {
  firstName?: string;
  lastName?: string;
  bio?: string;
}

export async function updateProfile(
  input: UpdateProfileInput,
): Promise<SelfUser> {
  const { data } = await api.patch<SelfUser>('/users/me', input);
  return data;
}

// Works for the first upload and for changing an existing picture
export async function uploadAvatar(file: File): Promise<SelfUser> {
  const formData = new FormData();
  formData.append('avatar', file);

  const { data } = await api.put<SelfUser>('/users/me/avatar', formData);
  return data;
}

export async function removeAvatar(): Promise<SelfUser> {
  const { data } = await api.delete<SelfUser>('/users/me/avatar');
  return data;
}