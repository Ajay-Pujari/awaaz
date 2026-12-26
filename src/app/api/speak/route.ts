import { NextResponse } from "next/server";
import type { SarvamAI } from "sarvamai";
import { getLanguage } from "@/lib/languages";
import {
  getSarvamClient,
  jsonError,
  sarvamErrorResponse,
} from "@/lib/sarvam-server";

export const maxDuration = 60;

/** Bulbul accepts up to 2,500 characters; keep a small safety margin. */
const MAX_SPEAK_CHARS = 2400;

export async function POST(request: Request) {
  const sarvam = getSarvamClient();
  if (!sarvam.ok) return sarvam.response;
  const { client } = sarvam;

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await request.json();
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
      return jsonError("Could not read the voice request. Please try again.", 400);
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return jsonError("Could not read the voice request. Please try again.", 400);
  }

  const rawText = typeof body.text === "string" ? body.text : "";
  const text = rawText.replace(/\s+/g, " ").trim();
  if (!text) {
    return jsonError("There is no text to voice yet.", 400);
  }
  if (text.length > MAX_SPEAK_CHARS) {
    return jsonError(
      "That digest is too long to voice in one go. Keep it under 2,400 characters.",
      400,
    );
  }

  const requestedLanguage =
    typeof body.languageCode === "string" ? body.languageCode : "";
  const language = getLanguage(requestedLanguage);
  if (!language) {
    return jsonError(
      "Bulbul can't voice that language. Pick one of the 10 Indian languages or English.",
      400,
    );
  }

  try {
    const result = await client.textToSpeech.convert({
      text,
      language_code: language.code as SarvamAI.TextToSpeechLanguage,
      model: "bulbul:v4-flash",
      speaker: language.speaker as SarvamAI.TextToSpeechSpeaker,
      speech_sample_rate: 22050,
      temperature: 0.5,
      enable_preprocessing: true,
    });

    const audioBase64 = result.audios?.[0];
    if (!audioBase64) {
      return jsonError("Bulbul did not return any audio. Please try again.", 502);
    }

    return NextResponse.json({
      audioBase64,
      mimeType: "audio/wav",
      languageCode: language.code,
      speaker: language.speaker,
      requestId: result.request_id ?? null,
    });
  } catch (error) {
    return sarvamErrorResponse(error, {
      action: "voice the digest",
      badRequestFallback:
        "Bulbul could not voice that digest. Check the listener language and try again.",
    });
  }
}
