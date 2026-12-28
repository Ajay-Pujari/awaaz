import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import {
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_SHORT_DESCRIPTION,
  SITE_URL,
} from "@/lib/site";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: "%s",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Awaaz",
  keywords: [
    "Awaaz",
    "Sarvam AI",
    "Sarvam 105B",
    "Sarvam Prism",
    "Saaras",
    "Mayura",
    "Bulbul",
    "Dictate",
    "Token Factory",
    "Document AI",
    "Indian language voice notes",
    "family voice digest",
    "Call Family More",
  ],
  authors: [{ name: "Ajay Pujari", url: "https://github.com/Ajay-Pujari" }],
  creator: "Ajay Pujari",
  openGraph: {
    type: "website",
    url: SITE_URL,
    siteName: "Awaaz",
    title: "Awaaz — Voice notes in. One warm voice digest out.",
    description: SITE_SHORT_DESCRIPTION,
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Awaaz — Voice notes in. One warm voice digest out.",
    description: SITE_SHORT_DESCRIPTION,
  },
  icons: {
    apple: [
      {
        url: "/icons/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
  manifest: "/manifest.webmanifest",
  robots: {
    index: true,
    follow: true,
  },
  category: "productivity",
};

export const viewport: Viewport = {
  themeColor: "#4338ca",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${instrumentSerif.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
