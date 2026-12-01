import { useEffect } from 'react';
import { useNotifications } from '../context/useNotifications';

// Draws nothing. It only keeps the browser tab title up to date,
// for example "(3) Social App" when you have 3 unread notifications.
export default function UnreadTitle() {
  const { unreadCount } = useNotifications();

  useEffect(() => {
    document.title = unreadCount > 0 ? `(${unreadCount}) Social App` : 'Social App';
  }, [unreadCount]);

  return null;
}
