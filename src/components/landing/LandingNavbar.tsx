import { Link } from 'react-router-dom';

export default function LandingNavbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-blue-600">
          Social App
        </Link>

        <nav className="flex items-center gap-2 sm:gap-4">
          <a
            href="#features"
            className="hidden text-sm font-medium text-gray-600 hover:text-gray-900 sm:block"
          >
            Features
          </a>
          <Link
            to="/login"
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 hover:bg-gray-100"
          >
            Log in
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Sign up
          </Link>
        </nav>
      </div>
    </header>
  );
}
