import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import "./Venue.css";
import { VENUE_NAME, VENUE_ADDRESS, MAPS_LINK } from "../../config/site";

export default function Venue() {
  return (
    <Chapter id="venue" exit="right" className="venue-chapter">
      <Particles count={7} />
      <div className="venue-motif"><FloralMotif variant="berry" /></div>
      <p className="chapter-eyebrow">Where to find us</p>
      <h2 className="chapter-title">Venue</h2>
      <div className="chapter-rule" />

      <p className="venue-name">{VENUE_NAME}</p>
      <p className="venue-address">{VENUE_ADDRESS}</p>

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
