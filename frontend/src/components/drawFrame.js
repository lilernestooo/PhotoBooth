// Draws one camera frame into a w x h canvas, cropped the same way as the preview (object-cover).
// 0.5x needs no special drawing: the frame already comes from the ultra wide lens.
export function drawFrame(ctx, video, w, h) {
  const vw = video.videoWidth;
  const vh = video.videoHeight;
  const cover = Math.max(w / vw, h / vh);
  const sw = w / cover;
  const sh = h / cover;
  ctx.drawImage(video, (vw - sw) / 2, (vh - sh) / 2, sw, sh, 0, 0, w, h);
}