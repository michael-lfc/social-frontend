import { Link } from 'react-router-dom';

export default function CallToAction() {
  return (
    <>
      <section className="bg-blue-600 py-16">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <h2 className="text-3xl font-bold text-white">Ready to join?</h2>
          <p className="mt-3 text-blue-100">
            Create your free account and make your first post today.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-block rounded-lg bg-white px-6 py-3 font-semibold text-blue-600 shadow hover:bg-blue-50"
          >
            Sign up for free
          </Link>
        </div>
      </section>

      <footer className="bg-white py-6">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 text-sm text-gray-500 sm:flex-row">
          <p>© {new Date().getFullYear()} Social App</p>
          <p>
            Already a member?{' '}
            <Link to="/login" className="font-medium text-blue-600 hover:underline">
              Log in
            </Link>
          </p>
        </div>
      </footer>
    </>
  );
}
