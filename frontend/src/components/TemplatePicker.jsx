import { TEMPLATES, getCount, getLayout } from "./templates";

const PREVIEW_HEIGHT_REM = 8; // matches h-32

function MiniLayout({ t }) {
  const { width, height } = getLayout(t);
  const cellW = (width - t.padX * 2 - t.gap * (t.cols - 1)) / t.cols;
  const cellH = cellW * (t.cellH / t.cellW);

  return (
    <div className="flex h-32 w-full items-center justify-center" aria-hidden="true">
      {/* Width is capped by both the card and the preview height, so it never overflows or stretches */}
      <div
        className="relative overflow-hidden rounded-[3px] shadow-lg shadow-black/50"
        style={{
          width: `min(100%, ${(PREVIEW_HEIGHT_REM * width) / height}rem)`,
          aspectRatio: `${width} / ${height}`,
          background: t.bg,
        }}
      >
        {Array.from({ length: getCount(t) }, (_, i) => {
          const x = t.padX + (i % t.cols) * (cellW + t.gap);
          const y = t.padY + Math.floor(i / t.cols) * (cellH + t.gap);
          return (
            <span
              key={i}
              className="absolute rounded-[2px] opacity-40"
              style={{
                left: `${(x / width) * 100}%`,
                top: `${(y / height) * 100}%`,
                width: `${(cellW / width) * 100}%`,
                height: `${(cellH / height) * 100}%`,
                background: t.text,
              }}
            />
          );
        })}
      </div>
    </div>
  );
}

export default function TemplatePicker({
  selectedId,
  onSelect,
  compact = false,
  selectOnArrow = true,
}) {
  const selectedIndex = TEMPLATES.findIndex((t) => t.id === selectedId);
  const tabbableIndex = Math.max(selectedIndex, 0);

  function handleKeyDown(event, index) {
    const step = {
      ArrowRight: 1,
      ArrowDown: 1,
      ArrowLeft: -1,
      ArrowUp: -1,
    }[event.key];
    if (!step) return;

    event.preventDefault();
    const next = (index + step + TEMPLATES.length) % TEMPLATES.length;
    if (selectOnArrow) onSelect(TEMPLATES[next].id);
    event.currentTarget.parentElement.children[next].focus();
  }

  return (
    <div
      className={`grid w-full min-w-0 gap-2 sm:gap-3 ${
        compact ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 md:grid-cols-3 lg:grid-cols-6"
      }`}
      role="radiogroup"
      aria-label="Photo templates"
    >
      {TEMPLATES.map((t, index) => {
        const active = t.id === selectedId;
        const count = getCount(t);

        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            tabIndex={index === tabbableIndex ? 0 : -1}
            onClick={() => onSelect(t.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={`flex min-w-0 touch-manipulation flex-col rounded-2xl border p-2 text-left transition focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-burgundy-100 sm:p-3 ${
              active
                ? "border-burgundy-300 bg-ink-700 ring-2 ring-inset ring-burgundy-300/60"
                : "border-burgundy-800/70 bg-ink-800 hover:border-burgundy-500"
            }`}
          >
            <MiniLayout t={t} />
            <span className="mt-3 block w-full break-words text-sm font-bold text-burgundy-100">
              {t.name}
            </span>
            <span className="block w-full break-words text-xs text-burgundy-200/70">
              {count} {count === 1 ? "photo" : "photos"} · {t.desc}
            </span>
          </button>
        );
      })}
    </div>
  );
}