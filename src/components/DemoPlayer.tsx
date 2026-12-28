"use client";

import { useRef, useState } from "react";
import {
  DEMO_CHAPTERS,
  DEMO_POSTER_URL,
  DEMO_SRT_URL,
  DEMO_VIDEO_URL,
} from "@/lib/site";

function parseTimeStamp(stamp: string): number {
  const parts = stamp.split(":").map((part) => Number.parseInt(part, 10));
  if (parts.some((part) => Number.isNaN(part))) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

function chapterIndexAt(seconds: number): number {
  let index = 0;
  for (let i = 0; i < DEMO_CHAPTERS.length; i += 1) {
    if (seconds + 0.15 >= parseTimeStamp(DEMO_CHAPTERS[i].time)) index = i;
  }
  return index;
}

/**
 * The 2:52 live demo with clickable chapters and native WebVTT captions.
 * Chapter timestamps match public/demo/awaaz-demo.srt / .vtt.
 */
export default function DemoPlayer() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  function jumpTo(index: number) {
    const chapter = DEMO_CHAPTERS[index];
    if (!chapter) return;
    setActiveIndex(index);
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = parseTimeStamp(chapter.time) + 0.05;
    void video.play().catch(() => {
      // Autoplay can be declined; the frame still moves to the chapter.
    });
  }

  const activeChapter = DEMO_CHAPTERS[activeIndex] ?? DEMO_CHAPTERS[0];

  return (
    <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr] lg:items-start">
      <div>
        <div className="overflow-hidden rounded-xl border border-stone-800/80 bg-stone-950">
          <video
            ref={videoRef}
            className="aspect-video w-full"
            controls
            playsInline
            preload="metadata"
            poster={DEMO_POSTER_URL}
            onTimeUpdate={(event) =>
              setActiveIndex(chapterIndexAt(event.currentTarget.currentTime))
            }
            onSeeked={(event) =>
              setActiveIndex(chapterIndexAt(event.currentTarget.currentTime))
            }
          >
            <source src={DEMO_VIDEO_URL} type="video/mp4" />
            <track
              kind="captions"
              src="/demo/awaaz-demo.vtt"
              srcLang="en"
              label="English"
              default
            />
            Your browser cannot play this video.{" "}
            <a href={DEMO_VIDEO_URL} className="underline">
              Download the 2:52 demo
            </a>
            .
          </video>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-stone-600" aria-live="polite">
            <span className="font-semibold text-stone-800">
              {activeChapter.time}
            </span>{" "}
            · {activeChapter.title}
            <span className="hidden text-stone-400 sm:inline">
              {" "}
              — captions are on by default (CC button in the player).
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={DEMO_VIDEO_URL}
              download
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-sm transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
            >
              Download MP4
            </a>
            <a
              href={DEMO_SRT_URL}
              download
              className="rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 shadow-sm transition hover:bg-stone-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-200"
            >
              Captions (.srt)
            </a>
          </div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-indigo-700">
            Chapters
          </p>
          <span className="text-[11px] font-medium text-stone-500">
            Tap a chapter to jump
          </span>
        </div>
        <ol className="mt-3 space-y-1.5">
          {DEMO_CHAPTERS.map((chapter, index) => {
            const isActive = index === activeIndex;
            return (
              <li key={chapter.time}>
                <button
                  type="button"
                  onClick={() => jumpTo(index)}
                  aria-current={isActive ? "true" : undefined}
                  className={`flex w-full items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300 ${
                    isActive
                      ? "border-indigo-300 bg-indigo-50/80 shadow-sm"
                      : "border-transparent bg-white/50 hover:border-stone-200 hover:bg-white"
                  }`}
                >
                  <span
                    className={`mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-semibold tabular-nums ${
                      isActive
                        ? "bg-indigo-700 text-white"
                        : "bg-stone-100 text-stone-600"
                    }`}
                  >
                    {chapter.time}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-stone-900">
                      {chapter.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-stone-600">
                      {chapter.body}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
