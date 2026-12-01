import { Outlet } from 'react-router-dom';
import NotificationsProvider from '../context/NotificationsProvider';
import Navbar from './Navbar';
import UnreadTitle from './UnreadTitle';

// The frame around every logged-in page: the navbar on top, the page below it
export default function Layout() {
  return (
    <NotificationsProvider>
      <UnreadTitle />
      <div className="min-h-screen">
        <Navbar />
        <main className="mx-auto max-w-2xl p-4">
          <Outlet />
        </main>
      </div>
    </NotificationsProvider>
  );
}
