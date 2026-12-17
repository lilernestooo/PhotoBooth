import { useCallback, useEffect, useRef, useState } from "react";
import { recordPose } from "./recordPose";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const DELAYS = [3, 5, 10];

export default function Camera({ shots, frameWidth = 4, frameHeight = 3, onComplete }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const reqRef = useRef(0);
  const cancelRef = useRef(false);
  const recorderRef = useRef(null);

  const [status, setStatus] = useState("starting"); // starting | ready | error
  const [facing, setFacing] = useState("user");
  const [delay, setDelay] = useState(3);
  const [count, setCount] = useState(null);
  const [flash, setFlash] = useState(false);
  const [running, setRunning] = useState(false);
  const [taken, setTaken] = useState([]);

  const ratio = frameWidth / frameHeight;

  const stopCamera = useCallback(() => {
    reqRef.current += 1;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }, []);

  const startCamera = useCallback(async () => {
    stopCamera();
    const id = reqRef.current;
    setStatus("starting");
    try {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("unsupported");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1280 }, height: { ideal: 960 } },
        audio: false,
      });
      if (id !== reqRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setStatus("ready");
    } catch {
      if (id === reqRef.current) setStatus("error");
    }
  }, [facing, stopCamera]);

  useEffect(() => {
    cancelRef.current = false;
    startCamera();
    return () => {
      cancelRef.current = true;
      recorderRef.current?.stop();
      stopCamera();
    };
  }, [startCamera, stopCamera]);

  // Crops the middle of the video to the frame shape, the same area the preview shows
  const grabFrame = () =>
    new Promise((resolve) => {
      const v = videoRef.current;
      const sw = Math.min(v.videoWidth, v.videoHeight * ratio);
      const sh = sw / ratio;
      const sx = (v.videoWidth - sw) / 2;
      const sy = (v.videoHeight - sh) / 2;
      const scale = Math.min(1, 1280 / sw);
      const c = document.createElement("canvas");
      c.width = Math.round(sw * scale);
      c.height = Math.round(sh * scale);
      const ctx = c.getContext("2d");
      if (facing === "user") {
        ctx.translate(c.width, 0);
        ctx.scale(-1, 1); // mirror so the photo matches the preview
      }
      ctx.drawImage(v, sx, sy, sw, sh, 0, 0, c.width, c.height);
      c.toBlob((blob) => resolve(URL.createObjectURL(blob)), "image/jpeg", 0.92);
    });

  const run = async () => {
    if (running || status !== "ready") return;
    setRunning(true);
    setTaken([]);
    const urls = [];
    const clips = []; // one posing clip per photo
    for (let i = 0; i < shots; i++) {
      recorderRef.current = recordPose(videoRef.current, ratio, facing === "user");
      for (let s = delay; s > 0; s--) {
        if (cancelRef.current) return;
        setCount(s);
        await sleep(1000);
      }
      if (cancelRef.current) return;
      setCount(null);
      setFlash(true);
      urls.push(await grabFrame());
      clips.push((await recorderRef.current?.stop()) ?? null);
      setTaken([...urls]);
      setTimeout(() => setFlash(false), 150);
      await sleep(600);
    }
    if (cancelRef.current) return;
    setRunning(false);
    onComplete(urls, clips.every(Boolean) ? clips : null);
  };

  return (
    <div className="space-y-4">
      <div
        className="relative mx-auto overflow-hidden rounded-3xl border border-burgundy-700 bg-black shadow-2xl shadow-burgundy-900/50"
        style={{
          width: `min(100%, ${70 * ratio}dvh)`,
          aspectRatio: `${frameWidth} / ${frameHeight}`,
        }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: facing === "user" ? "scaleX(-1)" : "none" }}
        />

        {status !== "ready" && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 overflow-y-auto bg-ink-900 p-4 text-center">
            {status === "starting" ? (
              <p className="text-burgundy-200">Starting camera…</p>
            ) : (
              <>
                <p className="font-display text-xl text-burgundy-100">Camera unavailable</p>
                <p className="max-w-xs text-sm text-burgundy-200/80">
                  Allow camera access in your browser settings, then try again. You can also upload
                  photos instead.
                </p>
                <button
                  type="button"
                  onClick={startCamera}
                  className="rounded-full bg-burgundy-500 px-5 py-2 text-sm font-bold text-burgundy-100 hover:bg-burgundy-400"
                >
                  Try again
                </button>
              </>
            )}
          </div>
        )}

        {count !== null && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/30">
            <span
              key={count}
              className="countdown-pop font-display text-8xl font-extrabold text-burgundy-100 drop-shadow-lg sm:text-9xl"
            >
              {count}
            </span>
          </div>
        )}

        <div
          className={`pointer-events-none absolute inset-0 bg-white transition-opacity duration-150 ${
            flash ? "opacity-90" : "opacity-0"
          }`}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Countdown length"
        >
          <span className="text-sm text-burgundy-200/80">Timer</span>
          {DELAYS.map((d) => (
            <button
              key={d}
              type="button"
              disabled={running}
              onClick={() => setDelay(d)}
              className={`rounded-full px-3 py-1.5 text-sm font-semibold transition disabled:opacity-50 ${
                delay === d
                  ? "bg-burgundy-500 text-burgundy-100"
                  : "bg-ink-700 text-burgundy-200 hover:bg-ink-600"
              }`}
            >
              {d}s
            </button>
          ))}
        </div>
        <button
          type="button"
          disabled={running}
          onClick={() => setFacing((f) => (f === "user" ? "environment" : "user"))}
          className="rounded-full bg-ink-700 px-4 py-1.5 text-sm font-semibold text-burgundy-200 hover:bg-ink-600 disabled:opacity-50"
        >
          Flip camera
        </button>
      </div>

      <button
        type="button"
        onClick={run}
        disabled={running || status !== "ready"}
        className="w-full rounded-full bg-burgundy-500 py-4 font-display text-lg font-extrabold text-burgundy-100 shadow-lg shadow-burgundy-900/60 transition hover:bg-burgundy-400 disabled:cursor-not-allowed disabled:opacity-50"
      >
        {running
          ? `Photo ${Math.min(taken.length + 1, shots)} of ${shots}`
          : `Take ${shots} ${shots === 1 ? "photo" : "photos"}`}
      </button>

      <div className="flex justify-center gap-2">
        {Array.from({ length: shots }, (_, i) => (
          <div
            key={i}
            className="min-w-0 max-w-28 flex-1 overflow-hidden rounded-lg border border-burgundy-800 bg-ink-800"
            style={{ aspectRatio: `${frameWidth} / ${frameHeight}` }}
          >
            {taken[i] && (
              <img src={taken[i]} alt={`Photo ${i + 1}`} className="h-full w-full object-cover" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}