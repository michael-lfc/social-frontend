const STEPS = [
  {
    title: 'Create your account',
    text: 'Sign up with your email. It is free and takes under a minute.',
  },
  {
    title: 'Share your first post',
    text: 'Write something, add a few photos and post it to the feed.',
  },
  {
    title: 'Join the conversation',
    text: 'React, comment and reply, and get notified when people respond.',
  },
];

export default function HowItWorks() {
  return (
    <section className="bg-gray-50 py-16 md:py-20">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-3xl font-bold text-gray-900">
          How it works
        </h2>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {STEPS.map((step, index) => (
            <div key={step.title} className="text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blue-600 text-lg font-bold text-white">
                {index + 1}
              </div>
              <h3 className="mt-4 font-semibold text-gray-900">{step.title}</h3>
              <p className="mt-2 text-sm text-gray-600">{step.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
