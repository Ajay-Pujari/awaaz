import { NextResponse } from "next/server";
import type { SarvamAI } from "sarvamai";
import { NOTE_LANGUAGE_CODES } from "@/lib/languages";
import {
  MAX_UPLOAD_BYTES,
  getSarvamClient,
  jsonError,
  sarvamErrorResponse,
} from "@/lib/sarvam-server";

export const maxDuration = 30;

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
  if (file.size > MAX_UPLOAD_BYTES) {
    return jsonError(
      "That audio file is too large. Keep voice notes under 30 seconds and 15 MB.",
      413,
    );
  }

  const requestedMode = String(formData.get("mode") ?? "transcribe");
  const mode: SarvamAI.Mode =
    requestedMode === "translate" ? "translate" : "transcribe";

  const requestedLanguage = String(formData.get("languageCode") ?? "unknown");
  const languageCode: SarvamAI.SpeechToTextLanguage = NOTE_LANGUAGE_CODES.includes(
    requestedLanguage,
  )
    ? (requestedLanguage as SarvamAI.SpeechToTextLanguage)
    : "unknown";

  try {
    const audioFile = new File(
      [await file.arrayBuffer()],
      file.name || "voice-note.webm",
      { type: file.type || "application/octet-stream" },
    );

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
    return sarvamErrorResponse(error, {
      action: "transcribe that audio",
      badRequestFallback:
        "Sarvam could not process that audio. Make sure the clip is under 30 seconds and is a supported audio format.",
    });
  }
}
