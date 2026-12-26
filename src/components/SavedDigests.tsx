"use client";

import type { DigestResult } from "@/lib/awaaz-types";
import { MAX_SAVED_DIGESTS } from "@/lib/awaaz-store";

type SavedDigestsProps = {
  digests: DigestResult[];
  activeId: string | null;
  busy: boolean;
  onOpen: (entry: DigestResult) => void;
  onDelete: (id: string) => void;
};

function formatSavedAt(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Past digests kept in this browser. Opening one puts it back in the studio
 * and revoices it with Bulbul; deleting removes it from this device only.
 */
export default function SavedDigests({
  digests,
  activeId,
  busy,
  onOpen,
  onDelete,
}: SavedDigestsProps) {
  return (
    <section className="mt-8 border-t border-stone-200/80 pt-6" aria-label="Saved digests">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            Saved on this device
          </p>
          <h3 className="mt-1 text-base font-semibold tracking-tight text-stone-900">
            Replay past family digests
          </h3>
        </div>
        <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
          {digests.length} saved · {MAX_SAVED_DIGESTS} max
        </span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-stone-500">
        Every digest you make is kept in this browser only. Open one to hear it
        again in the listener&apos;s language and add a fresh voice reply.
      </p>

      {digests.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-white/60 px-4 py-5 text-center text-sm text-stone-500">
          No saved digests yet. Create your first one above — it will wait here
          for the next replay.
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {digests.map((entry) => {
            const active = entry.id === activeId;
            const recipient = entry.recipientName.trim() || "your family";
            const family = entry.familyName.trim();
            return (
              <li
                key={entry.id}
                className={`rounded-2xl border bg-white p-4 shadow-sm ${
                  active
                    ? "border-indigo-300 ring-1 ring-indigo-200"
                    : "border-stone-200"
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    lang={entry.languageCode}
                    className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-medium text-amber-900"
                  >
                    {entry.languageNativeLabel} · {entry.languageLabel}
                  </span>
                  <span className="text-[11px] text-stone-400">
                    {formatSavedAt(entry.createdAt)}
                  </span>
                </div>

                <h4 className="mt-2 text-sm font-semibold tracking-tight text-stone-900">
                  {entry.title}
                </h4>
                <p className="mt-0.5 text-xs text-stone-500">
                  For {recipient}
                  {family ? ` · from ${family}` : ""}
                </p>
                <p
                  lang={entry.scriptLanguageCode}
                  className="mt-2 line-clamp-2 text-sm leading-relaxed text-stone-700"
                >
                  {entry.scriptLocalized}
                </p>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {entry.triage ? (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        entry.triage.urgent
                          ? "bg-red-100 text-red-800"
                          : "bg-indigo-50 text-indigo-800"
                      }`}
                    >
                      {entry.triage.urgent
                        ? "Prism: urgent"
                        : `Prism: ${entry.triage.toneLabel}`}
                    </span>
                  ) : null}
                  {active ? (
                    <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-800">
                      Open in studio
                    </span>
                  ) : null}
                  {entry.replies.length > 0 ? (
                    <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                      {entry.replies.length}{" "}
                      {entry.replies.length === 1 ? "reply" : "replies"}
                    </span>
                  ) : null}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpen(entry)}
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
                  >
                    Open &amp; replay
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(entry.id)}
                    disabled={busy}
                    aria-label={`Delete saved digest: ${entry.title}`}
                    className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-600 shadow-sm transition hover:bg-stone-50 hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
