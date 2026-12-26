"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";
import { RECIPIENT_LANGUAGES, getLanguage } from "@/lib/languages";
import type { DigestResult, SavedReply } from "@/lib/awaaz-types";
import { base64ToBlob, formatTime } from "@/lib/audio-utils";
import { useAudioRecorder, type RecordedClip } from "@/hooks/use-audio-recorder";

const MAX_REPLY_SECONDS = 30;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

type ReplyDraft = Omit<SavedReply, "id" | "createdAt">;

type ReplyAudio = {
  replyId: string;
  url: string;
};

type VoiceReplyPanelProps = {
  digest: DigestResult;
  replies: SavedReply[];
  disabled?: boolean;
  onReplySaved: (reply: SavedReply) => void;
};

function formatWhen(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" />
      <path d="M19 11a7 7 0 0 1-14 0" />
      <path d="M12 18v3" />
      <path d="M8 21h8" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

function Spinner() {
  return (
    <span
      className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent"
      aria-hidden="true"
    />
  );
}

/**
 * The listener's half of the loop: record a reply in their own language.
 * Saaras brings it to English, Mayura carries it into the family's language
 * and Bulbul voices it so the sender can hear the answer.
 */
export default function VoiceReplyPanel({
  digest,
  replies,
  disabled = false,
  onReplySaved,
}: VoiceReplyPanelProps) {
  const listenerDisplay = digest.recipientName.trim() || "your listener";
  const [targetLanguageCode, setTargetLanguageCode] = useState(
    () => getLanguage(digest.senderLanguageCode)?.code ?? "hi-IN",
  );
  const targetLanguage = getLanguage(targetLanguageCode);

  const [clip, setClip] = useState<RecordedClip | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isVoicing, setIsVoicing] = useState(false);
  const [voicingReplyId, setVoicingReplyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [replyAudio, setReplyAudio] = useState<ReplyAudio | null>(null);

  const clipUrlRef = useRef<string | null>(null);
  const audioUrlRef = useRef<string | null>(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    // Re-set on mount: React Strict Mode runs setup → cleanup → setup in dev,
    // and the cleanup below flips this to false.
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  function clearAudio() {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setReplyAudio(null);
  }

  function discardClip() {
    if (clipUrlRef.current) {
      URL.revokeObjectURL(clipUrlRef.current);
      clipUrlRef.current = null;
    }
    setClip(null);
  }

  function handleClip(next: RecordedClip) {
    if (clipUrlRef.current) URL.revokeObjectURL(clipUrlRef.current);
    clipUrlRef.current = next.url;
    setClip(next);
    setError(null);
  }

  const recorder = useAudioRecorder({
    maxSeconds: MAX_REPLY_SECONDS,
    onClip: handleClip,
  });

  const busy = isSending || isVoicing;
  const controlsLocked = disabled || busy;

  function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setError(null);
    if (file.size === 0) {
      setError("That reply clip is empty. Pick another recording.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setError(
        "That reply clip is larger than 15 MB. Keep voice replies under 30 seconds.",
      );
      return;
    }
    if (recorder.isRecording) recorder.stopRecording();
    handleClip({ file, url: URL.createObjectURL(file) });
  }

  async function voiceReply(reply: SavedReply) {
    setIsVoicing(true);
    setVoicingReplyId(reply.id);
    setVoiceError(null);
    clearAudio();

    try {
      const response = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: reply.replyLocalized,
          languageCode: reply.scriptLanguageCode,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Bulbul could not voice the reply (HTTP ${response.status}).`,
        );
      }
      if (!data?.audioBase64) {
        throw new Error("Bulbul returned no audio for this reply. Please try again.");
      }

      const url = URL.createObjectURL(
        base64ToBlob(data.audioBase64, data.mimeType || "audio/wav"),
      );
      if (!mountedRef.current) {
        URL.revokeObjectURL(url);
        return;
      }
      audioUrlRef.current = url;
      setReplyAudio({ replyId: reply.id, url });
    } catch (err) {
      if (!mountedRef.current) return;
      setVoiceError(
        err instanceof Error
          ? err.message
          : "Bulbul could not voice the reply. Please try again.",
      );
    } finally {
      if (mountedRef.current) {
        setIsVoicing(false);
        setVoicingReplyId(null);
      }
    }
  }

  async function handleSendReply() {
    if (!clip || !targetLanguage || controlsLocked || recorder.isRecording) return;

    setIsSending(true);
    setError(null);
    setVoiceError(null);
    clearAudio();

    let savedReply: SavedReply | null = null;
    try {
      const formData = new FormData();
      formData.append("file", clip.file);
      formData.append("languageCode", digest.languageCode);
      formData.append("targetLanguageCode", targetLanguage.code);

      const response = await fetch("/api/reply", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as
        | (ReplyDraft & { error?: string })
        | null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Saaras could not carry the reply back (HTTP ${response.status}).`,
        );
      }
      if (!data || typeof data.replyLocalized !== "string" || !data.replyLocalized) {
        throw new Error("The server returned an empty reply. Please try again.");
      }

      savedReply = {
        ...data,
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
      };
      onReplySaved(savedReply);
      discardClip();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not send the voice reply. Please try again.",
      );
    } finally {
      setIsSending(false);
    }

    if (savedReply) await voiceReply(savedReply);
  }

  function handlePlayAgain(reply: SavedReply) {
    if (busy || recorder.isRecording || disabled) return;
    void voiceReply(reply);
  }

  const visibleError = error ?? recorder.error;
  const orderedReplies = [...replies].reverse();

  return (
    <div className="mt-4 rounded-2xl border border-indigo-200/80 bg-indigo-50/50 p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-indigo-800">
            Reply loop · Saaras → Mayura → Bulbul
          </p>
          <h4 className="mt-0.5 text-sm font-semibold text-stone-900">
            {listenerDisplay}, reply in {digest.languageNativeLabel}
          </h4>
        </div>
        <span className="rounded-full border border-indigo-200 bg-white px-2.5 py-1 text-[11px] font-medium text-indigo-800">
          {digest.languageNativeLabel} → {targetLanguage?.nativeLabel ?? "family language"}
        </span>
      </div>

      <p className="mt-2 text-xs leading-relaxed text-stone-600">
        Record a short answer in {digest.languageLabel}. Saaras listens, Mayura
        carries it into the family&apos;s language, and Bulbul voices it so they
        can hear it back.
      </p>

      <label className="mt-3 block">
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">
          Family hears the reply in
        </span>
        <select
          value={targetLanguageCode}
          onChange={(event) => setTargetLanguageCode(event.target.value)}
          disabled={controlsLocked || recorder.isRecording}
          className="mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500"
        >
          {RECIPIENT_LANGUAGES.map((language) => (
            <option key={language.code} value={language.code}>
              {language.nativeLabel === language.label
                ? language.label
                : `${language.nativeLabel} · ${language.label}`}
            </option>
          ))}
        </select>
      </label>

      <div className="mt-3 flex items-start gap-3">
        <button
          type="button"
          onClick={recorder.isRecording ? recorder.stopRecording : recorder.startRecording}
          disabled={controlsLocked}
          aria-label={
            recorder.isRecording
              ? "Stop recording the reply"
              : `Record a reply in ${digest.languageLabel}`
          }
          className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white shadow-md transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 ${
            recorder.isRecording
              ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-200"
              : "bg-indigo-700 hover:bg-indigo-800 focus-visible:ring-indigo-200"
          }`}
        >
          {recorder.isRecording ? <StopIcon /> : <MicIcon />}
        </button>

        <div className="min-w-0 pt-0.5">
          {recorder.isRecording ? (
            <>
              <p className="text-sm font-medium text-stone-900">
                Listening… speak the reply naturally
              </p>
              <p className="mt-0.5 flex items-center gap-2 text-xs text-stone-600">
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                </span>
                {formatTime(recorder.elapsed)} / {formatTime(MAX_REPLY_SECONDS)}
              </p>
            </>
          ) : clip ? (
            <>
              <p className="text-sm font-medium text-stone-900">
                Reply recorded. Send it when ready.
              </p>
              <p className="mt-0.5 truncate text-xs text-stone-500">{clip.file.name}</p>
            </>
          ) : (
            <>
              <p className="text-sm font-medium text-stone-900">
                Tap to record a reply
              </p>
              <p className="mt-0.5 text-xs leading-relaxed text-stone-600">
                Up to 30 seconds, in {digest.languageLabel}.
              </p>
            </>
          )}
        </div>
      </div>

      {clip ? (
        <div className="mt-3">
          <audio key={clip.url} controls src={clip.url} className="w-full" />
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSendReply}
              disabled={!clip || controlsLocked || recorder.isRecording || !targetLanguage}
              className="inline-flex items-center gap-2 rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-stone-300 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
            >
              {isSending ? (
                <>
                  <Spinner />
                  Saaras &amp; Mayura are carrying it back…
                </>
              ) : (
                "Send voice reply"
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                discardClip();
                setError(null);
                recorder.setError(null);
              }}
              disabled={controlsLocked}
              className="text-xs font-medium text-stone-500 underline-offset-2 hover:text-stone-800 hover:underline disabled:cursor-not-allowed disabled:opacity-50"
            >
              Discard reply
            </button>
          </div>
        </div>
      ) : null}

      {!clip ? (
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <label
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 shadow-sm transition hover:border-stone-400 hover:bg-stone-50 focus-within:ring-2 focus-within:ring-indigo-200 ${
              controlsLocked || recorder.isRecording ? "cursor-not-allowed opacity-50" : ""
            }`}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
              aria-hidden="true"
            >
              <path d="M12 16V4" />
              <path d="m7 9 5-5 5 5" />
              <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </svg>
            Upload reply audio
            <input
              type="file"
              accept="audio/*"
              className="sr-only"
              onChange={handleUpload}
              disabled={controlsLocked || recorder.isRecording}
            />
          </label>
          <span className="text-[11px] text-stone-500">No mic? Upload a clip instead.</span>
        </div>
      ) : null}

      {isVoicing ? (
        <p className="mt-3 flex items-center gap-2 text-xs font-medium text-indigo-800" role="status">
          <Spinner />
          Bulbul is voicing the reply in {targetLanguage?.label ?? "the family language"}…
        </p>
      ) : null}

      {visibleError ? (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-800"
        >
          {visibleError}
        </div>
      ) : null}

      {voiceError ? (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-xs leading-relaxed text-red-800"
        >
          {voiceError}
        </div>
      ) : null}

      {orderedReplies.length > 0 ? (
        <div className="mt-4 border-t border-indigo-200/70 pt-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone-500">
            Replies back to the family · {orderedReplies.length}
          </p>
          <ul className="mt-2 space-y-2.5">
            {orderedReplies.map((reply) => {
              const hasAudio = replyAudio?.replyId === reply.id;
              const voicingThis = voicingReplyId === reply.id;
              return (
                <li
                  key={reply.id}
                  className="rounded-xl border border-stone-200 bg-white p-3.5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-stone-800">
                      {listenerDisplay} →{" "}
                      <span lang={reply.targetLanguageCode}>
                        {reply.targetLanguageNativeLabel}
                      </span>{" "}
                      <span className="font-normal text-stone-500">
                        ({reply.targetLanguageLabel})
                      </span>
                    </p>
                    <span className="text-[11px] text-stone-400">
                      {formatWhen(reply.createdAt)}
                    </span>
                  </div>

                  <p
                    lang={reply.scriptLanguageCode}
                    className="mt-2 text-base leading-relaxed text-stone-800"
                  >
                    {reply.replyLocalized}
                  </p>
                  {reply.replyEnglish &&
                  reply.replyEnglish !== reply.replyLocalized ? (
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-500">
                      In English: {reply.replyEnglish}
                    </p>
                  ) : null}
                  {reply.translateWarning ? (
                    <p className="mt-2 rounded-lg border border-amber-200 bg-amber-50 p-2 text-[11px] leading-relaxed text-amber-900">
                      {reply.translateWarning}
                    </p>
                  ) : null}

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePlayAgain(reply)}
                      disabled={controlsLocked || recorder.isRecording}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-[11px] font-semibold text-stone-700 shadow-sm transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {voicingThis ? (
                        <>
                          <Spinner />
                          Bulbul is voicing…
                        </>
                      ) : (
                        <>Hear it in {reply.targetLanguageLabel}</>
                      )}
                    </button>
                    <span className="text-[11px] text-stone-500">
                      Spoken in {reply.detectedLanguageLabel} · Saaras → Mayura → Bulbul
                    </span>
                  </div>

                  {hasAudio && replyAudio ? (
                    <audio
                      key={replyAudio.url}
                      src={replyAudio.url}
                      controls
                      autoPlay
                      className="mt-2.5 w-full"
                    />
                  ) : null}
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
