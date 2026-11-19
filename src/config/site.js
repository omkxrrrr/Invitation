// All wedding-specific data (names, dates, venue, schedule) lives in
// `.env` at the project root — edit that file, not this one.

const env = import.meta.env;

function parseEvent(raw) {
  if (!raw) return null;
  const [name, date, time, place] = raw.split(";;").map((s) => s?.trim());
  if (!name) return null;
  return { name, date, time, place };
}

// Hero picture: "photo" (your couple photo) or "silhouette" (the drawn one)

export const BRIDE = env.VITE_BRIDE_NAME || "Bride";
export const GROOM = env.VITE_GROOM_NAME || "Groom";
export const OCCASION = env.VITE_OCCASION || "Wedding Ceremony";
export const CEREMONY_CITY = env.VITE_CEREMONY_CITY || "";

export const WEDDING_DATE = new Date(
  env.VITE_WEDDING_DATE || "2026-12-19T18:00:00"
);
export const COUNTDOWN_START = new Date(
  env.VITE_COUNTDOWN_START || "2026-01-01T00:00:00"
);

export const DATE_LABEL = [
  WEDDING_DATE.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }),
  CEREMONY_CITY,
]
  .filter(Boolean)
  .join(" · ");

export const VENUE_NAME = env.VITE_VENUE_NAME || "";
export const VENUE_ADDRESS = env.VITE_VENUE_ADDRESS || "";
export const MAPS_LINK = env.VITE_MAPS_LINK || "#";

// Sub-events for an event, e.g. "Vidhi;;TBA;;Venue|Varat;;TBA" → 2 items
function parseItems(raw) {
  if (!raw) return [];
  return raw
    .split("|")
    .map((part) => part.split(";;").map((x) => x?.trim()))
    .filter(([title]) => title)
    .map(([title, time, place]) => ({ title, time, place }));
}

export const EVENTS = [1, 2, 3, 4, 5, 6]
  .map((i) => {
    const ev = parseEvent(env[`VITE_EVENT_${i}`]);
    return ev && { ...ev, items: parseItems(env[`VITE_EVENT_${i}_ITEMS`]) };
  })
  .filter(Boolean);

export const PHOTO_SCRIPT_URL = env.VITE_PHOTO_SCRIPT_URL || "";
