import Link from "next/link";
import { DEMO_SRT_URL, REPO_URL, TRACK_LABEL } from "@/lib/site";

const footerLink =
  "rounded text-sm text-stone-600 underline-offset-4 transition hover:text-stone-950 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300";

export default function SiteFooter() {
  return (
    <footer className="border-t border-stone-200 bg-[#f1eee7]">
      <div className="mx-auto w-full max-w-6xl px-6 py-12">
        <div className="grid gap-10 md:grid-cols-[1.5fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-700 text-sm font-bold text-white"
              >
                आ
              </span>
              <span className="text-[17px] font-semibold tracking-tight text-stone-950">
                Awaaz
              </span>
            </div>
            <p className="mt-3 max-w-xs text-sm leading-relaxed text-stone-600">
              Voice notes from the family, folded into one digest and spoken
              aloud in the language each person hears best.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              Product
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <Link href="/" className={footerLink}>
                  Family digest
                </Link>
              </li>
              <li>
                <Link href="/demo" className={footerLink}>
                  2:52 demo
                </Link>
              </li>
              <li>
                <Link href="/transcribe" className={footerLink}>
                  Single-note transcriber
                </Link>
              </li>
              <li>
                <a href={DEMO_SRT_URL} className={footerLink}>
                  Demo captions (SRT)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
              Project
            </p>
            <ul className="mt-3 space-y-2">
              <li>
                <a
                  href={REPO_URL}
                  target="_blank"
                  rel="noreferrer"
                  className={footerLink}
                >
                  GitHub repository
                </a>
              </li>
              <li>
                <a
                  href={`${REPO_URL}#readme`}
                  target="_blank"
                  rel="noreferrer"
                  className={footerLink}
                >
                  README
                </a>
              </li>
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-stone-500">
              Built for the {TRACK_LABEL}.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-1.5 border-t border-stone-200 pt-6 text-xs leading-relaxed text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Voice notes, documents and audio are not stored on our servers. Your
            family circle and saved digests stay in this browser.
          </p>
          <p className="shrink-0">© 2026 Awaaz</p>
        </div>
      </div>
    </footer>
  );
}
