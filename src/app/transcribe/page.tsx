import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import TranscribeStudio from "@/components/TranscribeStudio";

const DESCRIPTION =
  "Turn one voice note into text — or translate it to English — with Sarvam Saaras v4.";

export const metadata: Metadata = {
  title: "Quick transcribe — Awaaz",
  description: DESCRIPTION,
  alternates: { canonical: "/transcribe" },
  openGraph: {
    type: "website",
    siteName: "Awaaz",
    locale: "en_IN",
    url: "/transcribe",
    title: "Quick transcribe — Awaaz",
    description: DESCRIPTION,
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
    title: "Quick transcribe — Awaaz",
    description: DESCRIPTION,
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

export default function TranscribePage() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader context="transcribe" />

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16 pt-10 sm:pt-12">
        <div className="max-w-2xl">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 underline-offset-4 transition hover:text-stone-900 hover:underline"
          >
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
              <path d="M19 12H5M11 6l-6 6 6 6" />
            </svg>
            Back to the family digest
          </Link>
          <p className="mt-6 flex items-center gap-2.5 text-xs font-medium text-stone-600">
            <span aria-hidden="true" className="h-px w-6 bg-indigo-700" />
            Single-note transcriber · Saaras v4
          </p>
          <h1 className="mt-3 text-balance font-display text-4xl font-normal leading-[1.02] tracking-[-0.01em] text-stone-950 sm:text-5xl">
            One note, straight to text.
          </h1>
          <p className="mt-4 text-[15px] leading-7 text-stone-600">
            Record or upload a 30-second voice note, pick a language or let
            Saaras auto-detect it, and copy the transcript — or translate it to
            English. It&apos;s the same first step the family digest uses.
          </p>
        </div>

        <div className="mt-8">
          <TranscribeStudio />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
