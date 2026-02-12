"use client";

import { useState, useEffect, useRef } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "@/components/LanguageProvider";
import examsEn from "@/data/exams.json";
import examsEs from "@/data/exams-es.json";

const STORAGE_KEY = "voice-time";

function getStoredTime(examId: string): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return 0;
    const map = JSON.parse(raw);
    return map[examId] ?? 0;
  } catch {
    return 0;
  }
}

function storeTime(examId: string, time: number) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    map[examId] = time;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
  } catch { /* ignore */ }
}

function formatTime(s: number): string {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = Math.floor(s % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export default function VoicePage() {
  const params = useParams();
  const examId = params.id as string;
  const { locale, t } = useLanguage();

  const allExams = locale === "es" && examsEs.length > 0 ? examsEs : examsEn;
  const exam = allExams.find((e) => e.id === examId);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [ready, setReady] = useState(false);

  const audioSrc = `/audio/${examId}/full.mp3`;

  // Restore saved position
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onLoaded = () => {
      setDuration(audio.duration);
      const saved = getStoredTime(examId);
      if (saved > 0 && saved < audio.duration) {
        audio.currentTime = saved;
      }
      setReady(true);
    };

    audio.addEventListener("loadedmetadata", onLoaded);
    return () => audio.removeEventListener("loadedmetadata", onLoaded);
  }, [examId]);

  // Track time + save position
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const onTime = () => {
      setCurrentTime(audio.currentTime);
      // Save every 5 seconds
      if (Math.floor(audio.currentTime) % 5 === 0) {
        storeTime(examId, audio.currentTime);
      }
    };
    const onEnded = () => {
      setPlaying(false);
      storeTime(examId, 0);
    };

    audio.addEventListener("timeupdate", onTime);
    audio.addEventListener("ended", onEnded);
    return () => {
      audio.removeEventListener("timeupdate", onTime);
      audio.removeEventListener("ended", onEnded);
    };
  }, [examId]);

  // Media Session API for lock screen
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: exam?.title ?? "Insurance Exam",
      artist: "TX Insurance Exam Prep",
      album: "Voice Study",
    });

    navigator.mediaSession.setActionHandler("play", () => {
      audioRef.current?.play();
      setPlaying(true);
    });
    navigator.mediaSession.setActionHandler("pause", () => {
      audioRef.current?.pause();
      setPlaying(false);
    });
    navigator.mediaSession.setActionHandler("seekbackward", () => {
      if (audioRef.current) audioRef.current.currentTime -= 15;
    });
    navigator.mediaSession.setActionHandler("seekforward", () => {
      if (audioRef.current) audioRef.current.currentTime += 30;
    });
  }, [exam?.title]);

  // Speed
  useEffect(() => {
    if (audioRef.current) audioRef.current.playbackRate = speed;
  }, [speed]);

  const togglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      storeTime(examId, audio.currentTime);
      setPlaying(false);
    } else {
      audio.play();
      setPlaying(true);
    }
  };

  const skip = (sec: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = Math.max(0, audioRef.current.currentTime + sec);
    }
  };

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const speeds = [1, 1.25, 1.5, 2];
  const cycleSpeed = () => {
    const idx = speeds.indexOf(speed);
    setSpeed(speeds[(idx + 1) % speeds.length]);
  };

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <p className="text-text-muted">{t.examNotFound}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text flex flex-col">
      <audio ref={audioRef} src={audioSrc} preload="metadata" />

      {/* Header */}
      <div className="px-4 pt-4 pb-2">
        <Link href="/" className="text-primary text-sm font-semibold">
          &larr; {t.backToExams}
        </Link>
      </div>

      {/* Title */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="w-32 h-32 rounded-full bg-primary/10 flex items-center justify-center mb-6">
          <span className="text-5xl">&#127911;</span>
        </div>
        <h1 className="text-xl font-bold mb-1">{t.voiceMode}</h1>
        <p className="text-sm text-text-muted">
          {exam.title.replace(/^(Pearson Vue - |Exam \d+: )/, "")}
        </p>
        <p className="text-xs text-text-muted mt-2">
          {ready ? `${formatTime(currentTime)} / ${formatTime(duration)}` : "Loading..."}
        </p>
      </div>

      {/* Controls */}
      <div className="border-t border-border bg-card px-4 pt-4 pb-8">
        {/* Seek bar */}
        <div className="mb-5 px-2">
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={1}
            value={currentTime}
            onChange={onSeek}
            className="w-full h-2 rounded-full appearance-none bg-muted-bg accent-primary"
          />
          <div className="flex justify-between text-xs text-text-muted mt-1">
            <span>{formatTime(currentTime)}</span>
            <span>-{formatTime(Math.max(0, duration - currentTime))}</span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex items-center justify-center gap-5">
          {/* Speed */}
          <button
            onClick={cycleSpeed}
            className="w-12 h-12 rounded-full bg-muted-bg flex items-center justify-center text-xs font-bold text-text-muted"
          >
            {speed}x
          </button>

          {/* -15s */}
          <button
            onClick={() => skip(-15)}
            className="w-12 h-12 rounded-full bg-muted-bg flex items-center justify-center text-xs font-bold text-text-muted"
          >
            -15
          </button>

          {/* Play / Pause */}
          <button
            onClick={togglePlay}
            className="w-16 h-16 rounded-full bg-primary text-white flex items-center justify-center text-2xl shadow-lg active:scale-95 transition-transform"
          >
            {playing ? "\u23F8" : "\u25B6"}
          </button>

          {/* +30s */}
          <button
            onClick={() => skip(30)}
            className="w-12 h-12 rounded-full bg-muted-bg flex items-center justify-center text-xs font-bold text-text-muted"
          >
            +30
          </button>

          {/* Restart */}
          <button
            onClick={() => { if (audioRef.current) audioRef.current.currentTime = 0; }}
            className="w-12 h-12 rounded-full bg-muted-bg flex items-center justify-center text-xs font-bold text-text-muted"
          >
            0:00
          </button>
        </div>
      </div>
    </div>
  );
}
