import { useEffect, useRef, useState } from "react";
import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import "./PhotoShare.css";
import { PHOTO_SCRIPT_URL } from "../../config/site";
import { toDirectImageUrl } from "../../config/siteData";
import { useImageViewer } from "../../lib/ImageViewer";

// Deploy apps-script/Code.gs (see apps-script/SETUP.md), then paste the
// resulting Web App URL into VITE_PHOTO_SCRIPT_URL in .env
const SCRIPT_URL = PHOTO_SCRIPT_URL;

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Phone photos are often 4–10 MB. Shrink them before upload so it works on
// mobile data and doesn't stall on the base64 POST. Falls back to the
// original file if the browser can't decode it (e.g. some HEIC files).
async function compressImage(file, maxEdge = 1600, quality = 0.82) {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const w = Math.round(bitmap.width * scale);
    const h = Math.round(bitmap.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.getContext("2d").drawImage(bitmap, 0, 0, w, h);
    bitmap.close?.();
    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", quality));
    if (!blob || blob.size >= file.size) return file;
    return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".jpg", {
      type: "image/jpeg",
    });
  } catch {
    return file;
  }
}

export default function PhotoShare() {
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | sending | done | error
  const [photos, setPhotos] = useState([]);
  const [loadingPhotos, setLoadingPhotos] = useState(
    () => Boolean(SCRIPT_URL)
  );
  const fileInput = useRef(null);
  const viewer = useImageViewer();

  const loadPhotos = () => {
    if (!SCRIPT_URL) {
      setLoadingPhotos(false);
      return;
    }
    setLoadingPhotos(true);
    fetch(`${SCRIPT_URL}?action=list`)
      .then((r) => r.json())
      .then((data) => setPhotos(data.photos || []))
      .catch(() => {})
      .finally(() => setLoadingPhotos(false));
  };

  useEffect(() => {
    let cancelled = false;
    if (!SCRIPT_URL) {
      return;
    }
    fetch(`${SCRIPT_URL}?action=list`)
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled) setPhotos(data.photos || []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingPhotos(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const onFileChange = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (preview) URL.revokeObjectURL(preview);
    setFile(f);
    setPreview(URL.createObjectURL(f));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!file) return;

    if (!SCRIPT_URL) {
      setStatus("error");
      return;
    }

    setStatus("sending");
    try {
      const upload = await compressImage(file);
      const base64 = await fileToBase64(upload);
      await fetch(SCRIPT_URL, {
        method: "POST",
        headers: { "Content-Type": "text/plain" },
        body: JSON.stringify({
          name: name || "A guest",
          filename: upload.name,
          mimeType: upload.type,
          data: base64,
        }),
      });
      setStatus("done");
      setFile(null);
      if (preview) URL.revokeObjectURL(preview);
      setPreview(null);
      setName("");
      if (fileInput.current) fileInput.current.value = "";
      loadPhotos();
    } catch {
      setStatus("error");
    }
  };

  return (
    <Chapter id="photo-share" pin={false} className="photoshare-chapter">
      <Particles count={6} />
      <div className="ps-motif"><FloralMotif variant="blossom" /></div>
      <p className="chapter-eyebrow">Share the moment</p>
      <div className="chapter-rule" />

      <form className="photoshare-form" onSubmit={onSubmit}>
        <input
          type="text"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <label className="photoshare-filelabel">
          {preview ? (
            <img
              src={preview}
              alt="Selected preview"
              onClick={(e) => {
                e.preventDefault(); // don't open the file picker
                viewer.open(preview, { uploader: name, date: new Date() });
              }}
            />
          ) : (
            <span>Choose a photo</span>
          )}
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            onChange={onFileChange}
            hidden
          />
        </label>
        <button type="submit" disabled={!file || status === "sending"}>
          {status === "sending" ? "Uploading…" : "Add to the wall"}
        </button>
        {status === "done" && <p className="ps-msg ok">Added — thank you!</p>}
        {status === "error" && (
          <p className="ps-msg err">
            Uploads aren't connected yet — see apps-script/SETUP.md.
          </p>
        )}
      </form>

      <div className="photoshare-wall">
        {loadingPhotos && <p className="ps-msg">Loading photos…</p>}
        {!loadingPhotos && photos.length === 0 && (
          <p className="ps-msg">No photos yet — be the first to add one.</p>
        )}
        {photos.map((p, i) => (
          <div
            className="wall-frame"
            key={i}
            onClick={() =>
              viewer.open(toDirectImageUrl(p.url), {
                uploader: p.name,
                date: p.timestamp,
              })
            }
          >
            <img
              src={toDirectImageUrl(p.url)}
              alt={p.name || "Guest photo"}
              loading="lazy"
              // hide a frame whose image can't be shown instead of a broken box
              onError={(e) => {
                e.currentTarget.parentElement.style.display = "none";
              }}
            />
          </div>
        ))}
      </div>
      {viewer.node}
    </Chapter>
  );
}
