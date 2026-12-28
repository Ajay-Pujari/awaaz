import { NextResponse } from "next/server";
import {
  getSarvamClient,
  jsonError,
  sarvamErrorResponse,
} from "@/lib/sarvam-server";

export const maxDuration = 30;

/**
 * Semantic search over the family's saved digests, powered by
 * EmbeddingGemma 2 on Sarvam Token Factory. The SDK does not ship an
 * embeddings resource yet, so we call the same /v2/embeddings endpoint
 * through the SDK's authenticated passthrough (client.fetch).
 */
const EMBEDDINGS_URL = "https://api.sarvam.ai/v2/embeddings";
const EMBEDDING_MODEL = "embeddinggemma-2";
const MAX_DOCS = 12;
const MAX_TITLE_CHARS = 120;
const MAX_DOC_CHARS = 4000;
const MAX_QUERY_CHARS = 300;

type IncomingDocument = {
  id: string;
  title: string;
  text: string;
};

type EmbeddingPayload = {
  data?: Array<{ embedding?: unknown }>;
};

type UpstreamFailure = Error & { statusCode?: number; body?: unknown };

function asVector(value: unknown): number[] | null {
  if (!Array.isArray(value) || value.length === 0) return null;
  const vector: number[] = [];
  for (const item of value) {
    if (typeof item !== "number" || !Number.isFinite(item)) return null;
    vector.push(item);
  }
  return vector;
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let index = 0; index < a.length; index += 1) {
    dot += a[index] * b[index];
    normA += a[index] * a[index];
    normB += b[index] * b[index];
  }
  if (normA === 0 || normB === 0) return 0;
  return dot / Math.sqrt(normA * normB);
}

export async function POST(request: Request) {
  const sarvam = getSarvamClient();
  if (!sarvam.ok) return sarvam.response;
  const { client } = sarvam;

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonError("Could not read the search request. Please try again.", 400);
  }

  const body = (payload ?? {}) as {
    query?: unknown;
    documents?: unknown;
  };
  const query = typeof body.query === "string" ? body.query.trim() : "";
  if (!query) {
    return jsonError("Type a question or a few words to search your archive.", 400);
  }
  if (query.length > MAX_QUERY_CHARS) {
    return jsonError(
      `Keep the search question under ${MAX_QUERY_CHARS} characters.`,
      400,
    );
  }

  const rawDocs = Array.isArray(body.documents) ? body.documents : [];
  const documents: IncomingDocument[] = [];
  for (const item of rawDocs.slice(0, MAX_DOCS)) {
    if (typeof item !== "object" || item === null) continue;
    const doc = item as { id?: unknown; title?: unknown; text?: unknown };
    if (
      typeof doc.id !== "string" ||
      typeof doc.text !== "string" ||
      !doc.id ||
      !doc.text.trim()
    ) {
      continue;
    }
    documents.push({
      id: doc.id.slice(0, 80),
      title:
        (typeof doc.title === "string" ? doc.title.trim() : "").slice(
          0,
          MAX_TITLE_CHARS,
        ) || "none",
      text: doc.text.trim().slice(0, MAX_DOC_CHARS),
    });
  }
  if (documents.length === 0) {
    return jsonError(
      "No saved digests to search yet. Create a digest first — it will be kept on this device.",
      400,
    );
  }

  // EmbeddingGemma 2 is trained with task prefixes: documents are embedded
  // with "title: <title> | text: <text>" and questions with "task: search result | query: ...".
  const inputs = [
    ...documents.map(
      (doc) => `title: ${doc.title} | text: ${doc.text}`,
    ),
    `task: search result | query: ${query}`,
  ];

  try {
    const response = await client.fetch(EMBEDDINGS_URL, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ model: EMBEDDING_MODEL, input: inputs }),
    });

    if (!response.ok) {
      const errorBody = await response.json().catch(() => null);
      const failure = new Error(
        `Embeddings request failed with HTTP ${response.status}`,
      ) as UpstreamFailure;
      failure.statusCode = response.status;
      if (errorBody !== null) failure.body = errorBody;
      throw failure;
    }

    const result = (await response.json()) as EmbeddingPayload;
    const rows = Array.isArray(result.data) ? result.data : [];
    const vectors = rows.map((row) => asVector(row?.embedding));
    if (
      vectors.length !== inputs.length ||
      vectors.some((vector): vector is null => vector === null)
    ) {
      return jsonError(
        "Token Factory returned an unexpected embedding response. Please try again.",
        502,
      );
    }

    const queryVector = vectors[vectors.length - 1] as number[];
    const results = documents
      .map((doc, index) => ({
        id: doc.id,
        score: Number(
          cosineSimilarity(vectors[index] as number[], queryVector).toFixed(4),
        ),
      }))
      .sort((a, b) => b.score - a.score);

    return NextResponse.json({
      query,
      model: EMBEDDING_MODEL,
      provider: "sarvam-token-factory",
      results,
    });
  } catch (error) {
    return sarvamErrorResponse(error, {
      action: "search your saved digests with Token Factory",
      badRequestFallback:
        "Token Factory could not embed those digests. Try a shorter question or fewer saved digests.",
    });
  }
}
