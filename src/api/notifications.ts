import type { AppNotification, Paginated } from '../types/api';
import { api } from './client';

export async function fetchNotifications(
  cursor?: string,
): Promise<Paginated<AppNotification>> {
  const { data } = await api.get<Paginated<AppNotification>>('/notifications', {
    params: { cursor, limit: 15 },
  });
  return data;
}

export async function fetchUnreadCount(): Promise<number> {
  const { data } = await api.get<{ count: number }>(
    '/notifications/unread-count',
  );
  return data.count;
}

export async function markNotificationRead(id: string): Promise<void> {
  await api.patch(`/notifications/${id}/read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.patch('/notifications/read-all');
}
