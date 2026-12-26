import type { Metadata } from "next";
import Link from "next/link";
import TranscribeStudio from "@/components/TranscribeStudio";

export const metadata: Metadata = {
  title: "Quick transcribe — Awaaz",
  description:
    "Turn one voice note into text — or translate it to English — with Sarvam Saaras v4.",
};

export default function TranscribePage() {
  return (
    <div className="relative flex flex-1 flex-col overflow-hidden">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -left-24 top-[-8rem] h-80 w-80 rounded-full bg-amber-200/50 blur-3xl" />
        <div className="absolute right-[-6rem] top-24 h-96 w-96 rounded-full bg-indigo-200/50 blur-3xl" />
      </div>

      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2.5">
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
        </Link>
        <Link
          href="/"
          className="rounded-full border border-stone-200 bg-white/70 px-3 py-1.5 text-xs font-medium text-stone-700 backdrop-blur transition hover:border-stone-300 hover:bg-white"
        >
          ← Back to family digest
        </Link>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 px-6 pb-16 pt-4 sm:pt-8">
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-stone-200 bg-white/70 px-3 py-1 text-xs font-semibold text-stone-600 backdrop-blur">
            Day 1 slice · single-note transcriber
          </span>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-900 sm:text-4xl">
            One note, straight to text
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-stone-600 sm:text-base">
            Record or upload a 30-second voice note, pick a language or let
            Saaras auto-detect it, and copy the transcript.
          </p>
        </div>
        <TranscribeStudio />
      </main>

      <footer className="border-t border-stone-200/70 bg-white/40 py-5 text-center text-xs text-stone-500">
        Built with Sarvam Saaras v4 ·{" "}
        <Link href="/" className="underline underline-offset-2 hover:text-stone-800">
          Family voice digest
        </Link>
      </footer>
    </div>
  );
}
