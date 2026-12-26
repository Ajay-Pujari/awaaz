"use client";

import { useState, type FormEvent } from "react";
import { RECIPIENT_LANGUAGES, getLanguage } from "@/lib/languages";
import type { FamilyMember, FamilyRoster } from "@/lib/awaaz-types";
import { MAX_ROSTER_MEMBERS, encodeRosterInvite } from "@/lib/awaaz-store";

type FamilyCircleProps = {
  roster: FamilyRoster;
  pendingInvite: FamilyRoster | null;
  speakerName: string;
  spokenLanguage: string;
  recipientName: string;
  recipientLanguage: string;
  disabled?: boolean;
  onFamilyNameChange: (name: string) => void;
  onAddMember: (name: string, languageCode: string) => void;
  onRemoveMember: (id: string) => void;
  onSpeakAs: (member: FamilyMember) => void;
  onListenAs: (member: FamilyMember) => void;
  onAcceptInvite: () => void;
  onDismissInvite: () => void;
};

const inputClass =
  "mt-1 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" />
      <path d="M19 11a7 7 0 0 1-14 0" />
      <path d="M12 18v3" />
    </svg>
  );
}

function EarIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-3.5 w-3.5"
      aria-hidden="true"
    >
      <path d="M6 8a6 6 0 0 1 12 0c0 3-2 4-3.5 5.5S13 16 13 17a3 3 0 0 1-6 0" />
      <path d="M10 8a2 2 0 0 1 4 0" />
    </svg>
  );
}

