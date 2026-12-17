import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Reveal from "../components/Reveal";
import homeLogo from "../assets/logo-booth.png";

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
          <Reveal key={i} delay={300 + i * 150}>
            <div className={`aspect-[4/3] rounded-md bg-gradient-to-br ${tone}`} />
          </Reveal>
        ))}
      </div>
      <p className="pb-1 pt-3 text-center font-display text-xs italic text-burgundy-100 sm:text-sm">
        Edit Own Caption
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
    body: "Everything happens in your browser. Photos and videos never leave your device unless you share them.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 sm:px-6">
        <section className="grid grid-cols-[minmax(0,1fr)] items-center gap-10 py-6 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:gap-12 md:py-8">
          <div className="min-w-0 text-center md:text-left">
            <Reveal>
            <img
            src={homeLogo}
            alt="lilernestooo Photobooth"
            className="mx-auto mb-4 h-auto w-64 max-w-full sm:w-80 md:mx-0"
                />
              <h1 className="font-display text-4xl font-extrabold leading-[1.08] tracking-tight text-burgundy-100 sm:text-6xl lg:text-7xl">
                Pose. Print.
                <br />
                <span className="font-semibold italic text-burgundy-300">Keep the memories.</span>
              </h1>
            </Reveal>
            <Reveal delay={150}>
              <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-burgundy-200/90 sm:mt-6 sm:text-lg md:mx-0">
                A photobooth that lives in your browser. Snap a few frames, dress them up, and save
                the strip to your phone or computer.
              </p>
            </Reveal>
            <Reveal delay={300} className="mt-8">
              <Link
                to="/booth"
                className="inline-block w-full rounded-full bg-burgundy-500 px-7 py-3.5 text-center font-bold text-burgundy-100 shadow-lg shadow-burgundy-900/60 transition hover:bg-burgundy-400 sm:w-auto"
              >
                Start the booth
              </Link>
            </Reveal>
          </div>
          <Reveal delay={200} className="py-2">
            <HeroStrip />
          </Reveal>
        </section>

        <section className="grid gap-4 pb-16 sm:pb-20 md:grid-cols-3">
          {FEATURES.map((f, i) => (
            <Reveal key={f.title} delay={i * 150}>
              <div className="h-full rounded-2xl border border-burgundy-800/70 bg-ink-800/80 p-5 sm:p-6">
                <h2 className="font-display text-xl font-semibold text-burgundy-100">{f.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-burgundy-200/80">{f.body}</p>
              </div>
            </Reveal>
          ))}
        </section>
      </main>
    </div>
  );
}