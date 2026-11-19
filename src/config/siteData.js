import { useEffect, useState } from "react";
import { PHOTO_SCRIPT_URL } from "./site";

// Gallery photos come from the "Gallery" tab of the Google Sheet (via the
// Apps Script in apps-script/). One request, shared by the app. If the script
// isn't set up, the gallery stays hidden.
const EMPTY = { gallery: [] };

let cached = null;

// Google Drive share links → a direct image address that <img> can show.
// Other URLs are returned unchanged.
const DRIVE_ID = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=view&)?id=|thumbnail\?id=)([\w-]+)/;
export function toDirectImageUrl(url) {
  const m = String(url || "").match(DRIVE_ID);
  return m ? `https://lh3.googleusercontent.com/d/${m[1]}=w1000` : url;
}

export function loadSiteData() {
  if (!cached) {
    cached = (async () => {
      if (!PHOTO_SCRIPT_URL) return EMPTY;
      try {
        const res = await fetch(`${PHOTO_SCRIPT_URL}?action=site`);
        const data = await res.json();
        return {
          gallery: Array.isArray(data.gallery)
            ? data.gallery.map(toDirectImageUrl)
            : [],
        };
      } catch {
        return EMPTY;
      }
    })();
  }
  return cached;
}

export function useSiteData() {
  const [data, setData] = useState(null);
  useEffect(() => {
    let alive = true;
    loadSiteData().then((d) => {
      if (alive) setData(d);
    });
    return () => {
      alive = false;
    };
  }, []);
  return data;
}
