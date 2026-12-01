import { useNavigate } from 'react-router-dom';
import Avatar from '../components/Avatar';
import { useNotifications } from '../context/useNotifications';
import type { AppNotification } from '../types/api';
import { describeNotification } from '../utils/notifications';
import { timeAgo } from '../utils/time';

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    loadingMore,
    error,
    hasMore,
    loadMore,
    markRead,
    markAllRead,
  } = useNotifications();

  const navigate = useNavigate();

  function handleOpen(notification: AppNotification) {
    if (!notification.isRead) {
      void markRead(notification.id);
    }
    navigate(`/posts/${notification.postId}`);
  }

  if (loading) {
    return <p className="text-center text-gray-500">Loading notifications...</p>;
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Notifications</h1>

        <button
          onClick={() => void markAllRead()}
          disabled={unreadCount === 0}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm hover:bg-gray-50 disabled:opacity-50"
        >
          Mark all as read
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>
      )}

      {notifications.length === 0 && !error && (
        <p className="rounded-xl bg-white p-6 text-center text-gray-500 shadow">
          Nothing here yet. When someone reacts to or comments on your posts,
          you will see it here.
        </p>
      )}

      {notifications.length > 0 && (
        <ul className="divide-y divide-gray-100 overflow-hidden rounded-xl bg-white shadow">
          {notifications.map((notification) => (
            <li key={notification.id}>
              <button
                onClick={() => handleOpen(notification)}
                className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-gray-50 ${
                  notification.isRead ? '' : 'bg-blue-50'
                }`}
              >
                <Avatar user={notification.actor} />

                <div className="min-w-0 flex-1">
                  <p className="text-sm">
                    <span className="font-semibold">
                      {notification.actor.firstName} {notification.actor.lastName}
                    </span>{' '}
                    {describeNotification(notification)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {timeAgo(notification.createdAt)}
                  </p>
                </div>

                {!notification.isRead && (
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-blue-600" />
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <div className="text-center">
          <button
            onClick={() => void loadMore()}
            disabled={loadingMore}
            className="rounded-lg border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50 disabled:opacity-60"
          >
            {loadingMore ? 'Loading...' : 'Load more'}
          </button>
        </div>
      )}
    </div>
  );
}