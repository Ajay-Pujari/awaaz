import { getLanguage } from "@/lib/languages";
import type {
  DigestResult,
  DigestTriage,
  FamilyMember,
  FamilyRoster,
  SavedReply,
  TriageTone,
} from "@/lib/awaaz-types";

/**
 * Browser-only stores for the family circle, saved digests and invite links.
 * They live in localStorage and are read through React's useSyncExternalStore,
 * so the server render stays empty and hydrated views pick up saved data
 * without a mismatch. Nothing here touches the network.
 */

export const ROSTER_STORAGE_KEY = "awaaz.roster.v1";
export const DIGESTS_STORAGE_KEY = "awaaz.digests.v1";
export const MAX_SAVED_DIGESTS = 12;
export const MAX_ROSTER_MEMBERS = 10;

export const DEFAULT_ROSTER: FamilyRoster = {
  familyName: "Our family",
  members: [],
};

type Listener = () => void;

const TRIAGE_TONES: readonly TriageTone[] = [
  "good_news",
  "care",
  "plans",
  "everyday",
];

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown, fallback = ""): string {
  return typeof value === "string" ? value : fallback;
}

function asStringOrNull(value: unknown): string | null {
  return typeof value === "string" ? value : null;
}

function asStringArray(value: unknown, maxItems: number): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === "string")
    .slice(0, maxItems);
}

function asProbability(value: unknown, fallback = 0): number {
  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
  return Math.min(1, Math.max(0, value));
}

export function makeId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function sanitizeTriage(value: unknown): DigestTriage | null {
  if (!isRecord(value)) return null;
  const tone = TRIAGE_TONES.includes(value.tone as TriageTone)
    ? (value.tone as TriageTone)
    : "everyday";
  const careMax =
    typeof value.careMax === "number" && value.careMax > 0
      ? value.careMax
      : 2;
  return {
    urgent: value.urgent === true,
    urgentProbability: asProbability(value.urgentProbability),
    tone,
    toneLabel: asString(value.toneLabel, tone),
    toneProbability: asProbability(value.toneProbability),
    careScore:
      typeof value.careScore === "number" && Number.isFinite(value.careScore)
        ? Math.min(careMax, Math.max(0, value.careScore))
        : 0,
    careLabel: asString(value.careLabel, "A warm check-in"),
    careMax,
    model: asString(value.model, "sarvam-prism"),
  };
}

function sanitizeReply(value: unknown): SavedReply | null {
  if (!isRecord(value)) return null;
  const replyLocalized = asString(value.replyLocalized);
  if (!replyLocalized) return null;
  const targetLanguage = getLanguage(asString(value.targetLanguageCode));
  if (!targetLanguage) return null;
  return {
    id: asString(value.id) || makeId(),
    createdAt: asString(value.createdAt) || new Date().toISOString(),
    replyEnglish: asString(value.replyEnglish, replyLocalized),
    replyLocalized,
    scriptLanguageCode: asString(
      value.scriptLanguageCode,
      targetLanguage.code,
    ),
    detectedLanguageCode: asStringOrNull(value.detectedLanguageCode),
    detectedLanguageLabel: asString(
      value.detectedLanguageLabel,
      "their language",
    ),
    targetLanguageCode: targetLanguage.code,
    targetLanguageLabel: asString(
      value.targetLanguageLabel,
      targetLanguage.label,
    ),
    targetLanguageNativeLabel: asString(
      value.targetLanguageNativeLabel,
      targetLanguage.nativeLabel,
    ),
    translated: value.translated === true,
    translateWarning: asStringOrNull(value.translateWarning),
  };
}

