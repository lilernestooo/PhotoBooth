import { DEFAULT_FILTERS, FILTER_CONTROLS, FILTER_PRESETS } from "./templates";

const sameAs = (filters, values) => {
  const target = { ...DEFAULT_FILTERS, ...values };
  return Object.keys(DEFAULT_FILTERS).every((k) => Math.abs(filters[k] - target[k]) < 0.001);
};

export default function FilterPanel({ filters, onChange }) {
  const setOne = (key, value) => onChange({ ...filters, [key]: value });

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-3 font-display text-lg font-semibold text-burgundy-100">Presets</h3>
        <div className="flex flex-wrap gap-2">
          {FILTER_PRESETS.map((p) => {
            const active = sameAs(filters, p.values);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onChange({ ...DEFAULT_FILTERS, ...p.values })}
                aria-pressed={active}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-burgundy-500 text-burgundy-100"
                    : "bg-ink-700 text-burgundy-200 hover:bg-ink-600"
                }`}
              >
                {p.name}
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <div className="mb-3 flex items-center justify-between">
          <h3 className="font-display text-lg font-semibold text-burgundy-100">Fine tune</h3>
          <button
            type="button"
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="text-sm font-semibold text-burgundy-300 hover:text-burgundy-200"
          >
            Reset
          </button>
        </div>
        <div className="space-y-4">
          {FILTER_CONTROLS.map((c) => (
            <label key={c.key} className="block">
              <span className="mb-1 flex justify-between text-sm text-burgundy-200">
                {c.label}
                <span className="tabular-nums text-burgundy-200/60">
                  {Math.round(filters[c.key] * 100)}
                </span>
              </span>
              <input
                type="range"
                min={c.min}
                max={c.max}
                step={c.step}
                value={filters[c.key]}
                onChange={(e) => setOne(c.key, parseFloat(e.target.value))}
                className="h-6 w-full cursor-pointer accent-burgundy-300"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}