import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { DEFAULT_FILTERS, TEMPLATES } from "./templates";

const PhotoContext = createContext(null);

const styleFromTemplate = (t, prev = {}) => ({
  bg: t.bg,
  text: t.text,
  radius: t.radius,
  caption: prev.caption ?? "Booth memories",
  showDate: prev.showDate ?? true,
});

export function PhotoProvider({ children }) {
  const [photos, setPhotos] = useState([]); // array of image URLs
  const [video, setVideo] = useState(null); // posing video (Blob)
  const [templateId, setTemplateId] = useState(TEMPLATES[0].id);
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [style, setStyle] = useState(() => styleFromTemplate(TEMPLATES[0]));

  const template = useMemo(
    () => TEMPLATES.find((t) => t.id === templateId) ?? TEMPLATES[0],
    [templateId]
  );

  // Switching template resets colors/corners to that template's look, keeps the caption.
  const setTemplate = useCallback((id) => {
    const t = TEMPLATES.find((x) => x.id === id);
    if (!t) return;
    setTemplateId(id);
    setStyle((prev) => styleFromTemplate(t, prev));
  }, []);

  const value = {
    photos,
    setPhotos,
    video,
    setVideo,
    template,
    templateId,
    setTemplate,
    filters,
    setFilters,
    style,
    setStyle,
  };

  return <PhotoContext.Provider value={value}>{children}</PhotoContext.Provider>;
}

export function usePhotos() {
  const ctx = useContext(PhotoContext);
  if (!ctx) throw new Error("usePhotos must be used inside <PhotoProvider>");
  return ctx;
}