import { NextResponse } from "next/server";
import { SarvamAIClient, SarvamAI } from "sarvamai";

export const maxDuration = 30;

const PLACEHOLDER_KEY = "your_sarvam_api_key_here";
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

const ALLOWED_LANGUAGES: readonly SarvamAI.SpeechToTextLanguage[] = [
  "unknown",
  "hi-IN",
  "ta-IN",
  "te-IN",
  "bn-IN",
  "mr-IN",
  "kn-IN",
  "ml-IN",
  "gu-IN",
  "pa-IN",
  "en-IN",
];

function fail(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

function statusFromError(error: unknown): number | undefined {
  if (typeof error === "object" && error !== null && "statusCode" in error) {
    const code = (error as { statusCode?: unknown }).statusCode;
    return typeof code === "number" ? code : undefined;
  }
  return undefined;
}

function upstreamMessage(error: unknown): string | null {
  if (typeof error !== "object" || error === null) return null;

  const body = (error as { body?: unknown }).body;
  if (typeof body !== "object" || body === null) return null;

  if ("error" in body) {
    const nested = (body as { error?: unknown }).error;
    if (typeof nested === "string" && nested.trim()) return nested.trim();
    if (typeof nested === "object" && nested !== null && "message" in nested) {
      const message = (nested as { message?: unknown }).message;
      if (typeof message === "string" && message.trim()) return message.trim();
    }
  }

  if ("message" in body) {
    const message = (body as { message?: unknown }).message;
    if (typeof message === "string" && message.trim()) return message.trim();
  }

  return null;
}

export async function POST(request: Request) {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey || apiKey === PLACEHOLDER_KEY) {
    return fail(
      "SARVAM_API_KEY is not configured. Paste your key from indus.sarvam.ai/key-management into .env.local, then restart the dev server.",
      500,
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return fail("Could not read the uploaded audio. Please try again.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return fail("No audio file was received. Record or choose a clip first.", 400);
  }
  if (file.size === 0) {
    return fail("That audio file is empty. Record or choose a clip first.", 400);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return fail(
      "That audio file is too large. Keep voice notes under 30 seconds and 15 MB.",
      413,
    );
  }

  const requestedMode = String(formData.get("mode") ?? "transcribe");
  const mode: SarvamAI.Mode = requestedMode === "translate" ? "translate" : "transcribe";

  const requestedLanguage = String(formData.get("languageCode") ?? "unknown");
  const languageCode: SarvamAI.SpeechToTextLanguage = (
    ALLOWED_LANGUAGES as readonly string[]
  ).includes(requestedLanguage)
    ? (requestedLanguage as SarvamAI.SpeechToTextLanguage)
    : "unknown";

  try {
    const client = new SarvamAIClient({ apiSubscriptionKey: apiKey });
    const audioFile = new File([await file.arrayBuffer()], file.name || "voice-note.webm", {
      type: file.type || "application/octet-stream",
    });

    const result = await client.speechToText.transcribe({
      file: audioFile,
      model: "saaras:v4",
      mode,
      language_code: languageCode,
    });

    return NextResponse.json({
      transcript: result.transcript ?? "",
      languageCode: result.language_code ?? null,
      languageProbability: result.language_probability ?? null,
      requestId: result.request_id ?? null,
    });
  } catch (error) {
    console.error("[transcribe] Sarvam request failed:", error);

    const upstreamStatus = statusFromError(error);
    const detail = upstreamMessage(error);

    if (upstreamStatus === 401 || upstreamStatus === 403) {
      return fail(
        "Sarvam rejected the API key (403). Check SARVAM_API_KEY in .env.local, then restart `npm run dev`.",
        403,
      );
    }
    if (upstreamStatus === 402) {
      return fail(
        "Your Sarvam account has no credits left. Check your balance in the Indus dashboard and try again.",
        402,
      );
    }
    if (upstreamStatus === 429) {
      return fail(
        "Sarvam is rate-limiting requests right now. Wait a few seconds and try again.",
        429,
      );
    }
    if (upstreamStatus === 400 || upstreamStatus === 422) {
      return fail(
        detail
          ? `Sarvam could not process that audio: ${detail}`
          : "Sarvam could not process that audio. Make sure the clip is under 30 seconds and is a supported audio format.",
        400,
      );
    }

    return fail(
      "Could not complete the transcription with Sarvam. Check your internet connection and try again.",
      502,
    );
  }
}
