import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { io } from 'socket.io-client';
import { API_URL } from '../api/client';
import { getErrorMessage } from '../api/errors';
import {
  fetchNotifications,
  fetchUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from '../api/notifications';
import { getTokens } from '../api/tokens';
import type { AppNotification } from '../types/api';
import {
  NotificationsContext,
  type NotificationsContextValue,
} from './notifications-context';

// https://your-api.vercel.app/api/v1  becomes  https://your-api.vercel.app
const SOCKET_ORIGIN = new URL(API_URL).origin;

export default function NotificationsProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [unreadCount, setUnreadCount] = useState(0);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Ask the backend how many notifications are unread
  const refreshUnreadCount = useCallback(async () => {
    try {
      setUnreadCount(await fetchUnreadCount());
    } catch {
      // Keep the old number. It will be corrected on the next update.
    }
  }, []);

  // Load the first batch when the app opens
  useEffect(() => {
    const loadFirstPage = async () => {
      try {
        const [page, count] = await Promise.all([
          fetchNotifications(),
          fetchUnreadCount(),
        ]);
        setNotifications(page.data);
        setNextCursor(page.nextCursor);
        setUnreadCount(count);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };

    loadFirstPage();
  }, []);

  // The doorbell: connect to the backend's WebSocket and listen
  useEffect(() => {
    const socket = io(`${SOCKET_ORIGIN}/notifications`, {
      // Vercel needs the WebSocket transport directly (no long-polling)
      transports: ['websocket'],
      // A function, so every (re)connection uses the newest token
      auth: (callback) => callback({ token: getTokens()?.accessToken }),
    });

    socket.on('notification', (notification: AppNotification) => {
      // Put it at the top (and remove an older copy of the same one)
      setNotifications((current) => [
        notification,
        ...current.filter((item) => item.id !== notification.id),
      ]);
      refreshUnreadCount();
    });

    // The connection can drop (the server closes long-running connections).
    // After it comes back, load what was missed in the meantime.
    socket.io.on('reconnect', async () => {
      try {
        const [page, count] = await Promise.all([
          fetchNotifications(),
          fetchUnreadCount(),
        ]);
        setNotifications(page.data);
        setNextCursor(page.nextCursor);
        setUnreadCount(count);
      } catch {
        // The next update will correct it
      }
    });

    // The server hangs up if our token has expired. Making any normal request
    // refreshes the token, and then we connect again.
    socket.on('disconnect', async (reason) => {
      if (reason !== 'io server disconnect' || !getTokens()) return;

      await refreshUnreadCount();
      if (getTokens()) socket.connect();
    });

    return () => {
      socket.disconnect();
    };
  }, [refreshUnreadCount]);

  const loadMore = useCallback(async () => {
    if (!nextCursor || loadingMore) return;

    setLoadingMore(true);
    setError(null);

    try {
      const page = await fetchNotifications(nextCursor);
      setNotifications((current) => {
        const known = new Set(current.map((item) => item.id));
        return [...current, ...page.data.filter((item) => !known.has(item.id))];
      });
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoadingMore(false);
    }
  }, [nextCursor, loadingMore]);

  const markRead = useCallback(
    async (id: string) => {
      try {
        await markNotificationRead(id);
        setNotifications((current) =>
          current.map((item) =>
            item.id === id ? { ...item, isRead: true } : item,
          ),
        );
        refreshUnreadCount();
      } catch {
        // The notification simply stays unread
      }
    },
    [refreshUnreadCount],
  );

  const markAllRead = useCallback(async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((current) =>
        current.map((item) => ({ ...item, isRead: true })),
      );
      setUnreadCount(0);
    } catch (err) {
      setError(getErrorMessage(err));
    }
  }, []);

  const value = useMemo<NotificationsContextValue>(
    () => ({
      notifications,
      unreadCount,
      loading,
      loadingMore,
      error,
      hasMore: nextCursor !== null,
      loadMore,
      markRead,
      markAllRead,
    }),
    [
      notifications,
      unreadCount,
      loading,
      loadingMore,
      error,
      nextCursor,
      loadMore,
      markRead,
      markAllRead,
    ],
  );

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}
