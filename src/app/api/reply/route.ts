import { NextResponse } from "next/server";
import type { SarvamAI } from "sarvamai";
import {
  NOTE_LANGUAGE_CODES,
  getLanguage,
  getLanguageLabel,
} from "@/lib/languages";
import {
  MAX_UPLOAD_BYTES,
  getSarvamClient,
  jsonError,
  sarvamErrorResponse,
} from "@/lib/sarvam-server";

export const maxDuration = 60;

/** Bulbul voices up to 2,500 characters; keep a small safety margin. */
const MAX_REPLY_CHARS = 2400;

/**
 * The voice reply loop: the listener answers a digest in their own language.
 * Saaras turns the reply into English, Mayura carries it into the family's
 * language, and the browser voices it with Bulbul so the sender can hear it.
 */
export async function POST(request: Request) {
  const sarvam = getSarvamClient();
  if (!sarvam.ok) return sarvam.response;
  const { client } = sarvam;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Could not read the voice reply. Please try again.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError(
      "No reply audio was received. Record or choose a clip first.",
      400,
    );
  }
  if (file.size === 0) {
    return jsonError("That reply clip is empty. Record it again.", 400);
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return jsonError(
      "That reply clip is too large. Keep voice replies under 30 seconds and 15 MB.",
      413,
    );
  }

  const requestedReplyLanguage = String(
    formData.get("languageCode") ?? "unknown",
  );
  const replyLanguage: SarvamAI.SpeechToTextLanguage =
    NOTE_LANGUAGE_CODES.includes(requestedReplyLanguage)
      ? (requestedReplyLanguage as SarvamAI.SpeechToTextLanguage)
      : "unknown";

  const requestedTarget = String(formData.get("targetLanguageCode") ?? "");
  const targetLanguage = getLanguage(requestedTarget);
  if (!targetLanguage) {
    return jsonError(
      "Pick a supported family language for the reply (one of the 10 Indian languages or English).",
      400,
    );
  }

  // 1. Saaras v4 listens to the listener's reply and brings it to English.
  let replyEnglish: string;
  let detectedLanguageCode: string | null = null;
  let transcribeRequestId: string | null = null;
  try {
    const audioFile = new File(
      [await file.arrayBuffer()],
      file.name || "voice-reply.webm",
      { type: file.type || "application/octet-stream" },
    );
    const result = await client.speechToText.transcribe({
      file: audioFile,
      model: "saaras:v4",
      mode: "translate",
      language_code: replyLanguage,
    });
    replyEnglish = (result.transcript ?? "").replace(/\s+/g, " ").trim();
    detectedLanguageCode = result.language_code ?? null;
    transcribeRequestId = result.request_id ?? null;
  } catch (error) {
    return sarvamErrorResponse(error, {
      action: "transcribe the voice reply",
      badRequestFallback:
        "Saaras could not process that reply. Make sure the clip is under 30 seconds and is a supported audio format.",
    });
  }

  if (!replyEnglish) {
    return jsonError(
      "Saaras didn't catch any words in that reply. Try speaking a little longer and send it again.",
      422,
    );
  }

  replyEnglish = replyEnglish.slice(0, MAX_REPLY_CHARS);

  // 2. Mayura carries the reply into the language the family hears best.
  let replyLocalized = replyEnglish;
  let scriptLanguageCode = "en-IN";
  let translated = false;
  let translateWarning: string | null = null;
  let translateRequestId: string | null = null;

  if (targetLanguage.code !== "en-IN") {
    try {
      const translation = await client.text.translate({
        input: replyEnglish,
        source_language_code: "en-IN",
        target_language_code:
          targetLanguage.code as SarvamAI.TranslateTargetLanguage,
        model: "mayura:v1",
        mode: "formal",
        speaker_gender: "Female",
      });
      const translatedText = translation.translated_text?.trim();
      if (!translatedText) throw new Error("Mayura returned empty text");
      translated = true;
      replyLocalized = translatedText.slice(0, MAX_REPLY_CHARS);
      scriptLanguageCode = targetLanguage.code;
      translateRequestId = translation.request_id ?? null;
    } catch (error) {
      console.error("[reply] Mayura translation failed:", error);
      translateWarning = `We couldn't translate this reply into ${targetLanguage.label} yet, so it is in English for now.`;
    }
  }

  return NextResponse.json({
    replyEnglish,
    replyLocalized,
    scriptLanguageCode,
    translated,
    translateWarning,
    targetLanguageCode: targetLanguage.code,
    targetLanguageLabel: targetLanguage.label,
    targetLanguageNativeLabel: targetLanguage.nativeLabel,
    detectedLanguageCode,
    detectedLanguageLabel: getLanguageLabel(detectedLanguageCode),
    transcribeRequestId,
    translateRequestId,
  });
}
