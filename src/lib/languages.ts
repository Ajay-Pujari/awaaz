export type LanguageOption = {
  code: string;
  label: string;
  nativeLabel: string;
  /** Bulbul v4 Flash persona id used for this listener language. */
  speaker: string;
};

/**
 * 10 Indian languages + English (India).
 * Odia is `od-IN` for Saaras, Mayura and Bulbul.
 */
export const INDIAN_LANGUAGES: readonly LanguageOption[] = [
  { code: "hi-IN", label: "Hindi", nativeLabel: "हिन्दी", speaker: "aparna_hi_customer" },
  { code: "bn-IN", label: "Bengali", nativeLabel: "বাংলা", speaker: "roopa_bn_conversational" },
  { code: "mr-IN", label: "Marathi", nativeLabel: "मराठी", speaker: "ishita_mr_conversational" },
  { code: "te-IN", label: "Telugu", nativeLabel: "తెలుగు", speaker: "kavitha_te_narration" },
  { code: "ta-IN", label: "Tamil", nativeLabel: "தமிழ்", speaker: "gokul_ta_narration" },
  { code: "gu-IN", label: "Gujarati", nativeLabel: "ગુજરાતી", speaker: "bhavik_gu_conversation" },
  { code: "kn-IN", label: "Kannada", nativeLabel: "ಕನ್ನಡ", speaker: "chaitra_kn_narration" },
  { code: "ml-IN", label: "Malayalam", nativeLabel: "മലയാളം", speaker: "nimisha_ml_companion" },
  { code: "pa-IN", label: "Punjabi", nativeLabel: "ਪੰਜਾਬੀ", speaker: "harpreet_pa_narration" },
  { code: "od-IN", label: "Odia", nativeLabel: "ଓଡ଼ିଆ", speaker: "barsha_or_stories" },
];

export const ENGLISH_LANGUAGE: LanguageOption = {
  code: "en-IN",
  label: "English",
  nativeLabel: "English",
  speaker: "simran_en_customer",
};

/** Listener languages the digest can be translated and voiced into. */
export const RECIPIENT_LANGUAGES: readonly LanguageOption[] = [
  ...INDIAN_LANGUAGES,
  ENGLISH_LANGUAGE,
];

/** Languages a voice note can be spoken in. `unknown` lets Saaras auto-detect. */
export const NOTE_LANGUAGE_OPTIONS = [
  { code: "unknown", label: "Auto-detect language", nativeLabel: "Auto" },
  ...INDIAN_LANGUAGES.map(({ code, label, nativeLabel }) => ({
    code,
    label,
    nativeLabel,
  })),
  { code: "en-IN", label: "English (India)", nativeLabel: "English" },
] as const;

export const NOTE_LANGUAGE_CODES: readonly string[] = NOTE_LANGUAGE_OPTIONS.map(
  (language) => language.code,
);

export function getLanguage(code: string): LanguageOption | undefined {
  return RECIPIENT_LANGUAGES.find((language) => language.code === code);
}

export function getLanguageLabel(code: string | null | undefined): string {
  if (!code) return "Unknown";
  return getLanguage(code)?.label ?? code;
}
