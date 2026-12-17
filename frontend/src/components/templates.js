// All frame sizes are in canvas pixels (the exported image size).

export const TEMPLATES = [
  {
    id: "classic-strip", name: "Classic strip", desc: "Four frames, top to bottom",
    cols: 1, rows: 4, cellW: 500, cellH: 375, padX: 40, padY: 40, gap: 24,
    footer: 130, radius: 10, bg: "#800020", text: "#f6dce1",
  },
  {
    id: "noir-film", name: "Noir film", desc: "Black reel with sprocket holes",
    cols: 1, rows: 4, cellW: 500, cellH: 375, padX: 72, padY: 44, gap: 28,
    footer: 130, radius: 4, film: true, bg: "#0a0506", text: "#e3a0ad",
  },
  {
    id: "rose-trio", name: "Rose trio", desc: "Three frames, light card",
    cols: 1, rows: 3, cellW: 500, cellH: 375, padX: 40, padY: 40, gap: 24,
    footer: 130, radius: 18, bg: "#f6dce1", text: "#560014",
  },
  {
    id: "duo-grid", name: "Grid of four", desc: "Two by two",
    cols: 2, rows: 2, cellW: 500, cellH: 375, padX: 40, padY: 40, gap: 24,
    footer: 130, radius: 12, bg: "#0e0708", text: "#e3a0ad",
  },
  {
    id: "polaroid", name: "Polaroid", desc: "One big square shot",
    cols: 1, rows: 1, cellW: 700, cellH: 700, padX: 50, padY: 50, gap: 0,
    footer: 190, radius: 4, bg: "#faf3f0", text: "#3d000e",
  },
  {
    id: "wide-triple", name: "Portrait row", desc: "Three tall frames, side by side",
    cols: 3, rows: 1, cellW: 400, cellH: 520, padX: 40, padY: 40, gap: 24,
    footer: 120, radius: 14, bg: "#560014", text: "#f6dce1",
  },
  {
    id: "double-take", name: "Double take", desc: "Two frames, stacked",
    cols: 1, rows: 2, cellW: 600, cellH: 450, padX: 40, padY: 40, gap: 24,
    footer: 140, radius: 14, bg: "#faf3f0", text: "#560014",
  },
  {
    id: "square-strip", name: "Square strip", desc: "Three square frames",
    cols: 1, rows: 3, cellW: 500, cellH: 500, padX: 40, padY: 40, gap: 24,
    footer: 130, radius: 8, bg: "#ffffff", text: "#3d000e",
  },
  {
    id: "six-grid", name: "Six pack", desc: "Two across, three down",
    cols: 2, rows: 3, cellW: 500, cellH: 375, padX: 40, padY: 40, gap: 24,
    footer: 140, radius: 10, bg: "#3d000e", text: "#f6dce1",
  },
  {
    id: "nine-grid", name: "Mini squares", desc: "Three by three",
    cols: 3, rows: 3, cellW: 400, cellH: 400, padX: 36, padY: 36, gap: 18,
    footer: 140, radius: 8, bg: "#f6dce1", text: "#560014",
  },
  {
    id: "postcard", name: "Postcard", desc: "One wide shot",
    cols: 1, rows: 1, cellW: 900, cellH: 600, padX: 40, padY: 40, gap: 0,
    footer: 160, radius: 6, bg: "#faf3f0", text: "#800020",
  },
  {
    id: "best-friends", name: "Side by side", desc: "Two tall frames",
    cols: 2, rows: 1, cellW: 500, cellH: 650, padX: 40, padY: 40, gap: 24,
    footer: 140, radius: 16, bg: "#800020", text: "#f6dce1",
  },
];

export const getCount = (t) => t.cols * t.rows;

export const getLayout = (t) => ({
  count: getCount(t),
  width: t.padX * 2 + t.cols * t.cellW + (t.cols - 1) * t.gap,
  height: t.padY * 2 + t.rows * t.cellH + (t.rows - 1) * t.gap + t.footer,
});

export const DEFAULT_FILTERS = {
  brightness: 1,
  contrast: 1,
  saturation: 1,
  warmth: 0,
  sepia: 0,
  grayscale: 0,
  wine: 0,
  vignette: 0,
};

export const FILTER_PRESETS = [
  { id: "normal", name: "Normal", values: {} },
  { id: "bw", name: "B&W", values: { grayscale: 1, contrast: 1.05 } },
  { id: "noir", name: "Noir", values: { grayscale: 1, contrast: 1.25, brightness: 0.95, vignette: 0.5 } },
  { id: "silver", name: "Silver", values: { grayscale: 1, brightness: 1.12, contrast: 0.9 } },
  { id: "sepia", name: "Sepia", values: { sepia: 1, contrast: 1.05 } },
  { id: "vintage", name: "Vintage", values: { sepia: 0.55, contrast: 1.1, saturation: 0.85, warmth: 0.3, vignette: 0.4 } },
  { id: "retro", name: "Retro", values: { sepia: 0.25, saturation: 1.25, warmth: 0.45, contrast: 0.95, vignette: 0.25 } },
  { id: "film", name: "Film", values: { contrast: 1.2, saturation: 0.8, warmth: 0.15, vignette: 0.35 } },
  { id: "fade", name: "Fade", values: { contrast: 0.8, brightness: 1.08, saturation: 0.75 } },
  { id: "soft", name: "Soft", values: { brightness: 1.12, contrast: 0.9, saturation: 0.95, warmth: 0.1 } },
  { id: "bright", name: "Bright", values: { brightness: 1.2, contrast: 1.05, saturation: 1.05 } },
  { id: "warm", name: "Warm", values: { warmth: 0.6, saturation: 1.1 } },
  { id: "cool", name: "Cool", values: { warmth: -0.6, contrast: 1.05 } },
  { id: "pop", name: "Pop", values: { saturation: 1.5, contrast: 1.1, brightness: 1.05 } },
  { id: "vivid", name: "Vivid", values: { saturation: 1.75, contrast: 1.2 } },
  { id: "drama", name: "Drama", values: { contrast: 1.45, saturation: 0.9, brightness: 0.95, vignette: 0.6 } },
  { id: "rose", name: "Rosé", values: { warmth: 0.2, saturation: 1.2, brightness: 1.08, wine: 0.25 } },
  { id: "burgundy", name: "Burgundy", values: { wine: 1, contrast: 1.1 } },
];

export const FILTER_CONTROLS = [
  { key: "brightness", label: "Brightness", min: 0.5, max: 1.5, step: 0.01 },
  { key: "contrast", label: "Contrast", min: 0.5, max: 1.6, step: 0.01 },
  { key: "saturation", label: "Saturation", min: 0, max: 2, step: 0.01 },
  { key: "warmth", label: "Warmth", min: -1, max: 1, step: 0.01 },
  { key: "sepia", label: "Sepia", min: 0, max: 1, step: 0.01 },
  { key: "grayscale", label: "Black & white", min: 0, max: 1, step: 0.01 },
  { key: "wine", label: "Burgundy tint", min: 0, max: 1, step: 0.01 },
  { key: "vignette", label: "Vignette", min: 0, max: 1, step: 0.01 },
];

export const COLOR_SWATCHES = [
  { name: "Burgundy", value: "#800020" },
  { name: "Wine", value: "#3d000e" },
  { name: "Black", value: "#0a0506" },
  { name: "Rose", value: "#f6dce1" },
  { name: "Cream", value: "#faf3f0" },
  { name: "White", value: "#ffffff" },
];