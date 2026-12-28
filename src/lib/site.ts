/**
 * Shared product facts for every page: links, the eight-product pipeline,
 * the Pujari family sample and the 2:52 demo chapters. Keeping them in one
 * place means the landing page, /demo and the studio never drift apart.
 */

export const SITE_URL = "https://awaaz-chi-dun.vercel.app";
export const REPO_URL = "https://github.com/Ajay-Pujari/awaaz";

export const DEMO_VIDEO_URL = "/demo/awaaz-demo.mp4";
export const DEMO_SRT_URL = "/demo/awaaz-demo.srt";
export const DEMO_POSTER_URL = "/demo/awaaz-demo-poster.png";
export const DEMO_DURATION_LABEL = "2:52";

export const SITE_NAME = "Awaaz — Family Voice Bridge";
export const SITE_DESCRIPTION =
  "Turn everyday voice notes into one warm family digest — translated and spoken aloud in the listener's own language, with a voice reply that travels back. Eight Sarvam products, ten Indian languages + English.";
export const SITE_SHORT_DESCRIPTION =
  "Voice notes in, one warm voice digest out — in the listener's own language. 8 Sarvam products, 10 Indian languages + English.";

export const TRACK_LABEL = "Sarvam AI Year-End Hackathon · Call Family More";

export type PipelineStep = {
  /** Two-digit step number, e.g. "01". */
  step: string;
  product: string;
  /** Short verb used in the studio's compact pipeline strip, e.g. "Listens". */
  role: string;
  title: string;
  body: string;
  /** Tailwind text colour for the product label. */
  tone: string;
  /** Tailwind background colour for the step dot. */
  dot: string;
};

export const PIPELINE_STEPS: readonly PipelineStep[] = [
  {
    step: "01",
    product: "Saaras v4",
    role: "Listens",
    title: "Listens in their language",
    body: "Each family member records a voice note the way they speak at home. Saaras turns it into English for the digest.",
    tone: "text-emerald-700",
    dot: "bg-emerald-500",
  },
  {
    step: "02",
    product: "Sarvam Prism",
    role: "Triages",
    title: "Reads the room first",
    body: "Before a word is written, Prism weighs how urgent the notes are, the tone of the news, and how much care the listener needs.",
    tone: "text-fuchsia-700",
    dot: "bg-fuchsia-500",
  },
  {
    step: "03",
    product: "Sarvam 105B",
    role: "Digests",
    title: "Weaves one warm digest",
    body: "Sarvam 105B reads every note and writes one short, caring family update — plus questions to ask next.",
    tone: "text-indigo-700",
    dot: "bg-indigo-500",
  },
  {
    step: "04",
    product: "Mayura",
    role: "Translates",
    title: "Translates for the listener",
    body: "The digest is translated into the language the listener hears best — written in its own native script.",
    tone: "text-amber-700",
    dot: "bg-amber-500",
  },
  {
    step: "05",
    product: "Bulbul v4 Flash",
    role: "Speaks",
    title: "Speaks it aloud",
    body: "Bulbul reads the digest in a warm, natural voice, so grandparents can simply press play and listen.",
    tone: "text-rose-700",
    dot: "bg-rose-500",
  },
  {
    step: "06",
    product: "Dictate",
    role: "Tidies",
    title: "Tidies notes in their own language",
    body: "Prefer the family's exact words? Dictate cleans up a voice note in its original language — fillers out, punctuation in, family names spelled your way.",
    tone: "text-teal-700",
    dot: "bg-teal-500",
  },
  {
    step: "07",
    product: "Token Factory",
    role: "Recalls",
    title: "Finds any past digest by meaning",
    body: "EmbeddingGemma 2 on Token Factory turns saved digests into vectors, so \"Ask your archive\" finds the update you half-remember in plain words.",
    tone: "text-sky-700",
    dot: "bg-sky-500",
  },
  {
    step: "08",
    product: "Document AI",
    role: "Reads",
    title: "Reads a prescription or notice",
    body: "Upload a photo or PDF of a prescription, lab report or school notice. Sarvam Document AI parses it into text and adds it as a note for 105B.",
    tone: "text-orange-700",
    dot: "bg-orange-500",
  },
];

/**
 * The family from the 2:52 demo. Notes are already in English, exactly as
 * Saaras returns them, so the sample skips recording and goes straight to 105B.
 */
export const SAMPLE_FAMILY = {
  familyName: "Pujari family",
  speaker: { name: "Amma", languageCode: "te-IN" },
  recipient: { name: "Nannamma", languageCode: "te-IN" },
  members: [
    { name: "Amma", languageCode: "te-IN" },
    { name: "Chinni", languageCode: "kn-IN" },
    { name: "Nannamma", languageCode: "te-IN" },
  ],
  notes: [
    {
      speaker: "Amma",
      languageCode: "te-IN",
      transcript:
        "I am fine. Rohan got very good marks in today's exam. Don't forget your medicines. We will come tomorrow afternoon.",
    },
    {
      speaker: "Chinni",
      languageCode: "kn-IN",
      transcript:
        "Grandma, I came to a new house today. Everything is good here. I will send you a photo tomorrow. Eat well.",
    },
  ],
} as const;

/** Chapter markers for the 2:52 live demo (timestamps match awaaz-demo.srt). */
export const DEMO_CHAPTERS = [
  {
    time: "0:00",
    title: "Meet the Pujari family",
    body: "Amma and Nannamma speak Telugu; Chinni speaks Kannada. One tap on the family circle fills the studio.",
  },
  {
    time: "0:14",
    title: "Amma sends a Telugu note",
    body: "Saaras v4 hears her voice and turns it into English — Rohan's exam marks, medicines, tomorrow's visit.",
  },
  {
    time: "0:38",
    title: "Chinni sends a Kannada note",
    body: "He reached a new house today and will send a photo tomorrow. Both notes now join one digest.",
  },
  {
    time: "0:59",
    title: "Prism reads the room",
    body: "Is anything urgent, what is the tone, how much care is needed? Then 105B writes, Mayura translates into Telugu, Bulbul speaks.",
  },
  {
    time: "1:35",
    title: "Nannamma hears her Telugu digest",
    body: "One warm digest in native Telugu script, read aloud by Bulbul v4 Flash, with questions to ask next.",
  },
  {
    time: "2:16",
    title: "Nannamma replies by voice",
    body: "She answers in Telugu. Saaras carries it to English, Mayura turns it into Kannada, Bulbul voices it for Chinni.",
  },
  {
    time: "2:36",
    title: "Saved for replay",
    body: "The digest and her Kannada reply stay in the browser, ready to replay whenever the family misses each other.",
  },
] as const;

/** What actually ran during the recorded take. */
export const DEMO_ARTIFACTS = [
  "3 live Saaras v4 calls (Amma's note, Chinni's note, Nannamma's reply)",
  "1 Prism-triaged Sarvam 105B digest (Good news · Not urgent · care 0.9/2)",
  "2 Mayura translations (digest → Telugu, reply → Kannada)",
  "2 Bulbul v4 Flash voices (Telugu digest, Kannada reply)",
  "1 saved digest + 1 saved Kannada reply in the browser",
] as const;