export function sanitizeDigest(value: unknown): DigestResult | null {
  if (!isRecord(value)) return null;
  const scriptLocalized = asString(value.scriptLocalized);
  if (!scriptLocalized) return null;
  const language = getLanguage(asString(value.languageCode));
  if (!language) return null;
  const senderLanguage = getLanguage(asString(value.senderLanguageCode));
  const scriptLanguage = getLanguage(asString(value.scriptLanguageCode));

  return {
    id: asString(value.id) || makeId(),
    createdAt: asString(value.createdAt) || new Date().toISOString(),
    recipientName: asString(value.recipientName).slice(0, 30),
    familyName: asString(value.familyName).slice(0, 30),
    title: asString(value.title, "A family update").slice(0, 90),
    digest: asString(value.digest),
    highlights: asStringArray(value.highlights, 4),
    questions: asStringArray(value.questions, 4),
    scriptEnglish: asString(value.scriptEnglish, scriptLocalized),
    scriptLocalized,
    scriptLanguageCode: (scriptLanguage ?? language).code,
    languageCode: language.code,
    languageLabel: language.label,
    languageNativeLabel: language.nativeLabel,
    translated: value.translated === true,
    translateWarning: asStringOrNull(value.translateWarning),
    triage: sanitizeTriage(value.triage),
    chatRequestId: asStringOrNull(value.chatRequestId),
    translateRequestId: asStringOrNull(value.translateRequestId),
    replies: Array.isArray(value.replies)
      ? value.replies
          .map(sanitizeReply)
          .filter((reply): reply is SavedReply => reply !== null)
          .slice(0, 10)
      : [],
    senderLanguageCode: (senderLanguage ?? language).code,
  };
}

