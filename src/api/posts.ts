import type { Paginated, Post } from '../types/api';
import { api } from './client';

// Asks the backend for one batch of posts. `cursor` is the bookmark
// from the previous batch (leave it out to get the first batch).
export async function fetchPosts(cursor?: string): Promise<Paginated<Post>> {
  const { data } = await api.get<Paginated<Post>>('/posts', {
    params: { cursor, limit: 10 },
  });
  return data;
}

export async function fetchPost(id: string): Promise<Post> {
  const { data } = await api.get<Post>(`/posts/${id}`);
  return data;
}

// Sends the text and the pictures as one "parcel" (FormData).
// The backend reads the pictures from the field named "images".
export async function createPost(
  content: string,
  images: File[],
): Promise<Post> {
  const formData = new FormData();
  formData.append('content', content);

  for (const image of images) {
    formData.append('images', image);
  }

  // No Content-Type header here: the browser sets it correctly for FormData
  const { data } = await api.post<Post>('/posts', formData);
  return data;
}

// The backend lets you edit the text only, not the pictures
export async function updatePost(id: string, content: string): Promise<Post> {
  const { data } = await api.patch<Post>(`/posts/${id}`, { content });
  return data;
}

export async function deletePost(id: string): Promise<void> {
  await api.delete(`/posts/${id}`);
}