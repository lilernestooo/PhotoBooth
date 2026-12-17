import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";
import { applyColor, applyVignette, renderStrip } from "./renderStrip";
import { getCount, getLayout } from "./templates";
import { TYPES } from "./recordPose";

const FPS = 24;

function roundedPath(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// The photo strip, with each frame playing the pose that led to that photo
const StripVideo = forwardRef(function StripVideo(
  { clips, template: t, photos, filters, style, className = "" },
  ref,
) {
  const canvasRef = useRef(null);
  const playersRef = useRef([]);
  const sceneRef = useRef(null); // latest background and settings

  useEffect(() => {
    const players = clips.map((clip) => {
      const video = document.createElement("video");
      video.muted = true;
      video.loop = true;
      video.playsInline = true;
      video.src = URL.createObjectURL(clip);
      video.play().catch(() => {});
      return video;
    });
    playersRef.current = players;
    return () =>
      players.forEach((video) => {
        video.pause();
        URL.revokeObjectURL(video.src);
      });
  }, [clips]);

  useEffect(() => {
    const controller = new AbortController();
    const base = document.createElement("canvas");
    renderStrip(base, { template: t, photos, filters, style, signal: controller.signal })
      .then(() => {
        if (!controller.signal.aborted) sceneRef.current = { base, t, filters, style };
      })
      .catch(() => {});
    return () => controller.abort();
  }, [t, photos, filters, style]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const cell = document.createElement("canvas");
    const cellCtx = cell.getContext("2d", { willReadFrequently: true });
    let frame;
    let last = 0;

    const draw = (now) => {
      frame = requestAnimationFrame(draw);
      const scene = sceneRef.current;
      if (!scene || now - last < 1000 / FPS - 2) return;
      last = now;

      const { base, t, filters, style } = scene;
      const { width, height } = getLayout(t);
      const scale = Math.min(1, 1280 / Math.max(width, height));
      const outW = Math.round((width * scale) / 2) * 2;
      const outH = Math.round((height * scale) / 2) * 2;
      if (canvas.width !== outW || canvas.height !== outH) {
        canvas.width = outW;
        canvas.height = outH;
      }
      ctx.drawImage(base, 0, 0, outW, outH);

      const w = Math.round(t.cellW * scale);
      const h = Math.round(t.cellH * scale);
      if (cell.width !== w || cell.height !== h) {
        cell.width = w;
        cell.height = h;
      }
      const colorize = Object.entries(filters).some(
        ([key, value]) =>
          key !== "vignette" &&
          value !== (["brightness", "contrast", "saturation"].includes(key) ? 1 : 0),
      );

      for (let i = 0; i < getCount(t); i++) {
        const video = playersRef.current[i % playersRef.current.length];
        if (!video || video.readyState < 2) continue; // the still photo stays until ready

        const cover = Math.max(w / video.videoWidth, h / video.videoHeight);
        const sw = w / cover;
        const sh = h / cover;
        cellCtx.drawImage(
          video,
          (video.videoWidth - sw) / 2,
          (video.videoHeight - sh) / 2,
          sw,
          sh,
          0,
          0,
          w,
          h,
        );
        if (colorize) applyColor(cellCtx, w, h, filters);
        applyVignette(cellCtx, w, h, filters.vignette);

        const x = (t.padX + (i % t.cols) * (t.cellW + t.gap)) * scale;
        const y = (t.padY + Math.floor(i / t.cols) * (t.cellH + t.gap)) * scale;
        ctx.save();
        roundedPath(ctx, x, y, w, h, style.radius * scale);
        ctx.clip();
        ctx.drawImage(cell, x, y);
        ctx.restore();
      }
    };

    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, []);

  useImperativeHandle(ref, () => ({
    // Plays the poses from the start and saves the whole strip as one video
    async record() {
      const canvas = canvasRef.current;
      if (typeof MediaRecorder === "undefined" || !canvas.captureStream) {
        throw new Error("Recording is not supported");
      }
      const players = playersRef.current;
      players.forEach((video) => (video.currentTime = 0));
      await Promise.all(players.map((video) => video.play()));

      const stream = canvas.captureStream(FPS);
      const mimeType = TYPES.find((type) => MediaRecorder.isTypeSupported(type));
      const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
      const chunks = [];
      recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
      const stopped = new Promise((resolve, reject) => {
        recorder.onstop = resolve;
        recorder.onerror = reject;
      });
      const seconds = Math.max(...clips.map((clip) => clip.seconds || 3));
      recorder.start();
      setTimeout(() => recorder.state !== "inactive" && recorder.stop(), seconds * 1000);
      await stopped;
      stream.getTracks().forEach((track) => track.stop());
      if (!chunks.length) throw new Error("Recording failed");
      return new Blob(chunks, { type: recorder.mimeType || mimeType || "video/webm" });
    },
  }));

  return <canvas ref={canvasRef} className={className} aria-label="Video photo strip" />;
});

export default StripVideo;