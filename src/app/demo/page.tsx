import type { Metadata } from "next";
import Link from "next/link";
import DemoPlayer from "@/components/DemoPlayer";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import {
  DEMO_ARTIFACTS,
  DEMO_DURATION_LABEL,
  REPO_URL,
} from "@/lib/site";

export const metadata: Metadata = {
  title: "2:52 live demo — Awaaz",
  description:
    "Watch Awaaz turn Telugu and Kannada voice notes from the Pujari family into one warm Telugu digest, then carry Nannamma's voice reply back in Kannada — recorded on the live app.",
  alternates: { canonical: "/demo" },
  openGraph: {
    type: "website",
    siteName: "Awaaz",
    locale: "en_IN",
    url: "/demo",
    title: "Awaaz in 2:52 — Pujari family live demo",
    description:
      "Telugu and Kannada voice notes in, one warm Telugu digest out, and a voice reply carried back in Kannada. Recorded on the live app.",
    images: [
      {
        url: "/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Awaaz — Voice notes in. One warm voice digest out. A live-app demo screenshot of the Pujari family's Telugu and Kannada digest, with the eight Sarvam products Awaaz uses.",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Awaaz in 2:52 — Pujari family live demo",
    description:
      "Telugu and Kannada voice notes in, one warm Telugu digest out, and a voice reply carried back in Kannada. Recorded on the live app.",
    images: [
      {
        url: "/twitter-image.png",
        width: 1200,
        height: 630,
        alt: "Awaaz — Voice notes in. One warm voice digest out. A live-app demo screenshot of the Pujari family's Telugu and Kannada digest, with the eight Sarvam products Awaaz uses.",
      },
    ],
  },
};

const DEMO_PRODUCTS = [
  "Saaras v4",
  "Sarvam Prism",
  "Sarvam 105B",
  "Mayura",
  "Bulbul v4 Flash",
];

export default function DemoPage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader context="demo" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 pb-16 pt-10 sm:pt-12">
        <div className="max-w-3xl">
          <p className="flex items-center gap-2.5 text-xs font-medium text-stone-600">
            <span aria-hidden="true" className="h-px w-6 bg-indigo-700" />
            Live app demo · {DEMO_DURATION_LABEL} · Telugu + Kannada
          </p>
          <h1 className="mt-4 text-balance font-display text-4xl font-normal leading-[1.02] tracking-[-0.01em] text-stone-950 sm:text-5xl">
            Meet the Pujari family, in {DEMO_DURATION_LABEL}.
          </h1>
          <p className="mt-4 max-w-2xl text-pretty text-[15px] leading-7 text-stone-600">
            Recorded in one browser session on the live app. Amma and Chinni
            send voice notes in Telugu and Kannada; Nannamma hears one warm
            Telugu digest — then answers by voice, carried back to Chinni in
            Kannada.
          </p>
        </div>

        <section
          aria-label="Awaaz demo video"
          className="mt-8 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm sm:p-6"
        >
          <DemoPlayer />
        </section>

        <section className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-stone-200 bg-white p-6">
            <p className="text-xs font-medium text-stone-500">
              What actually ran in the recording
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-stone-900">
              Real calls, real voices, one take
            </h2>
            <ul className="mt-4 space-y-2.5">
              {DEMO_ARTIFACTS.map((artifact) => (
                <li
                  key={artifact}
                  className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-700"
                >
                  <span
                    aria-hidden="true"
                    className="mt-2 h-1 w-1 shrink-0 rounded-full bg-stone-400"
                  />
                  <span>{artifact}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 flex flex-wrap gap-1.5">
              {DEMO_PRODUCTS.map((product) => (
                <span
                  key={product}
                  className="rounded-md border border-stone-200 bg-stone-50 px-2 py-1 text-[11px] font-medium text-stone-700"
                >
                  {product}
                </span>
              ))}
            </div>
            <p className="mt-4 text-xs leading-relaxed text-stone-500">
              Dictate, Token Factory (EmbeddingGemma 2) and Document AI also
              ship in the studio — the demo focuses on the voice loop.
            </p>
          </div>

          <div className="flex flex-col rounded-2xl border border-stone-200 bg-white p-6">
            <p className="text-xs font-medium text-stone-500">
              Try it yourself · no microphone needed
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-stone-900">
              Open the Pujari family in the studio
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-stone-600">
              The sample loads Amma and Chinni&apos;s notes, Nannamma as the
              Telugu listener and the family circle in one tap. Press{" "}
              <span className="font-medium text-stone-900">
                Create digest &amp; voice note
              </span>{" "}
              to run the real Sarvam calls from your browser.
            </p>
            <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:flex-wrap">
              <Link
                href="/?sample=1#studio"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2"
              >
                Open the sample family
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M5 12h14M13 6l6 6-6 6" />
                </svg>
              </Link>
              <a
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
              >
                Read the code on GitHub
              </a>
            </div>
            <dl className="mt-6 grid grid-cols-3 gap-3 border-t border-stone-200 pt-5">
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone-500">
                  Products
                </dt>
                <dd className="mt-1 text-lg font-semibold tracking-tight text-stone-900">
                  8
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone-500">
                  Languages
                </dt>
                <dd className="mt-1 text-lg font-semibold tracking-tight text-stone-900">
                  10 + EN
                </dd>
              </div>
              <div>
                <dt className="text-[11px] font-medium uppercase tracking-[0.1em] text-stone-500">
                  Demo
                </dt>
                <dd className="mt-1 text-lg font-semibold tracking-tight text-stone-900">
                  {DEMO_DURATION_LABEL}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <div className="mt-8 flex flex-col gap-2 rounded-2xl border border-stone-200 bg-white px-5 py-4 text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between">
          <p>
            <span className="font-medium text-stone-900">
              Runs on eight Sarvam APIs:
            </span>{" "}
            Saaras, Prism, 105B, Mayura, Bulbul, Dictate, Token Factory and
            Document AI.
          </p>
          <Link
            href="/#pipeline"
            className="inline-flex shrink-0 items-center gap-1.5 font-medium text-indigo-700 underline-offset-4 hover:text-indigo-900 hover:underline"
          >
            See how each step works
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </Link>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
