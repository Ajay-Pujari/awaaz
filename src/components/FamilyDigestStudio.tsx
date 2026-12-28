"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ChangeEvent,
} from "react";
import FamilyCircle from "@/components/FamilyCircle";
import SavedDigests from "@/components/SavedDigests";
import VoiceReplyPanel from "@/components/VoiceReplyPanel";
import {
  NOTE_LANGUAGE_OPTIONS,
  RECIPIENT_LANGUAGES,
  getLanguage,
  getLanguageLabel,
} from "@/lib/languages";
import type {
  DigestResult,
  DigestTriage,
  FamilyMember,
  FamilyRoster,
  SavedReply,
} from "@/lib/awaaz-types";
import {
  DEFAULT_ROSTER,
  MAX_ROSTER_MEMBERS,
  MAX_SAVED_DIGESTS,
  acceptPendingInvite,
  dismissPendingInvite,
  getDigestsServerSnapshot,
  getDigestsSnapshot,
  getPendingInviteServerSnapshot,
  getPendingInviteSnapshot,
  getRosterServerSnapshot,
  getRosterSnapshot,
  makeId,
  seedRosterIfEmpty,
  subscribeDigests,
  subscribePendingInvite,
  subscribeRoster,
  writeDigests,
  writeRoster,
} from "@/lib/awaaz-store";
import {
  base64ToBlob,
  formatTime,
  pickSupportedMimeType,
} from "@/lib/audio-utils";
import { SAMPLE_FAMILY } from "@/lib/site";

const MAX_SECONDS = 30;
const MAX_NOTES = 6;
const MAX_UPLOAD_BYTES = 15 * 1024 * 1024;

type DigestNote = {
  id: string;
  speaker: string;
  transcript: string;
  languageCode: string | null;
  requestId: string | null;
  /** True when the note was tidied in its own language by Sarvam Dictate. */
  dictated?: boolean;
  /** True when the note's text was read from a prescription/report/notice by Document AI. */
  document?: boolean;
  /** True when the note is one of the Pujari family sample notes. */
  sample?: boolean;
  /** True when the note was typed or pasted instead of recorded. */
  typed?: boolean;
};

/** Raw shape returned by POST /api/digest before the browser adds its own fields. */
type DigestApiResponse = {
  title: string;
  digest: string;
  highlights?: string[];
  questions?: string[];
  scriptEnglish: string;
  scriptLocalized: string;
  scriptLanguageCode: string;
  languageCode: string;
  languageLabel: string;
  languageNativeLabel: string;
  translated?: boolean;
  translateWarning?: string | null;
  triage?: DigestTriage | null;
  chatRequestId?: string | null;
  translateRequestId?: string | null;
  error?: string;
};

type AudioResult = {
  url: string;
  mimeType: string;
  requestId: string | null;
  speaker: string | null;
};

type DraftAudio = {
  file: File;
  url: string;
};

/** The family who sent the notes: the first known note language, else the first member, else Hindi. */
function pickSenderLanguage(notes: DigestNote[], roster: FamilyRoster): string {
  for (const note of notes) {
    if (note.languageCode && getLanguage(note.languageCode)) {
      return note.languageCode;
    }
  }
  const memberLanguage = roster.members[0]?.languageCode;
  if (memberLanguage && getLanguage(memberLanguage)) return memberLanguage;
  return "hi-IN";
}

function MicIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-6 w-6"
      aria-hidden="true"
    >
      <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Z" />
      <path d="M19 11a7 7 0 0 1-14 0" />
      <path d="M12 18v3" />
      <path d="M8 21h8" />
    </svg>
  );
}

function StopIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
      <rect x="6" y="6" width="12" height="12" rx="2" />
    </svg>
  );
}

function WaveIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      className="h-10 w-10"
      aria-hidden="true"
    >
      <path d="M4 10v4" />
      <path d="M8 7v10" />
      <path d="M12 4v16" />
      <path d="M16 8v8" />
      <path d="M20 10v4" />
    </svg>
  );
}

function Spinner({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <span
      className={`inline-block shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent ${className}`}
      aria-hidden="true"
    />
  );
}

