"use client";

import { useEffect, useRef, useState } from "react";
import { pickSupportedMimeType } from "@/lib/audio-utils";

export type RecordedClip = {
  file: File;
  url: string;
};

type AudioRecorderOptions = {
  maxSeconds?: number;
  /** Called once a recording finishes with the clip and an object URL the caller owns. */
  onClip: (clip: RecordedClip) => void;
};

/**
 * Browser microphone recorder capped at `maxSeconds`.
 * The caller is responsible for revoking the object URL it receives.
 */
export function useAudioRecorder({
  maxSeconds = 30,
  onClip,
}: AudioRecorderOptions) {
  const [isRecording, setIsRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const secondsRef = useRef(0);
  const onClipRef = useRef(onClip);

  useEffect(() => {
    onClipRef.current = onClip;
  }, [onClip]);

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      const recorder = recorderRef.current;
      if (recorder && recorder.state !== "inactive") {
        recorder.onstop = null;
        recorder.onerror = null;
        recorder.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    };
  }, []);

  function stopRecording() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  async function startRecording() {
    setError(null);
    if (isRecording) return;

    if (
      typeof navigator === "undefined" ||
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError(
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
        setError("Something interrupted the recording. Please try again.");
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
          setError(
            "No audio was captured. Speak a little longer and try again.",
          );
          return;
        }

        const extension = type.includes("mp4")
          ? "m4a"
          : type.includes("ogg")
            ? "ogg"
            : "webm";
        const file = new File([blob], `voice-reply-${Date.now()}.${extension}`, {
          type,
        });
        onClipRef.current({ file, url: URL.createObjectURL(file) });
      };

      recorder.start(250);
      setIsRecording(true);
      setElapsed(0);
      secondsRef.current = 0;

      timerRef.current = setInterval(() => {
        secondsRef.current += 1;
        const next = secondsRef.current;
        setElapsed(next);
        if (next >= maxSeconds) {
          const active = recorderRef.current;
          if (active && active.state !== "inactive") active.stop();
        }
      }, 1000);
    } catch {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      setIsRecording(false);
      setError(
        "Microphone access was blocked. Allow mic permission in your browser, or upload an audio file instead.",
      );
    }
  }

  return {
    isRecording,
    elapsed,
    error,
    maxSeconds,
    startRecording,
    stopRecording,
    setError,
  };
}
