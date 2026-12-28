import Link from "next/link";
import { REPO_URL } from "@/lib/site";

type SiteHeaderProps = {
  /** Which page is rendering the header, so the active link and CTA make sense. */
  context?: "home" | "demo" | "transcribe";
};

const textLink =
  "rounded-md px-3 py-1.5 text-sm text-stone-600 transition hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300";

const primaryLink =
  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg bg-indigo-700 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f4ee]";

function ArrowIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

export default function SiteHeader({ context = "home" }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#f6f4ee]/90 backdrop-blur">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-6">
        <Link
          href="/"
          aria-label="Awaaz — home"
          className="flex shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-[10px] bg-indigo-700 text-[15px] font-bold text-white"
          >
            आ
          </span>
          <span className="leading-tight">
            <span className="block text-[17px] font-semibold tracking-tight text-stone-950">
              Awaaz
            </span>
            <span className="hidden text-[10px] font-medium uppercase tracking-[0.16em] text-stone-500 sm:block">
              Family voice digest
            </span>
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-0.5 sm:gap-1">
          {context !== "demo" ? (
            <Link href="/demo" className={textLink}>
              <span className="sm:hidden">Demo</span>
              <span className="hidden sm:inline">2:52 demo</span>
            </Link>
          ) : null}

          {context !== "transcribe" ? (
            <Link
              href="/transcribe"
              className={`${textLink} hidden sm:inline-flex`}
            >
              Transcriber
            </Link>
          ) : null}

          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            className={`${textLink} hidden md:inline-flex`}
          >
            GitHub
          </a>

          {context === "home" ? (
            <a href="#studio" className={`${primaryLink} ml-1.5`}>
              Try Awaaz
            </a>
          ) : (
            <Link href="/" className={`${primaryLink} ml-1.5`}>
              Open Awaaz
              <ArrowIcon />
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
