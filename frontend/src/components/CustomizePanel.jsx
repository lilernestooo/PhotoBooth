import { COLOR_SWATCHES } from "./templates";

function ColorRow({ label, value, onChange }) {
  return (
    <div>
      <p className="mb-2 text-sm text-burgundy-200">{label}</p>
      <div className="flex flex-wrap items-center gap-2">
        {COLOR_SWATCHES.map((c) => (
          <button
            key={c.value}
            type="button"
            title={c.name}
            aria-label={`${label}: ${c.name}`}
            aria-pressed={value.toLowerCase() === c.value}
            onClick={() => onChange(c.value)}
            className={`h-9 w-9 rounded-full border transition ${
              value.toLowerCase() === c.value
                ? "border-burgundy-100 ring-2 ring-burgundy-300"
                : "border-burgundy-100/30 hover:border-burgundy-100"
            }`}
            style={{ background: c.value }}
          />
        ))}
        <label className="flex items-center gap-2 text-xs text-burgundy-200/70">
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`Custom ${label.toLowerCase()}`}
          />
          Custom
        </label>
      </div>
    </div>
  );
}

export default function CustomizePanel({ style, onChange }) {
  const set = (patch) => onChange({ ...style, ...patch });

  return (
    <div className="space-y-6">
      <label className="block">
        <span className="mb-2 block text-sm text-burgundy-200">Caption</span>
        <input
          type="text"
          value={style.caption}
          maxLength={32}
          onChange={(e) => set({ caption: e.target.value })}
          placeholder="Write something sweet"
          className="w-full rounded-xl border border-burgundy-700 bg-ink-900 px-4 py-3 text-burgundy-100 placeholder:text-burgundy-200/40 focus:border-burgundy-300 focus:outline-none"
        />
      </label>

      <label className="flex cursor-pointer items-center justify-between rounded-xl bg-ink-800 px-4 py-3">
        <span className="text-sm text-burgundy-100">Show today’s date</span>
        <input
          type="checkbox"
          checked={style.showDate}
          onChange={(e) => set({ showDate: e.target.checked })}
          className="h-5 w-5 accent-burgundy-300"
        />
      </label>

      <ColorRow label="Frame color" value={style.bg} onChange={(bg) => set({ bg })} />
      <ColorRow label="Text and details" value={style.text} onChange={(text) => set({ text })} />

      <label className="block">
        <span className="mb-1 flex justify-between text-sm text-burgundy-200">
          Rounded corners
          <span className="tabular-nums text-burgundy-200/60">{style.radius}</span>
        </span>
        <input
          type="range"
          min={0}
          max={48}
          step={1}
          value={style.radius}
          onChange={(e) => set({ radius: parseInt(e.target.value, 10) })}
          className="h-6 w-full cursor-pointer accent-burgundy-300"
        />
      </label>
    </div>
  );
}