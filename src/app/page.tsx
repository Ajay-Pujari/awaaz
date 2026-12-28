import Link from "next/link";
import FamilyDigestStudio from "@/components/FamilyDigestStudio";

const PIPELINE_STEPS = [
  {
    step: "01",
    product: "Saaras v4",
    title: "Listens in their language",
    body: "Each family member records a voice note the way they speak at home. Saaras turns it into English for the digest.",
    tone: "text-emerald-700",
  },
  {
    step: "02",
    product: "Sarvam Prism",
    title: "Reads the room first",
    body: "Before a word is written, Prism weighs how urgent the notes are, the tone of the news, and how much care the listener needs.",
    tone: "text-fuchsia-700",
  },
  {
    step: "03",
    product: "Sarvam 105B",
    title: "Weaves one warm digest",
    body: "Sarvam 105B reads every note and writes one short, caring family update — plus questions to ask next.",
    tone: "text-indigo-700",
  },
  {
    step: "04",
    product: "Mayura",
    title: "Translates for the listener",
    body: "The digest is translated into the language the listener hears best — written in its own native script.",
    tone: "text-amber-700",
  },
  {
    step: "05",
    product: "Bulbul v4 Flash",
    title: "Speaks it aloud",
    body: "Bulbul reads the digest in a warm, natural voice, so grandparents can simply press play and listen.",
    tone: "text-rose-700",
  },
  {
    step: "06",
    product: "Dictate",
    title: "Tidies notes in their own language",
    body: "Prefer the family's exact words? Dictate cleans up a voice note in its original language — fillers out, punctuation in, family names spelled your way.",
    tone: "text-teal-700",
  },
  {
    step: "07",
    product: "Token Factory",
    title: "Finds any past digest by meaning",
    body: "EmbeddingGemma 2 on Token Factory turns saved digests into vectors, so \"Ask your archive\" finds the update you half-remember in plain words.",
    tone: "text-sky-700",
  },
  {
    step: "08",
    product: "Document AI",
    title: "Reads a prescription or notice",
    body: "Upload a photo or PDF of a prescription, lab report or school notice. Sarvam Document AI parses it into text and adds it as a note for 105B.",
    tone: "text-orange-700",
  },
];

const WHY_CARDS = [
  {
    tag: "The problem",
    title: "Family chats move fast",
    body: "Voice notes pile up in group chats. Elderly parents miss the news, can't follow three languages at once, and rarely type long replies.",
  },
  {
    tag: "Our answer",
    title: "One digest everyone can hear",
    body: "Send notes in any Indian language. Your family gets one short digest, translated and spoken aloud in the listener's own language.",
  },
  {
    tag: "Now in Awaaz",
    title: "Family circle, replays & voice replies",
    body: "Build your family circle once, replay any saved digest, search them by meaning, and let the listener answer back by voice — carried into the family's language and spoken aloud.",
  },
];

export default function Home() {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-[-8rem] h-80 w-80 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="absolute right-[-6rem] top-24 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
        <div className="absolute bottom-[-8rem] left-1/3 h-80 w-80 rounded-full bg-rose-200/40 blur-3xl" />
      </div>

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-6 py-6">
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
        <div className="flex items-center gap-2">
          <a
            href="/demo/awaaz-demo.mp4"
            className="inline-flex items-center gap-1.5 rounded-full bg-indigo-700 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
          >
            <svg viewBox="0 0 24 24" fill="currentColor" className="h-3 w-3" aria-hidden="true">
              <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.14-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
            </svg>
            Watch 2:52 demo
          </a>
          <Link
            href="/transcribe"
            className="hidden rounded-full border border-stone-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-stone-700 backdrop-blur transition hover:border-stone-300 hover:bg-white sm:inline-flex"
          >
            Single-note transcriber
          </Link>
          <span className="hidden rounded-full border border-stone-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-stone-600 backdrop-blur lg:inline-flex">
            Sarvam AI Hackathon · Call Family More
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col px-6 pb-16 pt-6 sm:pt-10">
        <section className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-xs font-semibold text-indigo-800">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
            Day 4 · 2:52 demo, Dictate, Document AI &amp; archive search
          </span>
          <h1 className="mt-5 text-balance text-4xl font-semibold leading-[1.08] tracking-tight text-stone-900 sm:text-5xl">
            Distance fades when family{" "}
            <span className="text-indigo-700">hears your voice.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-stone-600 sm:text-lg">
            Everyone&apos;s voice notes become one warm daily digest — translated
            and spoken aloud in the language your family hears best. Then they
            answer back by voice, in their own language.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-xs font-medium text-stone-600">
            <span className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 backdrop-blur">
              10 Indian languages + English
            </span>
            <span className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 backdrop-blur">
              8 Sarvam products in one loop
            </span>
            <span className="rounded-full border border-stone-200 bg-white/70 px-3 py-1 backdrop-blur">
              Voice replies + saved replays
            </span>
          </div>
        </section>

        <div className="mx-auto mt-10 w-full max-w-4xl">
          <FamilyDigestStudio />
        </div>

        <section className="mx-auto mt-14 w-full max-w-5xl">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-700">
              How the loop works
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold tracking-tight text-stone-900">
              Eight Sarvam products, one family moment
            </h2>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PIPELINE_STEPS.map((item) => (
              <div
                key={item.product}
                className="rounded-2xl border border-stone-200/80 bg-white/70 p-5 backdrop-blur"
              >
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                  {item.step}
                </p>
                <p
                  className={`mt-2 text-xs font-semibold uppercase tracking-[0.12em] ${item.tone}`}
                >
                  {item.product}
                </p>
                <h3 className="mt-1 text-base font-semibold tracking-tight text-stone-900">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-stone-600">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto mt-12 grid w-full max-w-4xl gap-4 sm:grid-cols-3">
          {WHY_CARDS.map((card) => (
            <div
              key={card.tag}
              className="rounded-2xl border border-stone-200/80 bg-white/60 p-5 backdrop-blur"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-indigo-700">
                {card.tag}
              </p>
              <h3 className="mt-1.5 text-base font-semibold tracking-tight text-stone-900">
                {card.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                {card.body}
              </p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-stone-200/70 bg-white/40 py-5 text-center text-xs text-stone-500">
        Built for the Sarvam AI Year-End Hackathon · Call Family More track ·{" "}
        <Link
          href="/transcribe"
          className="underline underline-offset-2 hover:text-stone-800"
        >
          Single-note transcriber
        </Link>{" "}
        ·{" "}
        <a
          href="https://github.com/Ajay-Pujari/awaaz"
          target="_blank"
          rel="noreferrer"
          className="underline underline-offset-2 hover:text-stone-800"
        >
          GitHub
        </a>
      </footer>
    </div>
  );
}
