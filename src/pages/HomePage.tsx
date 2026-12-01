import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/useAuth';
import LandingPage from './LandingPage';

export default function HomePage() {
  const { user, isLoading } = useAuth();

  // Still finding out whether the visitor is logged in
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center text-gray-500">
        Loading...
      </div>
    );
  }

  // Members go straight to the feed. Everyone else sees the landing page.
  if (user) return <Navigate to="/feed" replace />;

  return <LandingPage />;
}