function sameName(a: string, b: string) {
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

/**
 * A small family circle kept in this browser. Tap Speak or Listen on a member
 * to fill the studio's speaker / listener fields in one go, or copy an invite
 * link that carries the circle to another device.
 */
export default function FamilyCircle({
  roster,
  pendingInvite,
  speakerName,
  spokenLanguage,
  recipientName,
  recipientLanguage,
  disabled = false,
  onFamilyNameChange,
  onAddMember,
  onRemoveMember,
  onSpeakAs,
  onListenAs,
  onAcceptInvite,
  onDismissInvite,
}: FamilyCircleProps) {
  const [memberName, setMemberName] = useState("");
  const [memberLanguage, setMemberLanguage] = useState("hi-IN");
  const [memberError, setMemberError] = useState<string | null>(null);
  const [inviteCopied, setInviteCopied] = useState(false);
  const [inviteError, setInviteError] = useState<string | null>(null);
  const [manualInviteLink, setManualInviteLink] = useState<string | null>(null);

  function handleAddMember(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = memberName.trim().slice(0, 30);
    if (!name) {
      setMemberError("Give the family member a name first.");
      return;
    }
    if (roster.members.length >= MAX_ROSTER_MEMBERS) {
      setMemberError(
        `A family circle holds up to ${MAX_ROSTER_MEMBERS} people. Remove someone to add another.`,
      );
      return;
    }
    if (roster.members.some((member) => sameName(member.name, name))) {
      setMemberError(`${name} is already in your family circle.`);
      return;
    }
    onAddMember(name, memberLanguage);
    setMemberName("");
    setMemberError(null);
  }

  async function handleCopyInvite() {
    setInviteCopied(false);
    setInviteError(null);
    setManualInviteLink(null);

    if (roster.members.length === 0) {
      setInviteError("Add at least one family member before inviting someone.");
      return;
    }

    const link = `${window.location.origin}${window.location.pathname}?join=${encodeRosterInvite(roster)}`;
    try {
      if (!navigator.clipboard?.writeText) {
        throw new Error("Clipboard unavailable");
      }
      await navigator.clipboard.writeText(link);
      setInviteCopied(true);
      window.setTimeout(() => setInviteCopied(false), 2600);
    } catch {
      setManualInviteLink(link);
      setInviteError(
        "Couldn’t reach the clipboard automatically. Copy the invite link below:",
      );
    }
  }

  const hasMembers = roster.members.length > 0;

  return (
    <div className="mt-4 rounded-2xl border border-stone-200 bg-stone-50/80 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            Family circle
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-stone-500">
            Saved in this browser. Tap <span className="font-semibold text-stone-700">Speak</span> or{" "}
            <span className="font-semibold text-stone-700">Listen</span> to fill the studio in one go.
          </p>
        </div>
        <button
          type="button"
          onClick={handleCopyInvite}
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 shadow-sm transition hover:border-stone-400 hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="h-3.5 w-3.5"
            aria-hidden="true"
          >
            <path d="M10 13a5 5 0 0 0 7.07 0l2.12-2.12a5 5 0 0 0-7.07-7.07L11 4.93" />
            <path d="M14 11a5 5 0 0 0-7.07 0L4.81 13.12a5 5 0 0 0 7.07 7.07L13 19.07" />
          </svg>
          {inviteCopied ? "Invite link copied!" : "Copy invite link"}
        </button>
      </div>

      {pendingInvite ? (
        <div className="mt-3 rounded-xl border border-amber-300 bg-amber-50 p-3.5">
          <p className="text-sm font-semibold text-amber-950">
            Join {pendingInvite.familyName}?
          </p>
          <p className="mt-1 text-xs leading-relaxed text-amber-900">
            This invite brings {pendingInvite.members.length}{" "}
            {pendingInvite.members.length === 1 ? "person" : "people"}:{" "}
            {pendingInvite.members.map((member) => member.name).join(", ")}.{" "}
            {hasMembers
              ? "Joining replaces the family circle saved on this device."
              : "Joining saves them as your family circle."}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onAcceptInvite}
              className="rounded-lg bg-amber-900 px-3 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-amber-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              Join {pendingInvite.familyName}
            </button>
            <button
              type="button"
              onClick={onDismissInvite}
              className="rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs font-medium text-amber-900 shadow-sm transition hover:bg-amber-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              Not now
            </button>
          </div>
        </div>
      ) : null}

      {inviteError ? (
        <div
          role="alert"
          className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900"
        >
          {inviteError}
          {manualInviteLink ? (
            <input
              type="text"
              readOnly
              value={manualInviteLink}
              onFocus={(event) => event.currentTarget.select()}
              aria-label="Invite link"
              className="mt-2 w-full rounded-lg border border-amber-300 bg-white px-2.5 py-2 text-[11px] text-stone-700"
            />
          ) : null}
        </div>
      ) : null}

      <form
        onSubmit={handleAddMember}
        className="mt-4 grid gap-2.5 sm:grid-cols-[1.05fr_1fr_1fr_auto] sm:items-end"
      >
        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">
            Family name
          </span>
          <input
            type="text"
            value={roster.familyName}
            onChange={(event) => onFamilyNameChange(event.target.value)}
            maxLength={30}
            placeholder="e.g. Pujari family"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">
            Add a member
          </span>
          <input
            type="text"
            value={memberName}
            onChange={(event) => {
              setMemberName(event.target.value);
              setMemberError(null);
            }}
            maxLength={30}
            placeholder="e.g. Dadi, Rohan"
            className={inputClass}
          />
        </label>
        <label className="block">
          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-stone-500">
            They speak
          </span>
          <select
            value={memberLanguage}
            onChange={(event) => setMemberLanguage(event.target.value)}
            className={inputClass}
          >
            {RECIPIENT_LANGUAGES.map((language) => (
              <option key={language.code} value={language.code}>
                {language.nativeLabel === language.label
                  ? language.label
                  : `${language.nativeLabel} · ${language.label}`}
              </option>
            ))}
          </select>
        </label>
        <button
          type="submit"
          className="rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-stone-300"
        >
          Add
        </button>
      </form>

      {memberError ? (
        <p
          role="alert"
          className="mt-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-800"
        >
          {memberError}
        </p>
      ) : null}

      {hasMembers ? (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {roster.members.map((member) => {
            const language = getLanguage(member.languageCode);
            const languageLabel = language
              ? `${language.nativeLabel} · ${language.label}`
              : member.languageCode;
            const speaking =
              sameName(speakerName, member.name) &&
              spokenLanguage === member.languageCode;
            const listening =
              sameName(recipientName, member.name) &&
              recipientLanguage === member.languageCode;
            return (
              <li
                key={member.id}
                className="rounded-xl border border-stone-200 bg-white p-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-stone-900">
                      {member.name}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-stone-500">
                      {languageLabel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveMember(member.id)}
                    disabled={disabled}
                    aria-label={`Remove ${member.name} from the family circle`}
                    className="rounded-lg p-1 text-stone-400 transition hover:bg-stone-100 hover:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      className="h-4 w-4"
                      aria-hidden="true"
                    >
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => onSpeakAs(member)}
                    disabled={disabled}
                    aria-pressed={speaking}
                    aria-label={`Fill the voice note form as ${member.name}`}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                      speaking
                        ? "bg-indigo-700 text-white shadow-sm"
                        : "border border-stone-300 bg-white text-stone-700 hover:border-indigo-300 hover:bg-indigo-50"
                    }`}
                  >
                    <MicIcon />
                    {speaking ? "Speaking" : "Speak"}
                  </button>
                  <button
                    type="button"
                    onClick={() => onListenAs(member)}
                    disabled={disabled}
                    aria-pressed={listening}
                    aria-label={`Set ${member.name} as the listener`}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-50 ${
                      listening
                        ? "bg-amber-600 text-white shadow-sm"
                        : "border border-stone-300 bg-white text-stone-700 hover:border-amber-300 hover:bg-amber-50"
                    }`}
                  >
                    <EarIcon />
                    {listening ? "Listening" : "Listen"}
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="mt-3 rounded-xl border border-dashed border-stone-300 bg-white/60 px-3.5 py-3 text-xs leading-relaxed text-stone-500">
          Add the people whose voices fill your family chat — Mummy, Papa,
          Dadi, Rohan. Then tap <span className="font-semibold text-stone-700">Speak</span> to
          start their voice note or <span className="font-semibold text-stone-700">Listen</span> to
          make a digest for them.
        </p>
      )}
    </div>
  );
}
