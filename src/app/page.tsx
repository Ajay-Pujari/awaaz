import TranscribeStudio from "@/components/TranscribeStudio";

const NEXT_STEPS = [
  {
    tag: "Today",
    title: "Saaras v4",
    body: "A voice note becomes text in the language spoken — or a clean English translation.",
  },
  {
    tag: "Next",
    title: "105B + Bulbul",
    body: "Family notes become one warm digest, spoken aloud in the listener’s own language.",
  },
  {
    tag: "Then",
    title: "Family circle",
    body: "Invite codes, daily audio, and voice replies that travel both ways across generations.",
  },
];

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10"
      >
        <div className="absolute -left-24 top-[-8rem] h-80 w-80 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="absolute right-[-6rem] top-24 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="absolute bottom-[-8rem] left-1/3 h-80 w-80 rounded-full bg-rose-200/40 blur-3xl" />
      </div>

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-700 text-base font-bold text-white shadow-sm">
            आ
          </div>
          <div className="leading-tight">
            <p className="text-base font-semibold tracking-tight text-stone-900">
              Awaaz
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-stone-500">
              Family voice bridge
            </p>
          </div>
        </div>
        <span className="hidden rounded-full border border-stone-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-stone-600 backdrop-blur sm:inline-flex">
          Sarvam AI Hackathon · Call Family More
        </span>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 pb-16 pt-6 sm:pt-10">
        <section className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-800">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
            Day 1 · Speech-to-text slice
          </span>
          <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-stone-900 sm:text-5xl">
            Distance fades when family{" "}
            <span className="text-indigo-700">hears your voice.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-stone-600 sm:text-lg">
            Awaaz turns everyday voice notes into a spoken digest every generation
            can understand — in their own language. Today’s working slice: record
            a note and watch Sarvam’s Saaras v4 turn it into text.
          </p>
        </section>

        <div className="mx-auto mt-10 w-full max-w-4xl">
          <TranscribeStudio />
        </div>

        <section className="mx-auto mt-12 grid w-full max-w-4xl gap-4 sm:grid-cols-3">
          {NEXT_STEPS.map((step) => (
            <div
              key={step.tag}
              className="rounded-2xl border border-stone-200/80 bg-white/60 p-5 backdrop-blur"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-700">
                {step.tag}
              </p>
              <h3 className="mt-1.5 text-base font-semibold tracking-tight text-stone-900">
                {step.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                {step.body}
              </p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-stone-200/70 bg-white/40 py-5 text-center text-xs text-stone-500">
        Built for the Sarvam AI New Year Hackathon · Call Family More track
      </footer>
    </div>
  );
}
