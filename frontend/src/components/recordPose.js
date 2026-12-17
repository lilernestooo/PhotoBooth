export const TYPES = ["video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];

// Records what the preview shows (same crop and mirroring).
// Returns null if the browser can't record, so photos still work.
export function recordPose(video, ratio, mirrored) {
  if (typeof MediaRecorder === "undefined") return null;

  const sw = Math.min(video.videoWidth, video.videoHeight * ratio);
  const sh = sw / ratio;
  const sx = (video.videoWidth - sw) / 2;
  const sy = (video.videoHeight - sh) / 2;
  const scale = Math.min(1, 720 / sw);

  const canvas = document.createElement("canvas");
  canvas.width = Math.round((sw * scale) / 2) * 2; // encoders prefer even sizes
  canvas.height = Math.round((sh * scale) / 2) * 2;
  if (!canvas.captureStream) return null;

  const ctx = canvas.getContext("2d");
  if (mirrored) {
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
  }
  const draw = () => ctx.drawImage(video, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height);

  let timer;
  let stream;
  const release = () => {
    clearInterval(timer);
    stream?.getTracks().forEach((t) => t.stop());
  };

  try {
    draw();
    stream = canvas.captureStream(30);
    const mimeType = TYPES.find((t) => MediaRecorder.isTypeSupported(t));
    const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
    const chunks = [];
    recorder.ondataavailable = (e) => e.data.size && chunks.push(e.data);
    recorder.start(1000);
    const startedAt = performance.now();
    timer = setInterval(draw, 1000 / 30);

    return {
      stop: () =>
        new Promise((resolve) => {
          const done = () => {
            release();
            const type = recorder.mimeType || mimeType || "video/webm";
            if (!chunks.length) return resolve(null);
            const clip = new Blob(chunks, { type });
            clip.seconds = (performance.now() - startedAt) / 1000;
            resolve(clip);
          };
          if (recorder.state === "inactive") return done();
          recorder.onstop = done;
          recorder.stop();
        }),
    };
  } catch {
    release();
    return null;
  }
}