import { useEffect, useRef, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import JSZip from "jszip";
import Navbar from "../components/Navbar";
import StripPreview from "../components/StripPreview";
import FilterPanel from "../components/FilterPanel";
import CustomizePanel from "../components/CustomizePanel";
import TemplatePicker from "../components/TemplatePicker";
import { usePhotos } from "../components/photoStore";

const TABS = [
  { id: "filters", label: "Filters" },
  { id: "style", label: "Style" },
  { id: "template", label: "Template" },
];

export default function Editor() {
  const canvasRef = useRef(null);
  const [tab, setTab] = useState("filters");
  const [error, setError] = useState("");
  const {
    photos,
    video,
    template,
    templateId,
    setTemplate,
    filters,
    setFilters,
    style,
    setStyle,
  } = usePhotos();

  const [videoUrl, setVideoUrl] = useState("");

  useEffect(() => {
    if (!video) return setVideoUrl("");
    const url = URL.createObjectURL(video);
    setVideoUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [video]);

  const canShare = typeof navigator !== "undefined" && !!navigator.share;

  if (!photos.length) return <Navigate to="/booth" replace />;

  const getBlob = () =>
    new Promise((resolve, reject) => {
      const canvas = canvasRef.current;
      if (!canvas) return reject(new Error("Preview is not ready"));
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Export failed"))),
        "image/png"
      );
    });

  const saveBlob = (blob, ext = "png") => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `photobooth-${Date.now()}.${ext}`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const download = async () => {
    setError("");
    try {
      const strip = await getBlob();
      if (!video) return saveBlob(strip);
      const zip = new JSZip();
      zip.file("photo-strip.png", strip);
      zip.file(`posing-video.${video.type.includes("mp4") ? "mp4" : "webm"}`, video);
      saveBlob(await zip.generateAsync({ type: "blob" }), "zip");
    } catch {
      setError("Couldn’t save your photo. Please try again.");
    }
  };

  const share = async () => {
    setError("");
    let blob;
    try {
      blob = await getBlob();
      const file = new File([blob], "photobooth.png", { type: "image/png" });
      if (!navigator.canShare?.({ files: [file] })) return saveBlob(blob);
      await navigator.share({ files: [file], title: "My photobooth strip" });
    } catch (err) {
      if (err?.name === "AbortError") return; // share sheet was dismissed
      if (blob) saveBlob(blob);
      else setError("Couldn’t share your photo. Please try again.");
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar />

      <main className="mx-auto grid w-full max-w-6xl grid-cols-[minmax(0,1fr)] gap-6 px-3 py-5 sm:gap-8 sm:px-6 sm:py-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
        <section className="flex min-w-0 flex-col items-center gap-5 lg:sticky lg:top-24 lg:self-start">
          {/* Scales the canvas to fit the screen while keeping its proportions */}
          <div className="flex w-full min-w-0 justify-center [&>*]:min-w-0 [&>*]:max-w-full [&_canvas]:!h-auto [&_canvas]:!w-auto [&_canvas]:!max-h-[70dvh] [&_canvas]:!max-w-full lg:[&_canvas]:!max-h-[calc(100dvh-16rem)]">
            <StripPreview
              ref={canvasRef}
              template={template}
              photos={photos}
              filters={filters}
              style={style}
            />
          </div>

          <div className="flex w-full max-w-md flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={download}
              className="basis-full rounded-full bg-burgundy-500 px-6 py-3.5 font-bold text-burgundy-100 shadow-lg shadow-burgundy-900/60 transition hover:bg-burgundy-400 sm:flex-1 sm:basis-0"
            >
              {video ? "Download photo + video" : "Download PNG"}
            </button>
            {canShare && (
              <button
                type="button"
                onClick={share}
                className="flex-1 rounded-full bg-ink-700 px-6 py-3.5 font-bold text-burgundy-100 transition hover:bg-ink-600 sm:flex-none"
              >
                Share
              </button>
            )}
            <Link
              to="/booth"
              className="flex flex-1 items-center justify-center rounded-full border border-burgundy-700 px-6 py-3.5 text-center font-bold text-burgundy-200 transition hover:border-burgundy-300 sm:flex-none"
            >
              Retake
            </Link>
          </div>

          {videoUrl && (
            <video
              src={videoUrl}
              controls
              playsInline
              aria-label="Your posing video"
              className="max-h-[50dvh] w-full max-w-md rounded-2xl bg-black"
            />
          )}

          {error && (
            <p role="alert" className="text-center text-sm text-burgundy-200">
              {error}
            </p>
          )}
        </section>

        <aside className="min-w-0 self-start rounded-3xl border border-burgundy-800/70 bg-ink-800/80 p-3 sm:p-5">
          <div
            role="tablist"
            aria-label="Editor sections"
            className="mb-6 grid grid-cols-3 gap-1 rounded-full bg-ink-950 p-1"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                id={`tab-${t.id}`}
                aria-controls="editor-panel"
                aria-selected={tab === t.id}
                onClick={() => setTab(t.id)}
                className={`min-w-0 truncate rounded-full px-1 py-2.5 text-sm font-bold transition ${
                  tab === t.id
                    ? "bg-burgundy-500 text-burgundy-100"
                    : "text-burgundy-200 hover:text-burgundy-100"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div
            id="editor-panel"
            role="tabpanel"
            aria-labelledby={`tab-${tab}`}
            className="min-w-0"
          >
            {tab === "filters" && <FilterPanel filters={filters} onChange={setFilters} />}
            {tab === "style" && <CustomizePanel style={style} onChange={setStyle} />}
            {tab === "template" && (
              <div className="space-y-3">
                <p className="text-sm text-burgundy-200/80">
                  Switching templates reuses your photos. If a template needs more frames than
                  you have, photos repeat in order.
                </p>
                <TemplatePicker compact selectedId={templateId} onSelect={setTemplate} />
              </div>
            )}
          </div>
        </aside>
      </main>
    </div>
  );
}   