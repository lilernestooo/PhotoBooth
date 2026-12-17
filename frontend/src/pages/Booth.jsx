import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Reveal from "../components/Reveal";
import Camera from "../components/Camera";
import TemplatePicker from "../components/TemplatePicker";
import { usePhotos } from "../components/photoStore";
import { getCount } from "../components/templates";

export default function Booth() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [started, setStarted] = useState(false); // false: picking, true: camera on
  const { template, templateId, setTemplate, setPhotos, setVideo } = usePhotos();
  const shots = getCount(template);

  const chooseTemplate = (id) => {
    setTemplate(id);
    setStarted(true);
    window.scrollTo(0, 0);
  };

  const finish = (urls, video = null) => {
    setPhotos(urls);
    setVideo(video);
    navigate("/editor");
  };

  const onUpload = (e) => {
    const files = Array.from(e.target.files ?? []).filter((f) => f.type.startsWith("image/"));
    if (!files.length) return;
    finish(files.slice(0, shots).map((f) => URL.createObjectURL(f)));
    e.target.value = "";
  };

  return (
    <div className="min-h-screen overflow-x-clip">
      <Navbar />

      <main className="mx-auto max-w-6xl space-y-10 px-4 py-8 sm:px-6">
        {!started ? (
          <Reveal key="pick">
            <section>
              <h1 className="font-display text-3xl font-extrabold text-burgundy-100 sm:text-4xl">
                Choose a template
              </h1>
              <p className="mb-5 mt-1 text-burgundy-200/80">
                The camera opens as soon as you pick one.
              </p>
              <TemplatePicker
                selectedId={templateId}
                onSelect={chooseTemplate}
                selectOnArrow={false}
              />
            </section>
          </Reveal>
        ) : (
          <Reveal key="shoot">
            <section className="mx-auto max-w-2xl">
              <button
                type="button"
                onClick={() => setStarted(false)}
                className="mb-4 rounded-full border border-burgundy-700 px-4 py-2 text-sm font-bold text-burgundy-200 hover:border-burgundy-300"
              >
                Change template
              </button>
              <h2 className="font-display text-3xl font-extrabold text-burgundy-100 sm:text-4xl">
                Strike a pose
              </h2>
              <p className="mb-5 mt-1 text-burgundy-200/80">
                {template.name} takes {shots} {shots === 1 ? "photo" : "photos"}. Hit the button and
                the booth counts you in.
              </p>

              <Camera
                key={template.id}
                shots={shots}
                frameWidth={template.cellW}
                frameHeight={template.cellH}
                onComplete={finish}
              />

              <div className="mt-6 rounded-2xl border border-dashed border-burgundy-700 p-4 text-center">
                <p className="text-sm text-burgundy-200/80">
                  No camera? Pick up to {shots} {shots === 1 ? "photo" : "photos"} from your device.
                </p>
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="mt-3 rounded-full bg-ink-700 px-5 py-2 text-sm font-bold text-burgundy-100 hover:bg-ink-600"
                >
                  Upload photos
                </button>
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  multiple={shots > 1}
                  onChange={onUpload}
                  className="hidden"
                />
              </div>
            </section>
          </Reveal>
        )}
      </main>
    </div>
  );
}