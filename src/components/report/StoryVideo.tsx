"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { wantsLessMotion, watchVisible } from "@/components/ui/motion";
import type { Report } from "@/lib/engine";
import { drawStory, type Fonts, sceneAt, storyLength, storyScenes, VIDEO } from "@/lib/story-video";

/** The first format the browser can record. MP4 works everywhere, so we ask for it first. */
const FORMATS = [
  { type: "video/mp4;codecs=avc1.42E01F", file: "mp4" },
  { type: "video/mp4", file: "mp4" },
  { type: "video/webm;codecs=vp9", file: "webm" },
  { type: "video/webm", file: "webm" },
];

/**
 * The report as a short video with the reader's own numbers. The browser draws it, so there
 * is no video file to download, and the reader can save it as one to post it.
 */
export function StoryVideo({ report }: { report: Report }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const bar = useRef<HTMLOListElement>(null);
  const time = useRef(0);
  const isRecording = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [scene, setScene] = useState(0);
  const [recording, setRecording] = useState(false);
  const [message, setMessage] = useState("");
  const scenes = useMemo(() => storyScenes(report), [report]);
  const length = storyLength(scenes);

  // Plays while `playing` is true. Otherwise it draws one picture and rests.
  useEffect(() => {
    const el = canvas.current;
    const c = el?.getContext("2d");
    if (!el || !c) return;
    const fonts = pageFonts();
    let frame = 0;
    let last = performance.now();

    const show = () => {
      drawStory(c, scenes, time.current, fonts);
      const now = sceneAt(scenes, time.current);
      setScene(now.index); // React skips the render when the number is the same
      bar.current?.querySelectorAll<HTMLElement>("i").forEach((i, n) => {
        const part = n < now.index ? 1 : n > now.index ? 0 : now.t / (scenes[n]?.seconds ?? 1);
        i.style.transform = `scaleX(${Math.min(1, part)})`;
      });
    };
    const step = (t: number) => {
      time.current = Math.min(length, time.current + Math.min(t - last, 100) / 1000);
      last = t;
      show();
      if (time.current >= length) return setPlaying(false);
      frame = requestAnimationFrame(step);
    };

    if (playing) {
      frame = requestAnimationFrame((t) => {
        last = t;
        step(t);
      });
    } else {
      // Before the first play, show a full picture instead of an empty one.
      if (time.current === 0) time.current = 2.4;
      void document.fonts.ready.then(show);
    }
    return () => cancelAnimationFrame(frame);
  }, [playing, scenes, length]);

  // It starts by itself the first time it is on screen, and rests when the reader scrolls away.
  useEffect(() => {
    if (!canvas.current || wantsLessMotion()) return;
    let first = true;
    return watchVisible(canvas.current, (visible) => {
      if (visible && first) {
        first = false;
        time.current = 0;
        setPlaying(true);
      } else if (!visible && !isRecording.current) setPlaying(false);
    }, 0.6);
  }, []);

  function playFrom(seconds: number) {
    time.current = seconds;
    setPlaying(true);
  }
  function toggle() {
    if (!playing && time.current >= length - 0.05) return playFrom(0);
    setPlaying(!playing);
  }

  /** Plays the film once and records the canvas. It takes as long as the film. */
  function save() {
    const el = canvas.current;
    const format = typeof MediaRecorder === "undefined" ? undefined : FORMATS.find((f) => MediaRecorder.isTypeSupported(f.type));
    if (!el || !format) return setMessage("Your browser can't make videos. Please try Chrome or Edge on a computer.");
    const stream = el.captureStream(30);
    const recorder = new MediaRecorder(stream, { mimeType: format.type, videoBitsPerSecond: 6_000_000 });
    const parts: Blob[] = [];
    recorder.ondataavailable = (e) => parts.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      const link = document.createElement("a");
      link.href = URL.createObjectURL(new Blob(parts, { type: format.type }));
      link.download = `ai-bill-story.${format.file}`;
      link.click();
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
      isRecording.current = false;
      setRecording(false);
      setMessage("Your video is saved. You can post it on LinkedIn, X or WhatsApp.");
    };
    setMessage("Making your video. Please keep this page open.");
    isRecording.current = true;
    setRecording(true);
    recorder.start();
    playFrom(0);
    setTimeout(() => recorder.stop(), length * 1000 + 600);
  }

  const starts = scenes.map((_, i) => storyLength(scenes.slice(0, i)));
  return (
    <figure className="film">
      <div className="film-screen">
        <canvas ref={canvas} width={VIDEO.width} height={VIDEO.height} role="img" aria-label={scenes.map((s) => s.caption).join(" ")} />
        <button type="button" className="film-play" data-playing={playing} onClick={toggle} disabled={recording}>
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d={playing ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z"} /></svg>
          <span className="sr-only">{playing ? "Pause the video" : "Play the video"}</span>
        </button>
      </div>
      <ol ref={bar} className="film-scenes">
        {scenes.map((s, i) => (
          <li key={s.title}>
            <button type="button" onClick={() => playFrom(starts[i] ?? 0)} disabled={recording} aria-current={i === scene ? "step" : undefined}>
              <span aria-hidden="true"><i /></span>
              {s.title}
            </button>
          </li>
        ))}
      </ol>
      <figcaption>
        <span>{message || scenes[scene]?.caption}</span>
        <button type="button" onClick={save} disabled={recording}>{recording ? "Recording…" : "Save as video"}</button>
      </figcaption>
    </figure>
  );
}

/** A canvas can't read CSS variables, so we ask the page which fonts it uses. */
function pageFonts(): Fonts {
  const css = getComputedStyle(document.documentElement);
  return { serif: css.getPropertyValue("--font-caslon") || "Georgia, serif", sans: css.getPropertyValue("--font-hanken") || "sans-serif" };
}
