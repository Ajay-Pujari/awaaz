"use client";

import Link from "next/link";

export default function ErrorPage({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  const reference =
    error instanceof Error && "digest" in error && typeof error.digest === "string"
      ? error.digest
      : null;

  return (
    <main className="flex flex-1 items-center px-6 py-20">
      <div role="alert" className="mx-auto w-full max-w-lg">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 items-center justify-center rounded-[10px] bg-indigo-700 text-base font-bold text-white"
        >
          आ
        </span>
        <p className="mt-6 font-mono text-xs text-indigo-700">
          Something went wrong
        </p>
        <h1 className="mt-3 text-balance font-display text-4xl font-normal leading-[1.02] tracking-[-0.01em] text-stone-950">
          Awaaz hit an unexpected snag.
        </h1>
        <p className="mt-4 text-[15px] leading-7 text-stone-600">
          Nothing you recorded was sent anywhere. Try again — or head back to
          the studio and press the button once more. If it keeps happening,
          reload the page.
        </p>
        {reference ? (
          <p className="mt-2 font-mono text-[11px] text-stone-400">
            Reference: {reference}
          </p>
        ) : null}
        <div className="mt-7 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="inline-flex items-center justify-center rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f4ee]"
          >
            Try again
          </button>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
          >
            Back to Awaaz
          </Link>
        </div>
      </div>
    </main>
  );
}
