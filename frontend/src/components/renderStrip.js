import { DEFAULT_FILTERS, getLayout } from "./templates";

const imageCache = new Map();

function loadImg(src) {
  if (!imageCache.has(src)) {
    imageCache.set(
      src,
      new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = reject;
        img.src = src;
      })
    );
  }
  return imageCache.get(src);
}

// Burgundy duotone stops: shadows -> burgundy -> blush highlights
const DARK = [12, 2, 6];
const MID = [128, 0, 32];
const LIGHT = [255, 226, 232];

// Pixel based so it behaves the same in every browser (ctx.filter is not in Safari).
export function applyColor(ctx, w, h, f) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  const { brightness, contrast, saturation, warmth, sepia, grayscale, wine } = f;

  for (let i = 0; i < d.length; i += 4) {
    let r = d[i] * brightness;
    let g = d[i + 1] * brightness;
    let b = d[i + 2] * brightness;

    r = (r - 128) * contrast + 128;
    g = (g - 128) * contrast + 128;
    b = (b - 128) * contrast + 128;

    let l = 0.299 * r + 0.587 * g + 0.114 * b;
    r = l + (r - l) * saturation;
    g = l + (g - l) * saturation;
    b = l + (b - l) * saturation;

    if (grayscale) {
      l = 0.299 * r + 0.587 * g + 0.114 * b;
      r += (l - r) * grayscale;
      g += (l - g) * grayscale;
      b += (l - b) * grayscale;
    }

    if (sepia) {
      const sr = 0.393 * r + 0.769 * g + 0.189 * b;
      const sg = 0.349 * r + 0.686 * g + 0.168 * b;
      const sb = 0.272 * r + 0.534 * g + 0.131 * b;
      r += (sr - r) * sepia;
      g += (sg - g) * sepia;
      b += (sb - b) * sepia;
    }

    if (warmth) {
      r += warmth * 28;
      b -= warmth * 28;
    }

    if (wine) {
      const t = Math.min(1, Math.max(0, (0.299 * r + 0.587 * g + 0.114 * b) / 255));
      let from, to, k;
      if (t < 0.55) {
        from = DARK;
        to = MID;
        k = t / 0.55;
      } else {
        from = MID;
        to = LIGHT;
        k = (t - 0.55) / 0.45;
      }
      r += (from[0] + (to[0] - from[0]) * k - r) * wine;
      g += (from[1] + (to[1] - from[1]) * k - g) * wine;
      b += (from[2] + (to[2] - from[2]) * k - b) * wine;
    }

    d[i] = r;
    d[i + 1] = g;
    d[i + 2] = b;
  }
  ctx.putImageData(img, 0, 0);
}

export function applyVignette(ctx, w, h, amount) {
  if (!amount) return;
  const g = ctx.createRadialGradient(
    w / 2,
    h / 2,
    Math.min(w, h) * 0.25,
    w / 2,
    h / 2,
    Math.max(w, h) * 0.7
  );
  g.addColorStop(0, "rgba(0,0,0,0)");
  g.addColorStop(1, `rgba(0,0,0,${amount * 0.8})`);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
}

function drawCover(ctx, img, w, h) {
  const scale = Math.max(w / img.width, h / img.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, 0, 0, w, h);
}

function roundedRect(ctx, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

const needsColor = (f) =>
  Object.keys(DEFAULT_FILTERS).some((k) => k !== "vignette" && f[k] !== DEFAULT_FILTERS[k]);

/**
 * Draws the finished strip onto `canvas`.
 * If there are fewer photos than frames, photos repeat in order.
 */
export async function renderStrip(canvas, { template: t, photos, filters, style, signal }) {
  if (!canvas || !photos.length) return;
  const { width, height, count } = getLayout(t);

  const imgs = await Promise.all(
    Array.from({ length: count }, (_, i) => loadImg(photos[i % photos.length]))
  );
  try {
    await Promise.all([
      document.fonts.load('italic 600 40px "Playfair Display"'),
      document.fonts.load("600 20px Manrope"),
    ]);
  } catch {
    /* fonts are optional, fall back to system fonts */
  }
  if (signal?.aborted) return;

  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = style.bg;
  ctx.fillRect(0, 0, width, height);

  // film sprocket holes
  if (t.film) {
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = style.text;
    const bottom = height - t.footer;
    for (let y = 26; y < bottom - 20; y += 56) {
      roundedRect(ctx, t.padX / 2 - 12, y, 24, 32, 6);
      ctx.fill();
      roundedRect(ctx, width - t.padX / 2 - 12, y, 24, 32, 6);
      ctx.fill();
    }
    ctx.restore();
  }

  const off = document.createElement("canvas");
  off.width = t.cellW;
  off.height = t.cellH;
  const octx = off.getContext("2d", { willReadFrequently: true });
  const colorize = needsColor(filters);

  imgs.forEach((img, i) => {
    const col = i % t.cols;
    const row = Math.floor(i / t.cols);
    const x = t.padX + col * (t.cellW + t.gap);
    const y = t.padY + row * (t.cellH + t.gap);

    drawCover(octx, img, t.cellW, t.cellH);
    if (colorize) applyColor(octx, t.cellW, t.cellH, filters);
    applyVignette(octx, t.cellW, t.cellH, filters.vignette);

    ctx.save();
    roundedRect(ctx, x, y, t.cellW, t.cellH, style.radius);
    ctx.clip();
    ctx.drawImage(off, x, y);
    ctx.restore();
  });

  // footer: caption + date
  const fy = height - t.footer;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = style.text;

  if (style.caption) {
    ctx.font = `italic 600 ${Math.round(t.footer * 0.36)}px "Playfair Display", Georgia, serif`;
    ctx.fillText(
      style.caption,
      width / 2,
      fy + t.footer * (style.showDate ? 0.4 : 0.5),
      width - t.padX * 2
    );
  }
  if (style.showDate) {
    ctx.globalAlpha = 0.7;
    ctx.font = `600 ${Math.round(t.footer * 0.15)}px Manrope, sans-serif`;
    const date = new Date().toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
    ctx.fillText(date, width / 2, fy + t.footer * (style.caption ? 0.77 : 0.5));
    ctx.globalAlpha = 1;
  }
}