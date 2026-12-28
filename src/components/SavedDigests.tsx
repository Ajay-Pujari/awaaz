"use client";

import { useState, type FormEvent } from "react";
import type { DigestResult } from "@/lib/awaaz-types";
import { MAX_SAVED_DIGESTS } from "@/lib/awaaz-store";

type SavedDigestsProps = {
  digests: DigestResult[];
  activeId: string | null;
  busy: boolean;
  onOpen: (entry: DigestResult) => void;
  onDelete: (id: string) => void;
};

type SearchHit = {
  id: string;
  score: number;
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

/** Flattens a saved digest into the text Token Factory embeds for archive search. */
function digestToDocument(entry: DigestResult) {
  const text = [
    `Listener: ${entry.recipientName || "family"}${
      entry.familyName ? ` · Family: ${entry.familyName}` : ""
    }`,
    `Language: ${entry.languageLabel}`,
    `Prism: ${
      entry.triage
        ? entry.triage.urgent
          ? "urgent"
          : entry.triage.toneLabel
        : "not run"
    }`,
    `Digest: ${entry.digest}`,
    entry.highlights.length > 0
      ? `Highlights: ${entry.highlights.join("; ")}`
      : "",
    entry.questions.length > 0
      ? `Questions: ${entry.questions.join("; ")}`
      : "",
    entry.replies.length > 0
      ? `Replies: ${entry.replies
          .map((reply) => reply.replyEnglish || reply.replyLocalized)
          .join(" | ")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
  return { id: entry.id, title: entry.title, text };
}

/**
 * Past digests kept in this browser. Opening one puts it back in the studio
 * and revoices it with Bulbul; deleting removes it from this device only.
 * "Ask your archive" searches them by meaning with EmbeddingGemma 2 on
 * Sarvam Token Factory (embeddings are computed on the server).
 */
export default function SavedDigests({
  digests,
  activeId,
  busy,
  onOpen,
  onDelete,
}: SavedDigestsProps) {
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchedQuery, setSearchedQuery] = useState("");
  const [hits, setHits] = useState<SearchHit[]>([]);

  async function handleSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || searching || busy) return;

    setSearching(true);
    setSearchError(null);
    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          query: trimmed,
          documents: digests.map(digestToDocument),
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        results?: Array<{ id?: unknown; score?: unknown }>;
        error?: string;
      } | null;
      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Archive search failed (HTTP ${response.status}).`,
        );
      }
      const nextHits: SearchHit[] = (data?.results ?? [])
        .filter(
          (item): item is { id: string; score: number } =>
            typeof item.id === "string" && typeof item.score === "number",
        )
        .map((item) => ({ id: item.id, score: item.score }));
      setHits(nextHits);
      setSearchedQuery(trimmed);
    } catch (err) {
      setHits([]);
      setSearchedQuery("");
      setSearchError(
        err instanceof Error
          ? err.message
          : "Could not search your archive. Please try again.",
      );
    } finally {
      setSearching(false);
    }
  }

  const visibleHits = hits
    .map((hit) => {
      const entry = digests.find((item) => item.id === hit.id);
      return entry ? { hit, entry } : null;
    })
    .filter(
      (item): item is { hit: SearchHit; entry: DigestResult } => item !== null,
    );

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

      {digests.length > 0 ? (
        <div className="mt-4 rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-sky-800">
              Ask your archive
            </p>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-semibold text-sky-800 ring-1 ring-sky-200">
              Token Factory · EmbeddingGemma 2
            </span>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-stone-600">
            Search by meaning, not just keywords — ask in your own words which
            digest mentioned exams, medicines or a visit.
          </p>
          <form
            onSubmit={handleSearch}
            className="mt-2.5 flex flex-col gap-2 sm:flex-row"
          >
            <label htmlFor="archive-search" className="sr-only">
              Search your saved digests
            </label>
            <input
              id="archive-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={300}
              placeholder="e.g. When did someone mention exams?"
              disabled={searching}
              className="min-w-0 flex-1 rounded-xl border border-sky-200 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-sky-500 focus:ring-2 focus:ring-sky-200 disabled:cursor-not-allowed disabled:bg-stone-50"
            />
            <button
              type="submit"
              disabled={searching || busy || !query.trim()}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-sky-700 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-sky-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-300 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
            >
              {searching ? "Embedding & searching…" : "Search archive"}
            </button>
          </form>

          {searchError ? (
            <p
              role="alert"
              className="mt-2.5 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs leading-relaxed text-red-800"
            >
              {searchError}
            </p>
          ) : null}

          {searchedQuery && visibleHits.length > 0 ? (
            <div className="mt-3">
              <p className="text-xs font-medium text-stone-600">
                Closest digests to “{searchedQuery}”
              </p>
              <ol className="mt-2 space-y-2">
                {visibleHits.map(({ hit, entry }, index) => (
                  <li
                    key={entry.id}
                    className="flex items-start gap-3 rounded-xl border border-sky-100 bg-white p-3 shadow-sm"
                  >
                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sky-100 text-[11px] font-bold text-sky-800">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold tracking-tight text-stone-900">
                          {entry.title}
                        </p>
                        <span className="rounded-full bg-sky-50 px-2 py-0.5 text-[10px] font-semibold text-sky-800 ring-1 ring-sky-200">
                          {Math.max(0, Math.round(hit.score * 100))}% match
                        </span>
                      </div>
                      <p
                        lang={entry.scriptLanguageCode}
                        className="mt-1 line-clamp-2 text-xs leading-relaxed text-stone-600"
                      >
                        {entry.scriptLocalized}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpen(entry)}
                      disabled={busy}
                      className="shrink-0 rounded-lg bg-indigo-700 px-3 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
                    >
                      Open &amp; replay
                    </button>
                  </li>
                ))}
              </ol>
            </div>
          ) : searchedQuery && !searching ? (
            <p className="mt-2.5 rounded-xl border border-dashed border-sky-200 bg-white/70 px-3 py-3 text-center text-xs text-stone-500">
              No saved digest came close to “{searchedQuery}”. Try naming the
              person, language or update you remember.
            </p>
          ) : null}
        </div>
      ) : null}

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
