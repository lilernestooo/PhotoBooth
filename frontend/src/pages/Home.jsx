import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";

const FRAME_TONES = [
  "from-burgundy-300 to-burgundy-600",
  "from-burgundy-200 to-burgundy-500",
  "from-burgundy-400 to-burgundy-800",
  "from-burgundy-100 to-burgundy-400",
];

function HeroStrip() {
  return (
    <div
      className="mx-auto w-32 rotate-[4deg] rounded-md bg-burgundy-500 p-2.5 shadow-2xl shadow-black/70 min-[400px]:w-40 sm:w-56 sm:rotate-[5deg] sm:p-3"
      aria-hidden="true"
    >
      <div className="space-y-2">
        {FRAME_TONES.map((tone, i) => (
          <div key={i} className={`aspect-[4/3] rounded-md bg-gradient-to-br ${tone}`} />
        ))}
      </div>
      <p className="pb-1 pt-3 text-center font-display text-xs italic text-burgundy-100 sm:text-sm">
        After dark
      </p>
    </div>
  );
}

const FEATURES = [
  {
    title: "Pick your frame",
    body: "Strips, a film reel, a grid or a polaroid. Change the colors, caption and corners to make it yours.",
  },
  {
    title: "Edit the look",
    body: "Presets like Burgundy and Noir, plus sliders for brightness, warmth, contrast and more.",
  },
  {
    title: "Keep it private",
    body: "Everything happens in your browser. Photos never leave your device, and you download the result as a PNG.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 py-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-12 md:py-24">
          <div className="min-w-0">
            <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-burgundy-100 sm:text-6xl lg:text-7xl">
              Pose. Print.
              <br />
              <span className="font-semibold italic text-burgundy-300">Keep the memories.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-burgundy-200/90 sm:mt-6 sm:text-lg">
              A photobooth that lives in your browser. Snap a few frames, dress them up, and save
              the strip to your phone or computer.
            </p>
            <div className="mt-8">
              <Link
                to="/booth"
                className="inline-block w-full rounded-full bg-burgundy-500 px-7 py-3.5 text-center font-bold text-burgundy-100 shadow-lg shadow-burgundy-900/60 transition hover:bg-burgundy-400 sm:w-auto"
              >
                Start the booth
              </Link>
            </div>
          </div>
          <div className="min-w-0 py-2">
            <HeroStrip />
          </div>
        </section>

        <section className="grid gap-4 pb-16 sm:pb-20 md:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="rounded-2xl border border-burgundy-800/70 bg-ink-800/80 p-5 sm:p-6">
              <h2 className="font-display text-xl font-semibold text-burgundy-100">{f.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-burgundy-200/80">{f.body}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}