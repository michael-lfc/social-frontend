const FEATURES = [
  {
    emoji: '📸',
    title: 'Posts with photos',
    text: 'Share what is on your mind, with up to four pictures in every post.',
  },
  {
    emoji: '😍',
    title: 'Six reactions',
    text: 'Go beyond a like with love, haha, wow, sad and angry.',
  },
  {
    emoji: '💬',
    title: 'Comments and replies',
    text: 'Start a conversation under any post and reply to what others say.',
  },
  {
    emoji: '🔔',
    title: 'Live notifications',
    text: 'Find out instantly when someone reacts to or comments on your post.',
  },
];

export default function Features() {
  return (
    <section id="features" className="bg-white py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-3xl font-bold text-gray-900">
          Everything you need to stay connected
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-gray-600">
          Simple tools that make it easy to share and to talk.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-gray-100 bg-gray-50 p-6"
            >
              <div className="text-3xl">{feature.emoji}</div>
              <h3 className="mt-4 font-semibold text-gray-900">
                {feature.title}
              </h3>
              <p className="mt-2 text-sm text-gray-600">{feature.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
