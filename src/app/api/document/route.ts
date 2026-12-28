import { NextResponse } from "next/server";
import type { SarvamAI } from "sarvamai";
import { NOTE_LANGUAGE_CODES } from "@/lib/languages";
import {
  getSarvamClient,
  jsonError,
  sarvamErrorResponse,
} from "@/lib/sarvam-server";

export const maxDuration = 60;

const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
const MAX_DOCUMENT_CHARS = 5500;
const POLL_INTERVAL_MS = 1500;
const MAX_POLLS = 32;
const TERMINAL_STATUSES = new Set([
  "completed",
  "partially_completed",
  "failed",
  "rejected",
]);

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

type ParsedBlock = {
  text?: string | null;
  reading_order?: number | null;
};

type ParsedPage = {
  blocks?: ParsedBlock[] | null;
};

type ParsedDocument = {
  pages?: ParsedPage[] | null;
};

/** Flattens Document AI's structured Parse blocks into reading-order plain text. */
function blocksToText(documents: ParsedDocument[]): string {
  const pages: string[] = [];
  for (const document of documents) {
    for (const page of document.pages ?? []) {
      const blocks = [...(page.blocks ?? [])]
        .sort((a, b) => (a.reading_order ?? 0) - (b.reading_order ?? 0))
        .map((block) => (block.text ?? "").replace(/\r\n/g, "\n").trim())
        .filter(Boolean);
      if (blocks.length > 0) pages.push(blocks.join("\n\n"));
    }
  }
  return pages.join("\n\n").trim();
}

export async function POST(request: Request) {
  const sarvam = getSarvamClient();
  if (!sarvam.ok) return sarvam.response;
  const { client } = sarvam;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return jsonError("Could not read the uploaded document. Please try again.", 400);
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return jsonError(
      "No document was received. Choose a photo or PDF of a prescription, report or notice.",
      400,
    );
  }
  if (file.size === 0) {
    return jsonError("That file is empty. Choose a photo or PDF instead.", 400);
  }
  if (file.size > MAX_DOCUMENT_BYTES) {
    return jsonError(
      "That document is too large. Keep photos and PDFs under 10 MB.",
      413,
    );
  }

  const requestedLanguage = String(formData.get("languageCode") ?? "unknown");
  const language =
    requestedLanguage !== "unknown" &&
    NOTE_LANGUAGE_CODES.includes(requestedLanguage)
      ? requestedLanguage
      : undefined;

  try {
    const documentFile = new File(
      [await file.arrayBuffer()],
      file.name || "family-document",
      { type: file.type || "application/octet-stream" },
    );

    const job = await client.docAi.parse({
      file: [documentFile],
      output_format: "md",
      ...(language ? { language } : {}),
    });

    const jobId = job.job_id;
    let status: string = job.status ?? "pending";

    for (let poll = 0; poll < MAX_POLLS && !TERMINAL_STATUSES.has(status); poll += 1) {
      await sleep(POLL_INTERVAL_MS);
      const state = await client.docAi.getStatus(jobId);
      status = state.status;
    }

    if (!TERMINAL_STATUSES.has(status)) {
      return jsonError(
        "Document AI is still reading that file. Try a shorter or clearer single-page document.",
        504,
      );
    }
    if (status === "failed" || status === "rejected") {
      return jsonError(
        "Document AI could not read that file. Make sure it is a clear photo or PDF of a document under 10 MB.",
        422,
      );
    }

    const results = (await client.docAi.getResults(jobId)) as unknown as {
      documents?: ParsedDocument[] | null;
    };
    const documents = Array.isArray(results?.documents) ? results.documents : [];
    const text = blocksToText(documents).slice(0, MAX_DOCUMENT_CHARS);

    if (!text) {
      return jsonError(
        "Document AI didn't find readable text in that file. Try a sharper photo or a text-based PDF.",
        422,
      );
    }

    return NextResponse.json({
      text,
      jobId,
      status,
      language: (language ?? "indic") as SarvamAI.DocAiParseRequest["language"],
      pages: documents.reduce(
        (total, document) => total + (document.pages?.length ?? 0),
        0,
      ),
      requestId: job.run_id ?? null,
    });
  } catch (error) {
    return sarvamErrorResponse(error, {
      action: "read that document with Document AI",
      badRequestFallback:
        "Document AI could not read that file. Upload a clear photo (JPG/PNG) or PDF under 10 MB.",
    });
  }
}
