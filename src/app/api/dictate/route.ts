import { NextResponse } from "next/server";
import type { SarvamAI } from "sarvamai";
import { NOTE_LANGUAGE_CODES } from "@/lib/languages";
import {
  MAX_UPLOAD_BYTES,
  getSarvamClient,
  jsonError,
  sarvamErrorResponse,
} from "@/lib/sarvam-server";

export const maxDuration = 60;

/** Dictate clips are capped at 30 seconds; keep uploads comfortably below that. */
const MAX_DICTATE_BYTES = 10_000_000;
const MAX_NAMES = 24;
const MAX_NAME_CHARS = 40;

const STYLE_RULES =
  "Keep the speaker's warm, natural spoken tone and the note's own language and script. " +
  "Write family names exactly as given. Remove fillers and false starts, add natural punctuation, " +
  "and keep every fact the speaker said.";

type IncomingName = { word?: unknown };

/**
 * Loads the names the family actually uses (speaker, listener, circle members)
 * into Dictate's vocabulary so "Nannamma", "Chinni" or "Rohan" are spelled the
 * family's way instead of however speech recognition hears them.
 */
function readVocabulary(formData: FormData): SarvamAI.DictateVocabulary {
  const raw = String(formData.get("names") ?? "");
  if (!raw) return [];
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return [];
  }
  if (!Array.isArray(parsed)) return [];

  const seen = new Set<string>();
  const vocabulary: SarvamAI.DictateVocabulary = [];
  for (const item of parsed.slice(0, MAX_NAMES * 2)) {
    const word = (
      typeof item === "string"
        ? item
        : (item as IncomingName | null)?.word
    );
    if (typeof word !== "string") continue;
    const clean = word.replace(/\s+/g, " ").trim().slice(0, MAX_NAME_CHARS);
    const key = clean.toLowerCase();
    if (!clean || seen.has(key)) continue;
    seen.add(key);
    vocabulary.push({ word: clean });
    if (vocabulary.length >= MAX_NAMES) break;
  }
  return vocabulary;
}

export async function POST(request: Request) {
  const sarvam = getSarvamClient();
  if (!sarvam.ok) return sarvam.response;
  const { client } = sarvam;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Could not read the uploaded audio. Please try again.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError(
      "No audio file was received. Record or choose a clip first.",
      400,
    );
  }
  if (file.size === 0) {
    return jsonError(
      "That audio file is empty. Record or choose a clip first.",
      400,
    );
  }
  if (file.size > MAX_UPLOAD_BYTES || file.size > MAX_DICTATE_BYTES) {
    return jsonError(
      "That audio file is too large for Dictate. Keep voice notes under 30 seconds and 10 MB.",
      413,
    );
  }

  const requestedLanguage = String(formData.get("languageCode") ?? "unknown");
  const languageCode =
    requestedLanguage !== "unknown" &&
    NOTE_LANGUAGE_CODES.includes(requestedLanguage)
      ? (requestedLanguage as SarvamAI.DictateLanguageCode)
      : undefined;

  const vocabulary = readVocabulary(formData);

  try {
    const audioFile = new File(
      [await file.arrayBuffer()],
      file.name || "voice-note.webm",
      { type: file.type || "application/octet-stream" },
    );

    const result = await client.dictate.transcribe({
      file: audioFile,
      ...(languageCode ? { language_code: languageCode } : {}),
      mode: "transcribe",
      style: { preset: "clean", rules: STYLE_RULES },
      ...(vocabulary.length > 0 ? { vocabulary } : {}),
    });

    return NextResponse.json({
      text: result.text ?? "",
      transcript: result.transcript ?? "",
      languageCode: result.language_code ?? languageCode ?? null,
      model: result.model ?? null,
      degraded: result.degraded ?? null,
      corrections: Array.isArray(result.corrections)
        ? result.corrections.map((correction) => ({
            heard: correction.heard ?? "",
            wrote: correction.wrote ?? "",
            source: correction.source ?? "vocabulary",
          }))
        : [],
      usage: result.usage ?? null,
      requestId: result.request_id ?? null,
    });
  } catch (error) {
    return sarvamErrorResponse(error, {
      action: "tidy that voice note with Dictate",
      badRequestFallback:
        "Dictate could not process that clip. Keep it under 30 seconds and use WAV, MP3, M4A, WebM, OGG or FLAC.",
    });
  }
}
