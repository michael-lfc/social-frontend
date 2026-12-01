import { Link } from 'react-router-dom';

// A made-up post that shows visitors what the app looks like
function PostPreview() {
  return (
    <div aria-hidden="true" className="relative mx-auto w-full max-w-md">
      <div className="rounded-2xl bg-white p-5 shadow-xl ring-1 ring-gray-100">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-700">
            AO
          </div>
          <div>
            <p className="font-semibold">Ada Okafor</p>
            <p className="text-xs text-gray-500">@ada_o · 2h ago</p>
          </div>
        </div>

        <p className="mt-3">
          Just landed in Lagos! The sunset here is unreal 🌅
        </p>

        <div className="mt-3 h-32 rounded-xl bg-gradient-to-br from-orange-200 via-pink-200 to-blue-200" />

        <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-sm text-gray-500">
          <span>❤️😂 12</span>
          <span>💬 4 comments</span>
        </div>
      </div>

      <div className="absolute -bottom-5 -left-3 rounded-xl bg-white px-4 py-2 text-sm shadow-lg ring-1 ring-gray-100 sm:-left-8">
        🔔 <span className="font-semibold">Tunde</span> reacted ❤️ to your post
      </div>
    </div>
  );
}

export default function Hero() {
  return (
    <section className="bg-gradient-to-b from-blue-50 to-white">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
            Share your moments with the people who matter
          </h1>

          <p className="mt-4 text-lg text-gray-600">
            Post updates and photos, react with emojis, join the conversation
            and get notified the moment someone responds.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/register"
              className="rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow hover:bg-blue-700"
            >
              Create free account
            </Link>
            <Link
              to="/login"
              className="rounded-lg border border-gray-300 bg-white px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
            >
              Log in
            </Link>
          </div>

          <p className="mt-3 text-sm text-gray-500">
            Free to join. It takes less than a minute.
          </p>
        </div>

        <PostPreview />
      </div>
    </section>
  );
}
