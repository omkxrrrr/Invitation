import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { BRIDE, GROOM } from "../config/site";
import "./ImageViewer.css";

// Site name used in downloaded filenames, e.g. "aarti-tejas-wedding"
const SITE_NAME = `${BRIDE}-${GROOM}-wedding`
  .toLowerCase()
  .replace(/\s+/g, "-");

// Turns a name into a filename-safe piece: "Omkar Sharma" → "Omkar-Sharma"
function safePart(text) {
  return (
    String(text || "")
      .trim()
      .replace(/[^\p{L}\p{N}]+/gu, "-")
      .replace(/^-+|-+$/g, "") || "guest"
  );
}

// "2026-11-18" in local time; falls back to today if the date isn't usable
function dayStamp(value) {
  const d = value ? new Date(value) : new Date();
  return (isNaN(d) ? new Date() : d).toLocaleDateString("sv-SE");
}

function extFor(mime) {
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  return "jpg";
}

// Full-screen viewer for the photos on the site. It is portalled to <body> so
// the transforms on the pinned sections don't affect it, and it doesn't lock
// or change page scrolling. Tap outside the picture, the × button, or Esc to close.
export function useImageViewer() {
  const [view, setView] = useState(null); // { src, meta: { uploader, date } }
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!view) return;
    const onKey = (e) => {
      if (e.key === "Escape") setView(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [view]);

  // meta: { uploader, date } — used to name the downloaded file
  const open = (url, meta = {}) => {
    if (!url) return;
    // ask Google's image host for a larger copy when the link is one of ours
    setView({ src: url.replace(/=w\d+$/, "=w2000"), meta });
  };

  async function download() {
    if (!view || busy) return;
    setBusy(true);
    try {
      const res = await fetch(view.src);
      if (!res.ok) throw new Error("download failed");
      const blob = await res.blob();
      const fileName = `${SITE_NAME}-${safePart(view.meta.uploader)}-${dayStamp(
        view.meta.date
      )}.${extFor(blob.type)}`;

      const objectUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = objectUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(objectUrl), 2000);
    } catch {
      // the browser blocked fetching the file: open it so it can still be saved
      window.open(view.src, "_blank", "noopener");
    } finally {
      setBusy(false);
    }
  }

  const node = view
    ? createPortal(
        <div
          className="iv-backdrop"
          role="dialog"
          aria-modal="true"
          onClick={() => setView(null)}
        >
          <img
            className="iv-img"
            src={view.src}
            alt=""
            onClick={(e) => e.stopPropagation()}
          />
          <div className="iv-actions" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="iv-icon"
              aria-label="Download photo"
              title="Download"
              disabled={busy}
              onClick={download}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M12 3v12" />
                <path d="m7 10 5 5 5-5" />
                <path d="M5 21h14" />
              </svg>
            </button>
            <button
              type="button"
              className="iv-icon"
              aria-label="Close photo"
              onClick={() => setView(null)}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12" />
                <path d="M18 6L6 18" />
              </svg>
            </button>
          </div>
        </div>,
        document.body
      )
    : null;

  return { open, node };
}
