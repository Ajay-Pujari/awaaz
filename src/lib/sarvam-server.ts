import { NextResponse } from "next/server";
import { SarvamAIClient } from "sarvamai";

const PLACEHOLDER_KEY = "your_sarvam_api_key_here";

export const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

export function jsonError(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

type ClientResult =
  | { ok: true; client: SarvamAIClient }
  | { ok: false; response: NextResponse };

/**
 * Creates a server-side Sarvam client from SARVAM_API_KEY.
 * The key never leaves the server. Routes return a clean error if it is missing.
 */
export function getSarvamClient(): ClientResult {
  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey || apiKey === PLACEHOLDER_KEY) {
    return {
      ok: false,
      response: jsonError(
        "SARVAM_API_KEY is not configured on the server. Add it to your environment variables (Vercel project settings in production, or .env.local locally) and restart or redeploy.",
        500,
      ),
    };
  }
  return { ok: true, client: new SarvamAIClient({ apiSubscriptionKey: apiKey }) };
}

function statusFromError(error: unknown): number | undefined {
  if (typeof error === "object" && error !== null && "statusCode" in error) {
    const code = (error as { statusCode?: unknown }).statusCode;
    return typeof code === "number" ? code : undefined;
  }
  return undefined;
}

/** Pulls the human-readable message out of Sarvam's error body, if present. */
export function upstreamMessage(error: unknown): string | null {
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

type ErrorContext = {
  /** Verb phrase used in generic messages, e.g. "transcribe that audio". */
  action: string;
  /** Fallback explanation for 400/422 responses when Sarvam sends no detail. */
  badRequestFallback: string;
};

/**
 * Turns a Sarvam SDK error into a friendly JSON response with an appropriate
 * HTTP status. Never includes the API key or raw request data.
 */
export function sarvamErrorResponse(error: unknown, context: ErrorContext) {
  console.error(`[sarvam] Failed to ${context.action}:`, error);

  const upstreamStatus = statusFromError(error);
  const detail = upstreamMessage(error);

  if (upstreamStatus === 401 || upstreamStatus === 403) {
    return jsonError(
      "Sarvam rejected the API key (403). Check SARVAM_API_KEY in .env.local, then restart `npm run dev`.",
      403,
    );
  }
  if (upstreamStatus === 402) {
    return jsonError(
      "Your Sarvam account has no credits left. Check your balance in the Indus dashboard and try again.",
      402,
    );
  }
  if (upstreamStatus === 429) {
    return jsonError(
      "Sarvam is rate-limiting requests right now. Wait a few seconds and try again.",
      429,
    );
  }
  if (upstreamStatus === 400 || upstreamStatus === 422) {
    return jsonError(
      detail
        ? `Sarvam could not ${context.action}: ${detail.slice(0, 400)}`
        : context.badRequestFallback,
      400,
    );
  }

  return jsonError(
    `Could not ${context.action} with Sarvam. Check your internet connection and try again.`,
    502,
  );
}
