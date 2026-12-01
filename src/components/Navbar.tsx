import { Link } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import Avatar from './Avatar';
import NotificationBell from './NotificationBell';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="sticky top-0 z-10 bg-white shadow-sm">
      <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-blue-600">
          Social App
        </Link>

        {user && (
          <div className="flex items-center gap-3">
            <NotificationBell />

            <Link
              to={`/users/${user.id}`}
              className="flex items-center gap-2 hover:opacity-80"
            >
              <Avatar user={user} size={32} />
              <span className="hidden text-sm font-medium sm:block">
                {user.firstName}
              </span>
            </Link>

            <button
              onClick={() => void logout()}
              className="rounded-lg border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
            >
              Log out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
