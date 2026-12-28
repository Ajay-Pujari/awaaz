import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

const DESTINATIONS = [
  {
    href: "/",
    title: "Family digest",
    body: "Voice notes in, one warm voice digest out.",
  },
  {
    href: "/demo",
    title: "2:52 demo",
    body: "Watch the Pujari family run the whole loop.",
  },
  {
    href: "/transcribe",
    title: "Single-note transcriber",
    body: "One clip, straight to text with Saaras.",
  },
];

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col">
      <SiteHeader context="home" />

      <main className="mx-auto flex w-full max-w-4xl flex-1 items-center px-6 py-16">
        <div className="w-full">
          <p className="font-mono text-xs text-indigo-700">404</p>
          <h1 className="mt-3 max-w-xl text-balance font-display text-4xl font-normal leading-[1.02] tracking-[-0.01em] text-stone-950 sm:text-5xl">
            This page isn&apos;t part of the digest.
          </h1>
          <p className="mt-4 max-w-lg text-[15px] leading-7 text-stone-600">
            The link may be old or mistyped. Everything Awaaz does lives in
            three places — pick up from any of them.
          </p>

          <div className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-3">
            {DESTINATIONS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group bg-white p-5 transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-indigo-300"
              >
                <span className="flex items-center justify-between text-[15px] font-semibold tracking-tight text-stone-900">
                  {item.title}
                  <span
                    aria-hidden="true"
                    className="text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-indigo-700"
                  >
                    →
                  </span>
                </span>
                <span className="mt-1.5 block text-[13px] leading-relaxed text-stone-600">
                  {item.body}
                </span>
              </Link>
            ))}
          </div>

          <p className="mt-8">
            <Link
              href="/"
              className="inline-flex items-center rounded-lg bg-indigo-700 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f4ee]"
            >
              Back to Awaaz
            </Link>
          </p>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
