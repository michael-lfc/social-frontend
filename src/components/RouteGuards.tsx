import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function FullPageMessage({ text }: { text: string }) {
  return (
    <div className="flex min-h-screen items-center justify-center text-gray-500">
      {text}
    </div>
  );
}

// Only logged-in users may pass. Everyone else is sent to the login page.
export function ProtectedRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <FullPageMessage text="Loading..." />;

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}

// Login and Register pages: logged-in users are sent to the home page instead.
export function GuestRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) return <FullPageMessage text="Loading..." />;

  if (user) return <Navigate to="/" replace />;

  return <Outlet />;
}
