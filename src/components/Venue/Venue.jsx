import { useEffect, useRef, useState } from "react";
import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import "./Venue.css";
import { VENUE_NAME, VENUE_ADDRESS, MAPS_LINK } from "../../config/site";

const MAP_QUERY = [VENUE_NAME, VENUE_ADDRESS].filter(Boolean).join(", ");
const MAP_EMBED = MAP_QUERY
  ? `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`
  : "";

export default function Venue() {
  // The map only takes over touch/scroll after an explicit tap. Until then the
  // cover sits on top, so swiping over the map scrolls the page as normal.
  const [active, setActive] = useState(false);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!active) return;
    const onPointerDown = (e) => {
      if (!mapRef.current?.contains(e.target)) setActive(false);
    };
    const onScroll = () => setActive(false);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScroll);
    };
  }, [active]);

  return (
    <Chapter id="venue" exit="right" className="venue-chapter">
      <Particles count={7} />
      <div className="venue-motif"><FloralMotif variant="berry" /></div>
      <p className="chapter-eyebrow">Where to find us</p>
      <h2 className="chapter-title">Venue</h2>
      <div className="chapter-rule" />

      <p className="venue-name">{VENUE_NAME}</p>
      <p className="venue-address">{VENUE_ADDRESS}</p>

      {MAP_EMBED && (
        <div
          ref={mapRef}
          className={`venue-map${active ? " is-active" : ""}`}
        >
          <iframe
            title={`Map of ${VENUE_NAME || "the venue"}`}
            src={MAP_EMBED}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          {!active && (
            <button
              type="button"
              className="venue-map-cover"
              onClick={() => setActive(true)}
            >
              <span>Tap to explore the map</span>
            </button>
          )}
        </div>
      )}

      <a
        className="venue-link"
        href={MAPS_LINK}
        target="_blank"
        rel="noreferrer"
      >
        Open in Google Maps
      </a>
    </Chapter>
  );
}
