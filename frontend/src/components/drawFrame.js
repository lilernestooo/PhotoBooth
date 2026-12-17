export const SIMULATED_SCALE = 0.75;

// Draws one camera frame into a w x h canvas, matching the preview.
// "simulated" shrinks the whole camera view over a soft background, for phones without 0.5x.
export function drawFrame(ctx, video, w, h, simulated) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const cover = Math.max(w / vw, h / vh);
  const sw = w / cover;
  const sh = h / cover;

  if (!simulated) {
    ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h);
    return;
  }

  // Blur by drawing very small and scaling up (works in Safari, unlike ctx.filter)
  const tiny = document.createElement("canvas");
  tiny.width = 32;
  tiny.height = Math.max(1, Math.round((32 * h) / w));
  tiny
    .getContext("2d")
    .drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, tiny.width, tiny.height);
  ctx.drawImage(tiny, 0, 0, w, h);

  const fit = Math.min(w / vw, h / vh) * SIMULATED_SCALE;
  ctx.drawImage(video, (w - vw * fit) / 2, (h - vh * fit) / 2, vw * fit, vh * fit);
}