"use client";

import { useEffect, useRef, useState, type ChangeEvent } from "react";

type Mode = "transcribe" | "translate";

type TranscribeResult = {
  transcript: string;
  languageCode: string | null;
  languageProbability: number | null;
  requestId: string | null;
};

const MAX_SECONDS = 30;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

const LANGUAGES = [
  { code: "unknown", label: "Auto-detect language" },
  { code: "hi-IN", label: "Hindi" },
  { code: "ta-IN", label: "Tamil" },
  { code: "te-IN", label: "Telugu" },
  { code: "bn-IN", label: "Bengali" },
  { code: "mr-IN", label: "Marathi" },
  { code: "kn-IN", label: "Kannada" },
  { code: "ml-IN", label: "Malayalam" },
  { code: "gu-IN", label: "Gujarati" },
  { code: "pa-IN", label: "Punjabi" },
  { code: "od-IN", label: "Odia" },
  { code: "en-IN", label: "English (India)" },
] as const;

const LANGUAGE_NAMES: Record<string, string> = {
  "hi-IN": "Hindi",
  "ta-IN": "Tamil",
  "te-IN": "Telugu",
  "bn-IN": "Bengali",
  "mr-IN": "Marathi",
  "kn-IN": "Kannada",
  "ml-IN": "Malayalam",
  "gu-IN": "Gujarati",
  "pa-IN": "Punjabi",
  "od-IN": "Odia",
  "as-IN": "Assamese",
  "ur-IN": "Urdu",
  "en-IN": "English",
};

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, "0")}`;
}

function pickSupportedMimeType(): string | undefined {
  if (typeof MediaRecorder === "undefined") return undefined;
  const candidates = [
    "audio/webm;codecs=opus",
    "audio/webm",
    "audio/mp4",
    "audio/ogg;codecs=opus",
  ];
  return candidates.find((type) => MediaRecorder.isTypeSupported(type));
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
      className="h-7 w-7"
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
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

function WaveIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className="h-9 w-9"
      aria-hidden="true"
    >
      <path d="M4 10v4" />
      <path d="M8 7v10" />
      <path d="M12 4v16" />
      <path d="M16 8v8" />
      <path d="M20 10v4" />
    </svg>
  );
}

export default function TranscribeStudio() {
  const [language, setLanguage] = useState<string>("unknown");
  const [mode, setMode] = useState<Mode>("transcribe");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [result, setResult] = useState<TranscribeResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const audioUrlRef = useRef<string | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    };
  }, []);

  function resetOutput() {
    setResult(null);
    setError(null);
    setCopied(false);
  }

  function clearAudio() {
    if (audioUrlRef.current) {
      URL.revokeObjectURL(audioUrlRef.current);
      audioUrlRef.current = null;
    }
    setAudioFile(null);
    setAudioUrl(null);
  }

  function loadAudioFile(file: File) {
    if (audioUrlRef.current) URL.revokeObjectURL(audioUrlRef.current);
    const url = URL.createObjectURL(file);
    audioUrlRef.current = url;
    setAudioFile(file);
    setAudioUrl(url);
    resetOutput();
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  async function startRecording() {
    resetOutput();
    clearAudio();

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(
        "Recording is not supported in this browser. Please upload an audio file instead.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };

      recorder.onerror = () => {
        setError("Something interrupted the recording. Please try again.");
      };

      recorder.onstop = () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsRecording(false);
        setElapsed(0);

        const type = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];

        if (blob.size === 0) {
          setError("No audio was captured. Speak a little longer and try again.");
          return;
        }

        const extension = type.includes("mp4")
          ? "m4a"
          : type.includes("ogg")
            ? "ogg"
            : "webm";
        const file = new File([blob], `voice-note-${Date.now()}.${extension}`, {
          type,
        });
        loadAudioFile(file);
      };

      recorder.start(250);
      setIsRecording(true);
      setElapsed(0);

      const startedAt = Date.now();
      timerRef.current = setInterval(() => {
        const next = Math.floor((Date.now() - startedAt) / 1000);
        setElapsed(next);
        if (next >= MAX_SECONDS) {
          const active = recorderRef.current;
          if (active && active.state !== "inactive") active.stop();
        }
      }, 200);
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setIsRecording(false);
      setError(
        "Microphone access was blocked. Allow mic permission in your browser, or upload an audio file instead.",
      );
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    resetOutput();
    if (file.size > MAX_UPLOAD_BYTES) {
      setError("That file is larger than 15 MB. Keep voice notes under 30 seconds.");
      return;
    }
    loadAudioFile(file);
  }

  async function handleTranscribe() {
    if (!audioFile || isTranscribing || isRecording) return;

    setIsTranscribing(true);
    setResult(null);
    setError(null);
    setCopied(false);

    const formData = new FormData();
    formData.append("file", audioFile);
    formData.append("languageCode", language);
    formData.append("mode", mode);

    try {
      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as
        | (TranscribeResult & { error?: string })
        | null;

      if (!response.ok) {
        throw new Error(
          data?.error || `Transcription failed (HTTP ${response.status}). Please try again.`,
        );
      }
      if (!data) {
        throw new Error("The server returned an empty response. Please try again.");
      }

      setResult({
        transcript: data.transcript ?? "",
        languageCode: data.languageCode ?? null,
        languageProbability: data.languageProbability ?? null,
        requestId: data.requestId ?? null,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while transcribing. Please try again.",
      );
    } finally {
      setIsTranscribing(false);
    }
  }

  async function copyTranscript() {
    if (!result?.transcript) return;
    try {
      await navigator.clipboard.writeText(result.transcript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be unavailable (e.g. insecure context); ignore silently.
    }
  }

  const canTranscribe = Boolean(audioFile) && !isRecording && !isTranscribing;
  const languageLabel = result?.languageCode
    ? (LANGUAGE_NAMES[result.languageCode] ?? result.languageCode)
    : null;
  const outputLang =
    mode === "translate" ? "en" : (result?.languageCode ?? undefined);

  return (
    <section className="rounded-[2rem] border border-stone-200/80 bg-white/80 p-5 shadow-[0_30px_80px_-40px_rgba(28,25,23,0.35)] backdrop-blur sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-700">
            Try the Day 1 slice
          </p>
          <h2 className="mt-1 text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl">
            Voice note → text, in Indian languages
          </h2>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Saaras v4
        </span>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
            Spoken language
          </span>
          <select
            value={language}
            onChange={(event) => {
              setLanguage(event.target.value);
              resetOutput();
            }}
            disabled={isRecording || isTranscribing}
            className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500"
          >
            {LANGUAGES.map((option) => (
              <option key={option.code} value={option.code}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.14em] text-stone-500">
            Output
          </span>
          <div className="mt-1.5 grid grid-cols-2 gap-1 rounded-xl bg-stone-100 p-1">
            <button
              type="button"
              aria-pressed={mode === "transcribe"}
              onClick={() => {
                setMode("transcribe");
                resetOutput();
              }}
              disabled={isRecording || isTranscribing}
              className={`rounded-lg px-2 py-2 text-xs font-medium transition disabled:cursor-not-allowed sm:text-sm ${
                mode === "transcribe"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Original language
            </button>
            <button
              type="button"
              aria-pressed={mode === "translate"}
              onClick={() => {
                setMode("translate");
                resetOutput();
              }}
              disabled={isRecording || isTranscribing}
              className={`rounded-lg px-2 py-2 text-xs font-medium transition disabled:cursor-not-allowed sm:text-sm ${
                mode === "translate"
                  ? "bg-white text-stone-900 shadow-sm"
                  : "text-stone-600 hover:text-stone-900"
              }`}
            >
              Translate to English
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.05fr_1fr]">
        <div className="flex flex-col">
          <div className="rounded-2xl border border-stone-200 bg-stone-50/80 p-5">
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isTranscribing}
                aria-label={isRecording ? "Stop recording" : "Start recording"}
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isRecording
                    ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-200"
                    : "bg-indigo-700 hover:bg-indigo-800 focus-visible:ring-indigo-200"
                }`}
              >
                {isRecording ? <StopIcon /> : <MicIcon />}
              </button>

              <div className="min-w-0">
                {isRecording ? (
                  <>
                    <p className="font-medium text-stone-900">
                      Listening… speak naturally
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-stone-600">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                      </span>
                      {formatTime(elapsed)} / {formatTime(MAX_SECONDS)}
                    </p>
                  </>
                ) : audioFile ? (
                  <>
                    <p className="font-medium text-stone-900">Voice note ready</p>
                    <p className="truncate text-sm text-stone-500">{audioFile.name}</p>
                  </>
                ) : (
                  <>
                    <p className="font-medium text-stone-900">
                      Tap to record a voice note
                    </p>
                    <p className="mt-1 text-sm leading-relaxed text-stone-600">
                      Up to 30 seconds. Pick any of 10 Indian languages + English, or leave Auto-detect on.
                    </p>
                  </>
                )}
              </div>
            </div>

            {audioUrl ? (
              <audio
                key={audioUrl}
                controls
                src={audioUrl}
                className="mt-4 w-full"
              />
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 shadow-sm transition hover:border-stone-400 hover:bg-stone-50 focus-within:ring-2 focus-within:ring-indigo-200">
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
                Upload audio file
                <input
                  type="file"
                  accept="audio/*"
                  className="sr-only"
                  onChange={handleFileChange}
                  disabled={isRecording || isTranscribing}
                />
              </label>
              {isRecording ? (
                <span className="text-xs text-stone-500">
                  Stops automatically at 30s
                </span>
              ) : (
                <span className="text-xs text-stone-500">
                  WAV, MP3, M4A, WebM, OGG
                </span>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleTranscribe}
            disabled={!canTranscribe}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
          >
            {isTranscribing ? (
              <>
                <span
                  className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                  aria-hidden="true"
                />
                Saaras is listening…
              </>
            ) : (
              "Transcribe with Saaras"
            )}
          </button>

          <p className="mt-3 text-xs leading-relaxed text-stone-500">
            Your clip is sent to Sarvam AI for transcription only. This demo stores
            nothing.
          </p>
        </div>

        <div className="flex min-h-72 flex-col rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
              {mode === "translate" ? "English translation" : "Transcript"}
            </p>
            {result?.languageCode ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">
                {languageLabel}
                {result.languageProbability != null
                  ? ` · ${Math.round(result.languageProbability * 100)}%`
                  : ""}
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex-1" aria-live="polite">
            {isTranscribing ? (
              <div role="status" className="space-y-3">
                <div className="h-4 w-11/12 animate-pulse rounded bg-stone-100" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-stone-100" />
                <div className="h-4 w-2/3 animate-pulse rounded bg-stone-100" />
                <p className="pt-2 text-sm text-stone-500">
                  Saaras is listening…
                </p>
              </div>
            ) : error ? (
              <div
                role="alert"
                className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm leading-relaxed text-red-800"
              >
                {error}
              </div>
            ) : result ? (
              <>
                <p
                  lang={outputLang}
                  className="whitespace-pre-wrap text-lg leading-relaxed text-stone-900"
                >
                  {result.transcript || "No speech was detected in that audio."}
                </p>
                {result.transcript ? (
                  <button
                    type="button"
                    onClick={copyTranscript}
                    className="mt-4 rounded-lg border border-stone-200 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-700 transition hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
                  >
                    {copied ? "Copied!" : "Copy text"}
                  </button>
                ) : null}
              </>
            ) : (
              <div className="flex h-full flex-col items-center justify-center py-8 text-center text-stone-400">
                <WaveIcon />
                <p className="mt-3 text-sm">Your transcript will appear here.</p>
              </div>
            )}
          </div>

          {result?.requestId ? (
            <p className="mt-4 truncate font-mono text-[11px] text-stone-400">
              request: {result.requestId}
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