export default function FamilyDigestStudio() {
  const [notes, setNotes] = useState<DigestNote[]>([]);

  const [speakerName, setSpeakerName] = useState("");
  const [spokenLanguage, setSpokenLanguage] = useState("unknown");
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [draftAudio, setDraftAudio] = useState<DraftAudio | null>(null);
  const [isAddingNote, setIsAddingNote] = useState(false);
  const [isTidyingNote, setIsTidyingNote] = useState(false);
  const [isReadingDocument, setIsReadingDocument] = useState(false);
  const [composerError, setComposerError] = useState<string | null>(null);
  const [typedNote, setTypedNote] = useState("");

  const [recipientName, setRecipientName] = useState("");
  const [recipientLanguage, setRecipientLanguage] = useState("hi-IN");

  const [digest, setDigest] = useState<DigestResult | null>(null);
  const [audio, setAudio] = useState<AudioResult | null>(null);
  const [isDigesting, setIsDigesting] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [showEnglish, setShowEnglish] = useState(false);
  const [copied, setCopied] = useState(false);

  // The family circle and saved digests live in this browser only. Reading them
  // through useSyncExternalStore keeps the server render empty and hydrates
  // from localStorage without a mismatch.
  const storedRoster = useSyncExternalStore(
    subscribeRoster,
    getRosterSnapshot,
    getRosterServerSnapshot,
  );
  const roster: FamilyRoster = storedRoster ?? DEFAULT_ROSTER;
  const pendingInvite = useSyncExternalStore(
    subscribePendingInvite,
    getPendingInviteSnapshot,
    getPendingInviteServerSnapshot,
  );
  const savedDigests = useSyncExternalStore(
    subscribeDigests,
    getDigestsSnapshot,
    getDigestsServerSnapshot,
  );

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const secondsRef = useRef(0);
  const draftUrlRef = useRef<string | null>(null);
  const resultAudioUrlRef = useRef<string | null>(null);
  const resultPanelRef = useRef<HTMLDivElement | null>(null);
  const autoSampleRef = useRef(false);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (draftUrlRef.current) URL.revokeObjectURL(draftUrlRef.current);
      if (resultAudioUrlRef.current) {
        URL.revokeObjectURL(resultAudioUrlRef.current);
      }
    };
  }, []);

  const isBusy =
    isDigesting || isSpeaking || isAddingNote || isTidyingNote || isReadingDocument;
  const notesFull = notes.length >= MAX_NOTES;
  const sampleLoaded =
    notes.length > 0 && notes.every((note) => note.sample);
  const selectedLanguage = RECIPIENT_LANGUAGES.find(
    (language) => language.code === recipientLanguage,
  );
  const recipientDisplay = recipientName.trim() || "your family";
  const digestRecipient =
    digest?.recipientName.trim() || recipientDisplay;

  const clearResult = useCallback(() => {
    setDigest(null);
    setShowEnglish(false);
    setError(null);
    setAudioError(null);
    setCopied(false);
    if (resultAudioUrlRef.current) {
      URL.revokeObjectURL(resultAudioUrlRef.current);
      resultAudioUrlRef.current = null;
    }
    setAudio(null);
  }, []);

  const clearDraftAudio = useCallback(() => {
    if (draftUrlRef.current) {
      URL.revokeObjectURL(draftUrlRef.current);
      draftUrlRef.current = null;
    }
    setDraftAudio(null);
  }, []);

  function handleFamilyNameChange(name: string) {
    writeRoster({ ...roster, familyName: name.slice(0, 30) });
  }

  function handleAddMember(name: string, languageCode: string) {
    if (roster.members.length >= MAX_ROSTER_MEMBERS) return;
    if (
      roster.members.some(
        (member) => member.name.toLowerCase() === name.toLowerCase(),
      )
    ) {
      return;
    }
    writeRoster({
      ...roster,
      members: [...roster.members, { id: makeId(), name, languageCode }],
    });
  }

  function handleRemoveMember(id: string) {
    writeRoster({
      ...roster,
      members: roster.members.filter((member) => member.id !== id),
    });
  }

  function handleSpeakAs(member: FamilyMember) {
    if (isBusy || isRecording) return;
    setSpeakerName(member.name);
    setSpokenLanguage(member.languageCode);
    setComposerError(null);
  }

  function handleListenAs(member: FamilyMember) {
    if (isBusy || isRecording) return;
    setRecipientName(member.name);
    setRecipientLanguage(member.languageCode);
    clearResult();
  }

  function handleAcceptInvite() {
    acceptPendingInvite();
  }

  function handleDismissInvite() {
    dismissPendingInvite();
  }

  async function handleOpenSaved(entry: DigestResult) {
    if (isBusy || isRecording) return;
    setRecipientName(entry.recipientName);
    setRecipientLanguage(entry.languageCode);
    setError(null);
    setShowEnglish(false);
    setCopied(false);
    setDigest(entry);
    window.setTimeout(() => {
      resultPanelRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }, 80);
    await speakDigest(entry);
  }

  function handleDeleteSaved(id: string) {
    writeDigests(savedDigests.filter((entry) => entry.id !== id));
  }

  function handleReplySaved(reply: SavedReply) {
    const currentDigest = digest;
    if (!currentDigest) return;
    const replies = [...currentDigest.replies, reply];
    setDigest({ ...currentDigest, replies });
    writeDigests(
      savedDigests.map((entry) =>
        entry.id === currentDigest.id ? { ...entry, replies } : entry,
      ),
    );
  }

  /**
   * One-tap sample: loads the Pujari family from the 2:52 demo — circle,
   * speaker, listener and two notes already translated to English, exactly as
   * Saaras returns them. Lets anyone try the digest without a microphone.
   */
  const handleLoadSampleFamily = useCallback(() => {
    if (isBusy || isRecording) return;
    setComposerError(null);
    clearDraftAudio();
    clearResult();
    setTypedNote("");
    setNotes(
      SAMPLE_FAMILY.notes.map((note) => ({
        id: crypto.randomUUID(),
        speaker: note.speaker,
        transcript: note.transcript,
        languageCode: note.languageCode,
        requestId: null,
        sample: true,
      })),
    );
    setSpeakerName(SAMPLE_FAMILY.speaker.name);
    setSpokenLanguage(SAMPLE_FAMILY.speaker.languageCode);
    setRecipientName(SAMPLE_FAMILY.recipient.name);
    setRecipientLanguage(SAMPLE_FAMILY.recipient.languageCode);
    seedRosterIfEmpty(SAMPLE_FAMILY.familyName, SAMPLE_FAMILY.members);
  }, [clearDraftAudio, clearResult, isBusy, isRecording]);

  // /?sample=1 (linked from the demo page) loads the Pujari family once on
  // arrival, so a visitor can press "Create digest & voice note" right away.
  useEffect(() => {
    if (autoSampleRef.current) return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("sample") !== "1") return;
    autoSampleRef.current = true;
    // One-time sync with the link the visitor arrived on (/?sample=1 from the
    // demo page), so the sample family is loaded on mount. It never runs again.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    handleLoadSampleFamily();
    try {
      window.history.replaceState(
        {},
        "",
        window.location.pathname + window.location.hash,
      );
    } catch {
      // History API can be unavailable in embedded browsers.
    }
  }, [handleLoadSampleFamily]);

  /**
   * Third way to add a note: type or paste one. Families forward WhatsApp
   * messages and typed updates all the time; this sends them straight to 105B
   * using the speaker and language picked above.
   */
  function handleAddTypedNote() {
    if (isBusy || isRecording) return;
    const text = typedNote.trim().slice(0, 1800);
    if (!text) {
      setComposerError("Type a few words before adding a typed note.");
      return;
    }
    if (notesFull) {
      setComposerError(
        `You have ${MAX_NOTES} notes in this digest. Remove one to add another.`,
      );
      return;
    }
    const speaker =
      speakerName.trim().slice(0, 30) || `Family note ${notes.length + 1}`;
    setNotes((previous) => [
      ...previous,
      {
        id: crypto.randomUUID(),
        speaker,
        transcript: text,
        languageCode: spokenLanguage !== "unknown" ? spokenLanguage : null,
        requestId: null,
        typed: true,
      },
    ]);
    setTypedNote("");
    setComposerError(null);
    clearResult();
  }

  function handleClearNotes() {
    if (isBusy || isRecording) return;
    setNotes([]);
    setComposerError(null);
    clearResult();
  }

  function setDraftFile(file: File) {
    if (draftUrlRef.current) URL.revokeObjectURL(draftUrlRef.current);
    const url = URL.createObjectURL(file);
    draftUrlRef.current = url;
    setDraftAudio({ file, url });
    setComposerError(null);
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  async function startRecording() {
    if (isBusy) return;
    setComposerError(null);
    clearDraftAudio();

    if (notesFull) {
      setComposerError(
        `You have ${MAX_NOTES} notes in this digest. Remove one to add another.`,
      );
      return;
    }

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setComposerError(
        "Recording is not supported in this browser. Upload an audio file instead.",
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickSupportedMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];

      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        setComposerError("Something interrupted the recording. Please try again.");
      };
      recorder.onstop = () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        setIsRecording(false);
        setElapsed(0);

        const type = recorder.mimeType || mimeType || "audio/webm";
        const blob = new Blob(chunksRef.current, { type });
        chunksRef.current = [];

        if (blob.size === 0) {
          setComposerError(
            "No audio was captured. Speak a little longer and try again.",
          );
          return;
        }

        const extension = type.includes("mp4")
          ? "m4a"
          : type.includes("ogg")
            ? "ogg"
            : "webm";
        const file = new File([blob], `voice-note-${Date.now()}.${extension}`, {
          type,
        });
        setDraftFile(file);
      };

      recorder.start(250);
      setIsRecording(true);
      setElapsed(0);
      secondsRef.current = 0;

      timerRef.current = setInterval(() => {
        secondsRef.current += 1;
        const next = secondsRef.current;
        setElapsed(next);
        if (next >= MAX_SECONDS) {
          const active = recorderRef.current;
          if (active && active.state !== "inactive") active.stop();
        }
      }, 1000);
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setIsRecording(false);
      setComposerError(
        "Microphone access was blocked. Allow mic permission in your browser, or upload an audio file instead.",
      );
    }
  }

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || isBusy) return;

    setComposerError(null);
    if (notesFull) {
      setComposerError(
        `You have ${MAX_NOTES} notes in this digest. Remove one to add another.`,
      );
      return;
    }
    if (file.size === 0) {
      setComposerError("That audio file is empty. Pick another clip.");
      return;
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setComposerError(
        "That file is larger than 15 MB. Keep voice notes under 30 seconds.",
      );
      return;
    }
    if (isRecording) stopRecording();
    setDraftFile(file);
  }

  async function handleAddNote() {
    if (!draftAudio || isBusy || isRecording || notesFull) return;

    setIsAddingNote(true);
    setComposerError(null);

    try {
      const formData = new FormData();
      formData.append("file", draftAudio.file);
      formData.append("languageCode", spokenLanguage);
      formData.append("mode", "translate");

      const response = await fetch("/api/transcribe", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as {
        transcript?: string;
        languageCode?: string | null;
        requestId?: string | null;
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Saaras could not transcribe that note (HTTP ${response.status}).`,
        );
      }

      const transcript = (data?.transcript ?? "").trim();
      if (!transcript) {
        throw new Error(
          "Saaras didn't catch any words in that clip. Try speaking a little longer.",
        );
      }

      const speaker =
        speakerName.trim().slice(0, 30) || `Voice note ${notes.length + 1}`;
      setNotes((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          speaker,
          transcript,
          languageCode: data?.languageCode ?? null,
          requestId: data?.requestId ?? null,
        },
      ]);
      clearDraftAudio();
      clearResult();
    } catch (err) {
      setComposerError(
        err instanceof Error
          ? err.message
          : "Could not add that note. Please try again.",
      );
    } finally {
      setIsAddingNote(false);
    }
  }

  /**
   * Second way to add a note: Sarvam Dictate listens in the speaker's own
   * language and returns a cleaned-up native-language note (no translation),
   * with the family's names loaded into its vocabulary. That tidied note goes
   * straight to the digest, so 105B reads the family's own words.
   */
  async function handleAddTidyNote() {
    if (!draftAudio || isBusy || isRecording || notesFull) return;

    setIsTidyingNote(true);
    setComposerError(null);

    try {
      const names = new Set<string>();
      const addName = (value: string) => {
        const clean = value.trim().slice(0, 40);
        if (clean) names.add(clean);
      };
      addName(speakerName);
      addName(recipientName);
      roster.members.forEach((member) => addName(member.name));

      const formData = new FormData();
      formData.append("file", draftAudio.file);
      formData.append("languageCode", spokenLanguage);
      formData.append("names", JSON.stringify([...names].slice(0, 24)));

      const response = await fetch("/api/dictate", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as {
        text?: string;
        transcript?: string;
        languageCode?: string | null;
        requestId?: string | null;
        corrections?: Array<{ heard: string; wrote: string }>;
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Dictate could not tidy that note (HTTP ${response.status}).`,
        );
      }

      const tidied = (data?.text ?? "").trim();
      const raw = (data?.transcript ?? "").trim();
      // Dictate falls back to the raw transcript when its clean-up step is
      // unavailable; either way the note is usable.
      const transcript = tidied || raw;
      if (!transcript) {
        throw new Error(
          "Dictate didn't catch any words in that clip. Try speaking a little longer.",
        );
      }

      const speaker =
        speakerName.trim().slice(0, 30) || `Voice note ${notes.length + 1}`;
      const languageCode =
        data?.languageCode ??
        (spokenLanguage !== "unknown" ? spokenLanguage : null);
      setNotes((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          speaker,
          transcript,
          languageCode,
          requestId: data?.requestId ?? null,
          dictated: true,
        },
      ]);
      clearDraftAudio();
      clearResult();
    } catch (err) {
      setComposerError(
        err instanceof Error
          ? err.message
          : "Could not tidy that note. Please try again.",
      );
    } finally {
      setIsTidyingNote(false);
    }
  }

  /**
   * Third way to add context: upload a prescription, lab report or notice
   * (image or PDF). Server-side Document AI (Sarvam Vision) parses it into
   * text, which joins the digest as a note so 105B can include what the
   * document actually says.
   */
  async function handleDocumentUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || isBusy || isRecording) return;

    setComposerError(null);
    if (notesFull) {
      setComposerError(
        `You have ${MAX_NOTES} notes in this digest. Remove one to add another.`,
      );
      return;
    }
    if (file.size === 0) {
      setComposerError("That document file is empty. Choose another photo or PDF.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setComposerError("That document is larger than 10 MB. Use a smaller photo or PDF.");
      return;
    }

    setIsReadingDocument(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("languageCode", spokenLanguage);

      const response = await fetch("/api/document", {
        method: "POST",
        body: formData,
      });
      const data = (await response.json().catch(() => null)) as {
        text?: string;
        jobId?: string;
        language?: string | null;
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Document AI could not read that document (HTTP ${response.status}).`,
        );
      }

      const text = (data?.text ?? "").trim();
      if (!text) {
        throw new Error(
          "Document AI didn't find readable text in that file. Try a sharper photo.",
        );
      }

      setNotes((previous) => [
        ...previous,
        {
          id: crypto.randomUUID(),
          speaker: file.name.replace(/\.[^.]+$/, "").slice(0, 30) || "Family document",
          transcript: text,
          languageCode:
            data?.language && getLanguage(data.language)
              ? data.language
              : spokenLanguage !== "unknown"
                ? spokenLanguage
                : null,
          requestId: data?.jobId ?? null,
          document: true,
        },
      ]);
      clearResult();
    } catch (err) {
      setComposerError(
        err instanceof Error
          ? err.message
          : "Could not read that document. Please try again.",
      );
    } finally {
      setIsReadingDocument(false);
    }
  }

  function removeNote(id: string) {
    if (isBusy || isRecording) return;
    setNotes((previous) => previous.filter((note) => note.id !== id));
    clearResult();
  }

  async function speakDigest(nextDigest: DigestResult) {
    setIsSpeaking(true);
    setAudioError(null);
    if (resultAudioUrlRef.current) {
      URL.revokeObjectURL(resultAudioUrlRef.current);
      resultAudioUrlRef.current = null;
    }
    setAudio(null);

    try {
      const response = await fetch("/api/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: nextDigest.scriptLocalized,
          languageCode: nextDigest.scriptLanguageCode,
        }),
      });
      const data = (await response.json().catch(() => null)) as {
        audioBase64?: string;
        mimeType?: string;
        speaker?: string;
        requestId?: string | null;
        error?: string;
      } | null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Bulbul could not voice the digest (HTTP ${response.status}).`,
        );
      }
      if (!data?.audioBase64) {
        throw new Error("Bulbul returned no audio. Please try again.");
      }

      const mimeType = data.mimeType || "audio/wav";
      const url = URL.createObjectURL(base64ToBlob(data.audioBase64, mimeType));
      resultAudioUrlRef.current = url;
      setAudio({
        url,
        mimeType,
        requestId: data.requestId ?? null,
        speaker: data.speaker ?? null,
      });
    } catch (err) {
      setAudioError(
        err instanceof Error
          ? err.message
          : "Bulbul could not voice the digest. Please try again.",
      );
    } finally {
      setIsSpeaking(false);
    }
  }

  async function handleCreateDigest() {
    if (notes.length === 0 || isBusy || isRecording) return;

    setIsDigesting(true);
    setError(null);
    setAudioError(null);
    setShowEnglish(false);
    setCopied(false);
    if (resultAudioUrlRef.current) {
      URL.revokeObjectURL(resultAudioUrlRef.current);
      resultAudioUrlRef.current = null;
    }
    setAudio(null);

    const listenerName = recipientName.trim();
    const familyName = roster.familyName.trim();
    const senderLanguageCode = pickSenderLanguage(notes, roster);

    let nextDigest: DigestResult | null = null;
    try {
      const response = await fetch("/api/digest", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          recipientName: listenerName,
          recipientLanguage,
          familyName,
          notes: notes.map((note) => ({
            speaker: note.speaker,
            text: note.transcript,
            languageCode: note.languageCode,
          })),
        }),
      });
      const data = (await response.json().catch(() => null)) as
        | DigestApiResponse
        | null;

      if (!response.ok) {
        throw new Error(
          data?.error ||
            `Sarvam 105B could not make the digest (HTTP ${response.status}).`,
        );
      }
      if (!data || typeof data.scriptLocalized !== "string") {
        throw new Error("The server returned an empty digest. Please try again.");
      }

      const entry: DigestResult = {
        id: makeId(),
        createdAt: new Date().toISOString(),
        recipientName: listenerName,
        familyName,
        title: data.title || "A family update",
        digest: data.digest || "",
        highlights: Array.isArray(data.highlights) ? data.highlights : [],
        questions: Array.isArray(data.questions) ? data.questions : [],
        scriptEnglish: data.scriptEnglish || data.scriptLocalized,
        scriptLocalized: data.scriptLocalized,
        scriptLanguageCode: data.scriptLanguageCode,
        languageCode: data.languageCode,
        languageLabel: data.languageLabel,
        languageNativeLabel: data.languageNativeLabel,
        translated: data.translated === true,
        translateWarning: data.translateWarning ?? null,
        triage: data.triage ?? null,
        chatRequestId: data.chatRequestId ?? null,
        translateRequestId: data.translateRequestId ?? null,
        replies: [],
        senderLanguageCode,
      };
      nextDigest = entry;
      setDigest(entry);
      writeDigests([entry, ...savedDigests].slice(0, MAX_SAVED_DIGESTS));
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not create the digest. Please try again.",
      );
    } finally {
      setIsDigesting(false);
    }

    if (nextDigest) await speakDigest(nextDigest);
  }

  function handleRetryVoice() {
    if (!digest || isSpeaking) return;
    void speakDigest(digest);
  }

  async function shareDigest() {
    if (!digest) return;
    const shareText = `${digest.title}\n\n${digest.scriptLocalized}\n\n— Made with Awaaz`;
    try {
      if (typeof navigator.share === "function") {
        await navigator.share({ title: digest.title, text: shareText });
        return;
      }
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Share sheet was cancelled, or clipboard is unavailable.
    }
  }

  return (
    <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-stone-500">
            Family digest studio
          </p>
          <h2 className="mt-1 font-display text-3xl font-normal leading-tight tracking-[-0.01em] text-stone-950 sm:text-4xl">
            Build today&apos;s family digest
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {sampleLoaded ? (
            <span className="inline-flex items-center rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-800">
              Sample family loaded
            </span>
          ) : null}
          <span className="inline-flex items-center gap-1.5 rounded-md border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            8 Sarvam APIs
          </span>
        </div>
      </div>

      {notes.length === 0 ? (
        <div className="mt-5 flex flex-col gap-3 rounded-xl border border-stone-200 bg-stone-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-medium text-stone-900">
              No notes yet. Try the Pujari family example.
            </p>
            <p className="mt-0.5 max-w-xl text-xs leading-relaxed text-stone-600">
              One tap fills the family circle with Amma and Chinni&apos;s notes
              (Telugu and Kannada) and Nannamma as the listener — no microphone
              needed. Then press{" "}
              <span className="font-medium text-stone-800">
                Create digest &amp; voice note
              </span>
              .
            </p>
          </div>
          <button
            type="button"
            onClick={handleLoadSampleFamily}
            disabled={isBusy || isRecording}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg bg-indigo-700 px-4 py-2.5 text-xs font-medium text-white transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 focus-visible:ring-offset-2 focus-visible:ring-offset-stone-50 disabled:cursor-not-allowed disabled:bg-stone-300"
          >
            Try the sample family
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
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      ) : null}

      <FamilyCircle
        roster={roster}
        pendingInvite={pendingInvite}
        speakerName={speakerName}
        spokenLanguage={spokenLanguage}
        recipientName={recipientName}
        recipientLanguage={recipientLanguage}
        disabled={isBusy || isRecording}
        onFamilyNameChange={handleFamilyNameChange}
        onAddMember={handleAddMember}
        onRemoveMember={handleRemoveMember}
        onSpeakAs={handleSpeakAs}
        onListenAs={handleListenAs}
        onAcceptInvite={handleAcceptInvite}
        onDismissInvite={handleDismissInvite}
      />

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.02fr_1fr]">
        {/* LEFT: collect notes + choose listener */}
        <div className="flex flex-col">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
              1 · Add voice notes from the family
            </p>
            <span className="rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
              {notes.length}/{MAX_NOTES}
            </span>
          </div>

          <div className="mt-3 rounded-2xl border border-stone-200 bg-stone-50/80 p-4 sm:p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
                  Who is speaking?
                </span>
                <input
                  type="text"
                  value={speakerName}
                  onChange={(event) => setSpeakerName(event.target.value)}
                  maxLength={30}
                  placeholder="e.g. Mummy, Papa, Didi"
                  disabled={isRecording || isAddingNote || isTidyingNote}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
                  They speak in
                </span>
                <select
                  value={spokenLanguage}
                  onChange={(event) => setSpokenLanguage(event.target.value)}
                  disabled={isRecording || isAddingNote || isTidyingNote}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500"
                >
                  {NOTE_LANGUAGE_OPTIONS.map((option) => (
                    <option key={option.code} value={option.code}>
                      {option.code === "unknown"
                        ? option.label
                        : `${option.label} (${option.nativeLabel})`}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="mt-4 flex items-start gap-3.5">
              <button
                type="button"
                onClick={isRecording ? stopRecording : startRecording}
                disabled={isAddingNote || isTidyingNote || isDigesting || isSpeaking || notesFull}
                aria-label={isRecording ? "Stop recording" : "Start recording a voice note"}
                className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-white shadow-lg transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-50 ${
                  isRecording
                    ? "bg-red-600 hover:bg-red-700 focus-visible:ring-red-200"
                    : "bg-indigo-700 hover:bg-indigo-800 focus-visible:ring-indigo-200"
                }`}
              >
                {isRecording ? <StopIcon /> : <MicIcon />}
              </button>

              <div className="min-w-0 pt-1">
                {isRecording ? (
                  <>
                    <p className="text-sm font-medium text-stone-900">
                      Listening… speak naturally
                    </p>
                    <p className="mt-1 flex items-center gap-2 text-sm text-stone-600">
                      <span className="relative flex h-2 w-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-400 opacity-75" />
                        <span className="relative inline-flex h-2 w-2 rounded-full bg-red-500" />
                      </span>
                      {formatTime(elapsed)} / {formatTime(MAX_SECONDS)}
                    </p>
                  </>
                ) : draftAudio ? (
                  <>
                    <p className="text-sm font-medium text-stone-900">
                      Note recorded. Add it below.
                    </p>
                    <p className="mt-0.5 truncate text-xs text-stone-500">
                      {draftAudio.file.name}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-sm font-medium text-stone-900">
                      {notesFull
                        ? "This digest has all its notes."
                        : "Tap to record a voice note"}
                    </p>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600">
                      Up to 30 seconds, in any of 10 Indian languages or English.
                      Saaras turns it into English for the digest.
                    </p>
                  </>
                )}
              </div>
            </div>

            {draftAudio ? (
              <div className="mt-3">
                <audio
                  key={draftAudio.url}
                  controls
                  src={draftAudio.url}
                  className="w-full"
                />
                <button
                  type="button"
                  onClick={() => {
                    clearDraftAudio();
                    setComposerError(null);
                  }}
                  className="mt-2 text-xs font-medium text-stone-500 underline-offset-2 hover:text-stone-800 hover:underline"
                >
                  Discard this recording
                </button>
              </div>
            ) : null}

            <div className="mt-3 flex flex-wrap items-center gap-3">
              <label
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 shadow-sm transition hover:border-stone-400 hover:bg-stone-50 focus-within:ring-2 focus-within:ring-indigo-200 ${
                  isRecording || isAddingNote || isTidyingNote || isDigesting || isSpeaking || notesFull
                    ? "cursor-not-allowed opacity-50"
                    : ""
                }`}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-4 w-4"
                  aria-hidden="true"
                >
                  <path d="M12 16V4" />
                  <path d="m7 9 5-5 5 5" />
                  <path d="M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
                </svg>
                Upload audio file
                <input
                  type="file"
                  accept="audio/*"
                  className="sr-only"
                  onChange={handleFileChange}
                  disabled={
                    isRecording || isAddingNote || isTidyingNote || isDigesting || isSpeaking || notesFull
                  }
                />
              </label>
              <span className="text-xs text-stone-500">
                WAV, MP3, M4A, WebM, OGG
              </span>
            </div>

            {composerError ? (
              <div
                role="alert"
                className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-800"
              >
                {composerError}
              </div>
            ) : null}

            <button
              type="button"
              onClick={handleAddNote}
              disabled={
                !draftAudio ||
                isAddingNote ||
                isTidyingNote ||
                isRecording ||
                isDigesting ||
                isSpeaking ||
                notesFull
              }
              className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-stone-300 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
            >
              {isAddingNote ? (
                <>
                  <Spinner />
                  Saaras is listening &amp; translating…
                </>
              ) : (
                "Add this note to the digest"
              )}
            </button>
            <button
              type="button"
              onClick={handleAddTidyNote}
              disabled={
                !draftAudio ||
                isAddingNote ||
                isTidyingNote ||
                isRecording ||
                isDigesting ||
                isSpeaking ||
                notesFull
              }
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl border border-teal-300 bg-teal-50 px-4 py-3 text-sm font-semibold text-teal-900 shadow-sm transition hover:bg-teal-100 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-teal-200 disabled:cursor-not-allowed disabled:border-stone-200 disabled:bg-stone-100 disabled:text-stone-400"
            >
              {isTidyingNote ? (
                <>
                  <Spinner />
                  Dictate is tidying this note in its own language…
                </>
              ) : (
                "Tidy in original language · Dictate"
              )}
            </button>
            <p className="mt-2 text-[11px] leading-relaxed text-stone-500">
              Prefer the family&apos;s own words? Dictate cleans up the clip
              (names, punctuation, fillers) and keeps the note in its original
              language instead of translating it.
            </p>

            <div className="mt-3 rounded-xl border border-orange-200 bg-orange-50/70 p-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold text-orange-900">
                  Prescription, lab report or notice?
                </p>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-orange-800 ring-1 ring-orange-200">
                  Document AI
                </span>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-stone-600">
                Upload a photo or PDF. Sarvam Document AI reads it into text
                and adds it as a note, so 105B can include what the document
                actually says.
              </p>
              <label
                className={`mt-2 inline-flex cursor-pointer items-center gap-2 rounded-lg border border-orange-300 bg-white px-3 py-2 text-xs font-medium text-orange-900 shadow-sm transition hover:bg-orange-50 focus-within:ring-2 focus-within:ring-orange-200 ${
                  isReadingDocument ||
                  isAddingNote ||
                  isTidyingNote ||
                  isRecording ||
                  isDigesting ||
                  isSpeaking ||
                  notesFull
                    ? "cursor-not-allowed opacity-50"
                    : ""
                }`}
              >
                {isReadingDocument ? (
                  <>
                    <Spinner />
                    Document AI is reading it…
                  </>
                ) : (
                  "Upload document (image or PDF)"
                )}
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  className="sr-only"
                  onChange={handleDocumentUpload}
                  disabled={
                    isReadingDocument ||
                    isAddingNote ||
                    isTidyingNote ||
                    isRecording ||
                    isDigesting ||
                    isSpeaking ||
                    notesFull
                  }
                />
              </label>
            </div>

            <div className="mt-3 rounded-xl border border-stone-200 bg-white p-3">
              <label
                htmlFor="typed-note"
                className="text-xs font-semibold text-stone-900"
              >
                Or type a note
              </label>
              <p className="mt-0.5 text-[11px] leading-relaxed text-stone-500">
                Paste a WhatsApp message or type an update — it joins the digest
                as{" "}
                <span className="font-medium text-stone-700">
                  {speakerName.trim() || `Family note ${notes.length + 1}`}
                </span>
                {spokenLanguage !== "unknown"
                  ? ` (${getLanguageLabel(spokenLanguage)})`
                  : ""}
                .
              </p>
              <textarea
                id="typed-note"
                rows={2}
                value={typedNote}
                onChange={(event) =>
                  setTypedNote(event.target.value.slice(0, 1800))
                }
                maxLength={1800}
                placeholder="e.g. Reached Bengaluru safely. Will call after dinner."
                disabled={isBusy || isRecording || notesFull}
                className="mt-2 w-full resize-y rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-50 disabled:text-stone-500"
              />
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] text-stone-400">
                  {typedNote.trim().length}/1800 characters
                </span>
                <button
                  type="button"
                  onClick={handleAddTypedNote}
                  disabled={
                    !typedNote.trim() || isBusy || isRecording || notesFull
                  }
                  className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-300 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
                >
                  Add typed note
                </button>
              </div>
            </div>
          </div>

          {notes.length > 0 ? (
            <div className="mt-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-medium text-stone-500">
                  {notes.length} {notes.length === 1 ? "note" : "notes"} ready
                  {notes.some((note) => note.sample)
                    ? " · sample family loaded — press Create digest & voice note"
                    : ""}
                </p>
                <button
                  type="button"
                  onClick={handleClearNotes}
                  disabled={isBusy || isRecording}
                  className="rounded-md px-1.5 py-0.5 text-[11px] font-semibold text-stone-500 underline-offset-2 transition hover:text-stone-800 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Clear all notes
                </button>
              </div>
              <ul className="mt-2.5 space-y-2.5">
                {notes.map((note, index) => (
                  <li
                    key={note.id}
                    className="flex items-start gap-3 rounded-2xl border border-stone-200 bg-white p-3.5 shadow-sm"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-700">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-semibold text-stone-900">
                          {note.speaker}
                        </p>
                        {note.sample ? (
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-medium text-indigo-900">
                            Sample · from{" "}
                            {note.languageCode
                              ? getLanguageLabel(note.languageCode)
                              : "family"}{" "}
                            voice note
                          </span>
                        ) : note.dictated ? (
                          <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-medium text-teal-900">
                            Dictate · tidied{" "}
                            {note.languageCode
                              ? getLanguageLabel(note.languageCode)
                              : "native note"}
                          </span>
                        ) : note.document ? (
                          <span className="rounded-full bg-orange-100 px-2 py-0.5 text-[11px] font-medium text-orange-900">
                            Document AI · parsed
                          </span>
                        ) : note.typed ? (
                          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[11px] font-medium text-stone-700">
                            Typed note
                            {note.languageCode
                              ? ` · ${getLanguageLabel(note.languageCode)}`
                              : ""}
                          </span>
                        ) : note.languageCode ? (
                          <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-900">
                            {getLanguageLabel(note.languageCode)} → English
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-1 text-sm leading-relaxed text-stone-700">
                        {note.transcript}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeNote(note.id)}
                      disabled={isBusy || isRecording}
                      aria-label={`Remove ${note.speaker}'s note`}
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
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mt-4 rounded-2xl border border-dashed border-stone-300 bg-white/60 px-4 py-5 text-center">
              <p className="text-sm font-medium text-stone-600">
                Your notes will appear here.
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs leading-relaxed text-stone-500">
                Record or upload a voice note, tidy one with Dictate, read a
                document, or type a note above. New here? Use the sample family
                at the top of the studio.
              </p>
            </div>
          )}

          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
              2 · Who is listening?
            </p>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
                  Their name (optional)
                </span>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(event) => setRecipientName(event.target.value)}
                  maxLength={30}
                  placeholder="e.g. Dadi, Amma, Nana"
                  disabled={isDigesting || isSpeaking}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition placeholder:text-stone-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-50"
                />
              </label>
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-[0.12em] text-stone-500">
                  They hear it in
                </span>
                <select
                  value={recipientLanguage}
                  onChange={(event) => {
                    setRecipientLanguage(event.target.value);
                    clearResult();
                  }}
                  disabled={isDigesting || isSpeaking}
                  className="mt-1.5 w-full rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-sm text-stone-900 shadow-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-50"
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
            </div>
          </div>

          <button
            type="button"
            onClick={handleCreateDigest}
            disabled={
              notes.length === 0 ||
              isDigesting ||
              isSpeaking ||
              isAddingNote ||
              isTidyingNote ||
              isRecording
            }
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200 disabled:cursor-not-allowed disabled:bg-stone-300 disabled:text-stone-500"
          >
            {isDigesting ? (
              <>
                <Spinner />
                Prism + 105B + Mayura are making the digest…
              </>
            ) : isSpeaking ? (
              <>
                <Spinner />
                Bulbul is voicing it in {selectedLanguage?.nativeLabel ?? "your language"}…
              </>
            ) : (
              "Create digest & voice note"
            )}
          </button>

          {error ? (
            <div
              role="alert"
              className="mt-3 rounded-xl border border-red-200 bg-red-50 p-3.5 text-sm leading-relaxed text-red-800"
            >
              {error}
            </div>
          ) : null}

          <p className="mt-3 text-xs leading-relaxed text-stone-500">
            Saaras → Prism → 105B → Mayura → Bulbul, with Dictate to tidy notes
            in their own language, Document AI to read a prescription or notice
            into a note, and Token Factory (EmbeddingGemma 2) to search saved
            digests. Notes and audio are never stored on the server; your
            family circle and saved digests stay in this browser.
          </p>
        </div>

        {/* RIGHT: digest + spoken audio */}
        <div
          ref={resultPanelRef}
          className="flex min-h-[28rem] flex-col rounded-2xl border border-stone-200 bg-white p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
              The family digest
            </p>
            {digest ? (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-medium text-amber-900">
                {digest.languageNativeLabel} · {digest.languageLabel}
              </span>
            ) : null}
          </div>

          <div className="mt-4 flex flex-1 flex-col" aria-live="polite">
            {isDigesting ? (
              <div role="status" className="space-y-3">
                <div className="h-5 w-2/3 animate-pulse rounded bg-stone-100" />
                <div className="h-4 w-11/12 animate-pulse rounded bg-stone-100" />
                <div className="h-4 w-4/5 animate-pulse rounded bg-stone-100" />
                <div className="h-4 w-3/5 animate-pulse rounded bg-stone-100" />
                <p className="pt-2 text-sm text-stone-500">
                  Sarvam Prism is reading the room while Sarvam 105B weaves the
                  notes into one warm update…
                </p>
                <p className="text-xs text-stone-400">
                  Then Mayura translates it for {recipientDisplay}.
                </p>
              </div>
            ) : digest ? (
              <>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-semibold tracking-tight text-stone-900">
                    {digest.title}
                  </h3>
                </div>
                <p className="mt-1 text-xs text-stone-500">
                  For {digestRecipient}
                  {digest.familyName.trim()
                    ? ` · from ${digest.familyName.trim()}`
                    : ""}
                </p>

                {digest.triage ? (
                  <div
                    className="mt-2.5 flex flex-wrap items-center gap-1.5 text-[11px]"
                    title="Sarvam Prism read the notes before 105B wrote the digest. Probabilities are calibrated, not certain."
                  >
                    <span className="inline-flex items-center gap-1 rounded-full bg-fuchsia-50 px-2.5 py-1 font-semibold text-fuchsia-900 ring-1 ring-inset ring-fuchsia-200">
                      <span className="h-1.5 w-1.5 rounded-full bg-fuchsia-500" />
                      Prism read: {digest.triage.toneLabel}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-1 font-semibold ${
                        digest.triage.urgent
                          ? "bg-red-100 text-red-800"
                          : "bg-stone-100 text-stone-700"
                      }`}
                    >
                      {digest.triage.urgent ? "Urgent" : "Not urgent"} ·{" "}
                      {Math.round(digest.triage.urgentProbability * 100)}%
                    </span>
                    <span className="rounded-full bg-stone-100 px-2.5 py-1 font-medium text-stone-700">
                      Care: {digest.triage.careLabel} ({digest.triage.careScore.toFixed(1)}/
                      {digest.triage.careMax})
                    </span>
                  </div>
                ) : null}

                <p
                  lang={digest.scriptLanguageCode}
                  className="mt-3 whitespace-pre-wrap text-lg leading-relaxed text-stone-800"
                >
                  {digest.scriptLocalized}
                </p>

                {digest.translateWarning ? (
                  <p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-900">
                    {digest.translateWarning}
                  </p>
                ) : null}

                {digest.translated ? (
                  <div className="mt-4">
                    <button
                      type="button"
                      onClick={() => setShowEnglish((visible) => !visible)}
                      className="text-xs font-semibold text-indigo-700 underline-offset-2 hover:text-indigo-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
                    >
                      {showEnglish ? "Hide English version" : "Show English version"}
                    </button>
                    {showEnglish ? (
                      <div className="mt-2.5 space-y-2 rounded-xl border border-stone-200 bg-stone-50 p-3.5 text-sm leading-relaxed text-stone-700">
                        <p>{digest.digest}</p>
                        {digest.highlights.length > 0 ? (
                          <ul className="list-disc space-y-1 pl-4">
                            {digest.highlights.map((highlight, index) => (
                              <li key={index}>{highlight}</li>
                            ))}
                          </ul>
                        ) : null}
                        {digest.questions.length > 0 ? (
                          <div>
                            <p className="font-semibold text-stone-800">
                              Questions to ask next
                            </p>
                            <ul className="list-disc space-y-1 pl-4">
                              {digest.questions.map((question, index) => (
                                <li key={index}>{question}</li>
                              ))}
                            </ul>
                          </div>
                        ) : null}
                      </div>
                    ) : null}
                  </div>
                ) : null}

                <div className="mt-5 rounded-2xl border border-stone-200 bg-stone-50/80 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold uppercase tracking-[0.16em] text-stone-500">
                      Voice note · Bulbul v4 Flash
                    </p>
                    {audio ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                        Ready
                      </span>
                    ) : null}
                  </div>

                  {isSpeaking ? (
                    <p className="mt-3 flex items-center gap-2 text-sm text-stone-600">
                      <Spinner />
                      Bulbul is voicing it in {digest.languageLabel}…
                    </p>
                  ) : audio ? (
                    <>
                      <audio
                        key={audio.url}
                        src={audio.url}
                        controls
                        autoPlay
                        className="mt-3 w-full"
                      />
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <a
                          href={audio.url}
                          download={`awaaz-digest-${digest.languageCode}.wav`}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-700 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
                        >
                          Download WAV
                        </a>
                        <button
                          type="button"
                          onClick={handleRetryVoice}
                          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 shadow-sm transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
                        >
                          Regenerate voice
                        </button>
                        <button
                          type="button"
                          onClick={shareDigest}
                          className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 shadow-sm transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
                        >
                          {copied ? "Copied!" : "Share digest"}
                        </button>
                      </div>
                    </>
                  ) : audioError ? (
                    <>
                      <p
                        role="alert"
                        className="mt-2 rounded-xl border border-red-200 bg-red-50 p-3 text-sm leading-relaxed text-red-800"
                      >
                        {audioError}
                      </p>
                      <button
                        type="button"
                        onClick={handleRetryVoice}
                        className="mt-3 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-700 shadow-sm transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
                      >
                        Try voice again
                      </button>
                    </>
                  ) : (
                    <p className="mt-2 text-sm text-stone-500">
                      The voice note will appear here.
                    </p>
                  )}
                </div>

                <VoiceReplyPanel
                  key={digest.id}
                  digest={digest}
                  replies={digest.replies}
                  disabled={isBusy || isRecording}
                  onReplySaved={handleReplySaved}
                />

                <p className="mt-4 text-[11px] leading-relaxed text-stone-400">
                  Saaras v4 → Sarvam Prism → Sarvam 105B → Mayura → Bulbul v4 Flash
                  {digest.chatRequestId
                    ? ` · 105B request: ${digest.chatRequestId}`
                    : ""}
                </p>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center py-10 text-center text-stone-400">
                <WaveIcon />
                <p className="mt-3 text-sm">
                  Your digest will appear here — in{" "}
                  {selectedLanguage?.nativeLabel ?? "their language"} and out
                  loud.
                </p>
                <p className="mt-1 text-xs">
                  Add voice notes on the left, then press Create. After that,{" "}
                  {digestRecipient} can reply by voice.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <SavedDigests
        digests={savedDigests}
        activeId={digest?.id ?? null}
        busy={isBusy || isRecording}
        onOpen={handleOpenSaved}
        onDelete={handleDeleteSaved}
      />
    </section>
  );
}