export function sanitizeRoster(value: unknown): FamilyRoster | null {
  if (!isRecord(value)) return null;
  const familyName =
    asString(value.familyName).trim().slice(0, 30) || "Our family";
  const rawMembers = Array.isArray(value.members) ? value.members : [];
  const members: FamilyMember[] = [];
  for (const item of rawMembers) {
    if (!isRecord(item)) continue;
    const name = asString(item.name).trim().slice(0, 30);
    const language = getLanguage(asString(item.languageCode));
    if (!name || !language) continue;
    if (
      members.some(
        (member) => member.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      continue;
    }
    members.push({
      id: asString(item.id) || makeId(),
      name,
      languageCode: language.code,
    });
    if (members.length >= MAX_ROSTER_MEMBERS) break;
  }
  return { familyName, members };
}

/* ------------------------------------------------------------------ */
/* Family circle store                                                 */
/* ------------------------------------------------------------------ */

let rosterLoaded = false;
let rosterState: FamilyRoster | null = null;
const rosterListeners = new Set<Listener>();

function ensureRosterLoaded() {
  if (rosterLoaded || typeof window === "undefined") return;
  rosterLoaded = true;
  try {
    const raw = window.localStorage.getItem(ROSTER_STORAGE_KEY);
    if (raw) rosterState = sanitizeRoster(JSON.parse(raw) as unknown);
  } catch {
    rosterState = null;
  }
}

export function subscribeRoster(listener: Listener) {
  rosterListeners.add(listener);
  return () => {
    rosterListeners.delete(listener);
  };
}

export function getRosterSnapshot(): FamilyRoster | null {
  if (typeof window === "undefined") return null;
  ensureRosterLoaded();
  return rosterState;
}

export function getRosterServerSnapshot(): FamilyRoster | null {
  return null;
}

export function writeRoster(roster: FamilyRoster) {
  ensureRosterLoaded();
  const next: FamilyRoster = {
    familyName: roster.familyName.slice(0, 30),
    members: roster.members.slice(0, MAX_ROSTER_MEMBERS),
  };
  rosterState = next;
  try {
    window.localStorage.setItem(ROSTER_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be blocked (private mode). The circle still works for this visit.
  }
  rosterListeners.forEach((listener) => listener());
}

/**
 * Fills the family circle with a sample family (used by the Pujari family
 * sample). An existing circle is never overwritten; a family name the visitor
 * already chose is kept.
 */
export function seedRosterIfEmpty(
  familyName: string,
  members: ReadonlyArray<{ name: string; languageCode: string }>,
) {
  if (typeof window === "undefined") return;
  const current = getRosterSnapshot() ?? DEFAULT_ROSTER;
  if (current.members.length > 0) return;
  writeRoster({
    familyName:
      !current.familyName.trim() ||
      current.familyName === DEFAULT_ROSTER.familyName
        ? familyName
        : current.familyName,
    members: members.map((member) => ({
      id: makeId(),
      name: member.name,
      languageCode: member.languageCode,
    })),
  });
}

/* ------------------------------------------------------------------ */
/* Saved digests store                                                 */
/* ------------------------------------------------------------------ */

const EMPTY_DIGESTS: DigestResult[] = [];
let digestsLoaded = false;
let digestsState: DigestResult[] = EMPTY_DIGESTS;
const digestListeners = new Set<Listener>();

function ensureDigestsLoaded() {
  if (digestsLoaded || typeof window === "undefined") return;
  digestsLoaded = true;
  try {
    const raw = window.localStorage.getItem(DIGESTS_STORAGE_KEY);
    if (!raw) return;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return;
    digestsState = parsed
      .map(sanitizeDigest)
      .filter((entry): entry is DigestResult => entry !== null)
      .slice(0, MAX_SAVED_DIGESTS);
  } catch {
    digestsState = EMPTY_DIGESTS;
  }
}

export function subscribeDigests(listener: Listener) {
  digestListeners.add(listener);
  return () => {
    digestListeners.delete(listener);
  };
}

export function getDigestsSnapshot(): DigestResult[] {
  if (typeof window === "undefined") return EMPTY_DIGESTS;
  ensureDigestsLoaded();
  return digestsState;
}

export function getDigestsServerSnapshot(): DigestResult[] {
  return EMPTY_DIGESTS;
}

export function writeDigests(digests: DigestResult[]) {
  ensureDigestsLoaded();
  const next = digests.slice(0, MAX_SAVED_DIGESTS);
  digestsState = next;
  try {
    window.localStorage.setItem(DIGESTS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Storage may be blocked or full. Saved digests still work for this visit.
  }
  digestListeners.forEach((listener) => listener());
}

/* ------------------------------------------------------------------ */
/* Invite links (?join=<code>)                                         */
/* ------------------------------------------------------------------ */

/** Packs a family roster into a link-safe code (used in the invite link). */
export function encodeRosterInvite(roster: FamilyRoster): string {
  const payload = {
    f: roster.familyName,
    m: roster.members.map((member) => [member.name, member.languageCode]),
  };
  const bytes = new TextEncoder().encode(JSON.stringify(payload));
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

/** Reads an invite code from another device and rebuilds the family roster. */
export function decodeRosterInvite(code: string): FamilyRoster | null {
  try {
    const normalized = code.trim();
    if (!normalized || normalized.length > 4000) return null;
    const base64 = normalized.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) {
      bytes[index] = binary.charCodeAt(index);
    }
    const parsed: unknown = JSON.parse(new TextDecoder().decode(bytes));
    if (!isRecord(parsed) || !Array.isArray(parsed.m)) return null;

    const roster = sanitizeRoster({
      familyName: asString(parsed.f),
      members: parsed.m
        .filter((item): item is unknown[] => Array.isArray(item))
        .map((item) => ({ name: item[0], languageCode: item[1] })),
    });
    if (!roster || roster.members.length === 0) return null;
    return roster;
  } catch {
    return null;
  }
}

let inviteLoaded = false;
let pendingInviteState: FamilyRoster | null = null;
const inviteListeners = new Set<Listener>();

function cleanJoinParam() {
  try {
    window.history.replaceState({}, "", window.location.pathname);
  } catch {
    // History API can be unavailable in embedded browsers.
  }
}

function ensureInviteLoaded() {
  if (inviteLoaded || typeof window === "undefined") return;
  inviteLoaded = true;
  try {
    const joinCode = new URLSearchParams(window.location.search).get("join");
    if (joinCode) pendingInviteState = decodeRosterInvite(joinCode);
  } catch {
    pendingInviteState = null;
  }
}

export function subscribePendingInvite(listener: Listener) {
  inviteListeners.add(listener);
  return () => {
    inviteListeners.delete(listener);
  };
}

export function getPendingInviteSnapshot(): FamilyRoster | null {
  if (typeof window === "undefined") return null;
  ensureInviteLoaded();
  return pendingInviteState;
}

export function getPendingInviteServerSnapshot(): FamilyRoster | null {
  return null;
}

export function acceptPendingInvite() {
  if (!pendingInviteState) return;
  writeRoster(pendingInviteState);
  pendingInviteState = null;
  cleanJoinParam();
  inviteListeners.forEach((listener) => listener());
}

export function dismissPendingInvite() {
  if (!pendingInviteState) return;
  pendingInviteState = null;
  cleanJoinParam();
  inviteListeners.forEach((listener) => listener());
}
