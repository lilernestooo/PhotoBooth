import { forwardRef, useEffect, useRef } from "react";
import { renderStrip } from "./renderStrip";

const StripPreview = forwardRef(function StripPreview(
  { template, photos, filters, style, className = "" },
  ref
) {
  const fallbackRef = useRef(null);
  const canvasRef = ref ?? fallbackRef;

  useEffect(() => {
    const controller = new AbortController();
    const raf = requestAnimationFrame(() => {
      renderStrip(canvasRef.current, {
        template,
        photos,
        filters,
        style,
        signal: controller.signal,
      }).catch((err) => console.error("Could not render strip", err));
    });
    return () => {
      controller.abort();
      cancelAnimationFrame(raf);
    };
  }, [template, photos, filters, style, canvasRef]);

  return (
    <canvas
      ref={canvasRef}
      className={`max-h-[70vh] max-w-full rounded-md shadow-2xl shadow-black/70 ${className}`}
    />
  );
});

export default StripPreview;