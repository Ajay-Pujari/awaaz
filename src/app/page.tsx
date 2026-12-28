import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import FamilyDigestStudio from "@/components/FamilyDigestStudio";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import {
  DEMO_DURATION_LABEL,
  DEMO_POSTER_URL,
  PIPELINE_STEPS,
  REPO_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

function PlayIcon({ className = "h-3.5 w-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M8 5.14v13.72a1 1 0 0 0 1.52.85l11.14-6.86a1 1 0 0 0 0-1.7L9.52 4.29A1 1 0 0 0 8 5.14Z" />
    </svg>
  );
}

function ArrowIcon({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

const HERO_FACTS = [
  { value: "10 + English", label: "Indian languages heard, translated and spoken" },
  { value: "8 APIs", label: "Sarvam products working in one family loop" },
  { value: "0 sign-ups", label: "Family circle and saved digests stay in this browser" },
];

export default function Home() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader context="home" />

      <main className="flex-1">
        {/* HERO */}
        <section className="mx-auto w-full max-w-6xl px-6 pb-12 pt-10 sm:pt-14 lg:pb-16">
          <div className="grid items-center gap-12 lg:grid-cols-[1.02fr_0.98fr]">
            <div>
              <p className="flex items-center gap-2.5 text-xs font-medium text-stone-600">
                <span aria-hidden="true" className="h-px w-6 bg-indigo-700" />
                Family voice digest · 10 Indian languages + English
              </p>
              <h1 className="mt-5 max-w-xl text-balance font-display text-[3.15rem] font-normal leading-[0.98] tracking-[-0.012em] text-stone-950 sm:text-6xl lg:text-[4.15rem]">
                Voice notes in. One warm voice{" "}
                <em className="italic text-indigo-700">digest</em> out.
              </h1>
              <p className="mt-6 max-w-lg text-pretty text-[15px] leading-7 text-stone-600 sm:text-base">
                Everyone records a note the way they speak at home. Awaaz folds
                them into one short family update, translated and read aloud in
                the listener&apos;s own language — so nobody has to type long
                replies or scroll back through fifty messages.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#studio"
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-700 px-5 py-3 text-sm font-medium text-white transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f4ee]"
                >
                  Start a digest
                  <ArrowIcon className="h-4 w-4" />
                </a>
                <Link
                  href="/demo"
                  className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-5 py-3 text-sm font-medium text-stone-800 transition hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f4ee]"
                >
                  <PlayIcon className="h-3.5 w-3.5 text-indigo-700" />
                  Watch the {DEMO_DURATION_LABEL} demo
                </Link>
              </div>
              <dl className="mt-9 grid max-w-lg grid-cols-1 gap-x-6 gap-y-4 border-t border-stone-200 pt-6 min-[440px]:grid-cols-3">
                {HERO_FACTS.map((fact) => (
                  <div key={fact.label}>
                    <dt className="text-sm font-semibold tracking-tight text-stone-900">
                      {fact.value}
                    </dt>
                    <dd className="mt-1 text-xs leading-relaxed text-stone-500">
                      {fact.label}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <Link
              href="/demo"
              aria-label={`Watch the ${DEMO_DURATION_LABEL} Awaaz demo`}
              className="group mx-auto block w-full max-w-xl rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-4 focus-visible:ring-offset-[#f6f4ee]"
            >
              <div className="rounded-2xl border border-stone-200 bg-white p-2 shadow-[0_28px_60px_-34px_rgba(28,25,23,0.45)] transition duration-300 group-hover:-translate-y-0.5 group-hover:shadow-[0_34px_70px_-34px_rgba(28,25,23,0.5)]">
                <div className="flex items-center gap-1.5 px-2 pb-2 pt-1">
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                  <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full bg-stone-200" />
                  <span className="ml-2 flex-1 truncate rounded-md bg-stone-100 px-2.5 py-1 text-[10px] text-stone-500">
                    awaaz-chi-dun.vercel.app
                  </span>
                </div>
                <div className="relative overflow-hidden rounded-xl border border-stone-200 bg-stone-900">
                  <Image
                    src={DEMO_POSTER_URL}
                    alt="Awaaz studio in the browser: the Pujari family's Telugu voice digest, ready to play"
                    width={1920}
                    height={1080}
                    priority
                    sizes="(min-width: 1024px) 520px, 100vw"
                    className="h-auto w-full transition duration-500 group-hover:scale-[1.015]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-stone-950/70 via-transparent to-transparent"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-indigo-800 shadow-lg transition duration-300 group-hover:scale-105"
                  >
                    <PlayIcon className="ml-0.5 h-5 w-5" />
                  </span>
                  <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-3 text-white">
                    <p className="text-xs font-medium">
                      Live demo · {DEMO_DURATION_LABEL} · Telugu + Kannada
                    </p>
                    <span className="shrink-0 rounded-md bg-white/15 px-2 py-0.5 text-[10px] font-medium backdrop-blur">
                      7 chapters
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </section>

        {/* STUDIO */}
        <section
          id="studio"
          className="mx-auto w-full max-w-6xl scroll-mt-20 px-6"
        >
          <FamilyDigestStudio />
        </section>

        <div className="mx-auto mt-5 w-full max-w-6xl px-6">
          <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-white px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-2xl text-sm leading-relaxed text-stone-600">
              <span className="font-medium text-stone-900">
                Prefer to watch first?
              </span>{" "}
              The {DEMO_DURATION_LABEL} demo follows Amma, Chinni and Nannamma
              through the whole loop, with Telugu and Kannada captions.
            </p>
            <Link
              href="/demo"
              className="inline-flex shrink-0 items-center gap-1.5 text-sm font-medium text-indigo-700 underline-offset-4 hover:text-indigo-900 hover:underline"
            >
              Open the demo
              <ArrowIcon className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* PIPELINE */}
        <section
          id="pipeline"
          className="mt-16 scroll-mt-20 border-y border-stone-200 bg-white"
        >
          <div className="mx-auto w-full max-w-6xl px-6 py-16 sm:py-20">
            <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-end">
              <div>
                <p className="flex items-center gap-2.5 text-xs font-medium text-stone-600">
                  <span aria-hidden="true" className="h-px w-6 bg-indigo-700" />
                  Under the hood
                </p>
                <h2 className="mt-3 max-w-xl text-balance font-display text-4xl font-normal leading-[1.02] tracking-[-0.01em] text-stone-950 sm:text-5xl">
                  Eight Sarvam APIs. One family loop.
                </h2>
              </div>
              <p className="max-w-md text-sm leading-relaxed text-stone-600 lg:justify-self-end lg:pb-1">
                Each stage is a real Sarvam call made from server-only route
                handlers with the official{" "}
                <code className="rounded bg-stone-100 px-1 py-0.5 font-mono text-[12px] text-stone-800">
                  sarvamai
                </code>{" "}
                SDK. The API key never reaches the browser.
              </p>
            </div>

            <ol className="mt-12 grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {PIPELINE_STEPS.map((item) => (
                <li key={item.product} className="border-t border-stone-200 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] text-stone-400">
                      {item.step}
                    </span>
                    <span
                      aria-hidden="true"
                      className={`h-1.5 w-1.5 rounded-full ${item.dot}`}
                    />
                  </div>
                  <p
                    className={`mt-3 text-[11px] font-semibold uppercase tracking-[0.13em] ${item.tone}`}
                  >
                    {item.product}
                  </p>
                  <h3 className="mt-1 text-[15px] font-semibold tracking-tight text-stone-900">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-stone-600">
                    {item.body}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* NOTES */}
        <section className="mx-auto w-full max-w-6xl px-6 py-16">
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <p className="font-mono text-xs text-indigo-700">01 — Privacy</p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-stone-900">
                The API key stays on the server.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Every Sarvam request runs in a Next.js route handler with the
                official SDK. Error responses never echo the key, and the browser
                only ever talks to Awaaz&apos;s own routes.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-indigo-700">02 — Storage</p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-stone-900">
                Saved in this browser, not on a server.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Your family circle and last 12 digests live in this
                browser&apos;s local storage. Notes, documents and generated
                audio are never written to disk by the app.
              </p>
            </div>
            <div>
              <p className="font-mono text-xs text-indigo-700">03 — Source</p>
              <h3 className="mt-2 text-lg font-semibold tracking-tight text-stone-900">
                Open source, end to end.
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-600">
                Routes, prompts, UI and the test notes behind each Sarvam call
                are in the repository, with setup steps in the README.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
                >
                  GitHub
                </a>
                <a
                  href={`${REPO_URL}#readme`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
                >
                  README
                </a>
                <Link
                  href="/transcribe"
                  className="inline-flex items-center rounded-lg border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
                >
                  Single-note transcriber
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
