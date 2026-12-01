import { Link } from 'react-router-dom';
import { useNotifications } from '../context/useNotifications';

export default function NotificationBell() {
  const { unreadCount } = useNotifications();

  return (
    <Link
      to="/notifications"
      aria-label={`Notifications, ${unreadCount} unread`}
      className="relative rounded-full p-2 text-xl hover:bg-gray-100"
    >
      🔔
      {unreadCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-600 px-1 text-xs font-bold text-white">
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
      )}
    </Link>
  );
}
