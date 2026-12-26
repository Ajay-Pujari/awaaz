export type TriageTone = "good_news" | "care" | "plans" | "everyday";

/** Calibrated read from Sarvam Prism before 105B writes the digest. */
export type DigestTriage = {
  urgent: boolean;
  urgentProbability: number;
  tone: TriageTone;
  toneLabel: string;
  toneProbability: number;
  careScore: number;
  careLabel: string;
  careMax: number;
  model: string;
};

/** A listener's voice reply, carried into the family's language. */
export type SavedReply = {
  id: string;
  createdAt: string;
  replyEnglish: string;
  replyLocalized: string;
  scriptLanguageCode: string;
  detectedLanguageCode: string | null;
  detectedLanguageLabel: string;
  targetLanguageCode: string;
  targetLanguageLabel: string;
  targetLanguageNativeLabel: string;
  translated: boolean;
  translateWarning: string | null;
};

/** Everything needed to show, replay and save one family digest. */
export type DigestResult = {
  id: string;
  createdAt: string;
  recipientName: string;
  familyName: string;
  title: string;
  digest: string;
  highlights: string[];
  questions: string[];
  scriptEnglish: string;
  scriptLocalized: string;
  scriptLanguageCode: string;
  languageCode: string;
  languageLabel: string;
  languageNativeLabel: string;
  translated: boolean;
  translateWarning: string | null;
  triage: DigestTriage | null;
  chatRequestId: string | null;
  translateRequestId: string | null;
  replies: SavedReply[];
  /** Language the family who sent the notes speaks, used to aim a reply. */
  senderLanguageCode: string;
};

export type FamilyMember = {
  id: string;
  name: string;
  languageCode: string;
};

export type FamilyRoster = {
  familyName: string;
  members: FamilyMember[];
};
