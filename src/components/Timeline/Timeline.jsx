import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import "./Timeline.css";
import { EVENTS } from "../../config/site";

export default function Timeline() {
  return (
    <Chapter id="timeline" exit="left" className="timeline-chapter">
      <Particles count={8} />
      <div className="tl-motif tl-motif-1"><FloralMotif variant="blossom" /></div>
      <div className="tl-motif tl-motif-2"><FloralMotif variant="leaf" /></div>
      <p className="chapter-eyebrow">The celebration</p>
      <h2 className="chapter-title">Schedule of events</h2>
      <div className="chapter-rule" />

      <ol className="timeline-list">
        {EVENTS.map((e) => (
          <li key={e.name}>
            <span className="tl-name">{e.name}</span>
            <span className="tl-meta">
              {[e.date, e.time].filter((v) => v && v !== "TBA").join(" · ") || "Date to be announced"}
            </span>
            {e.place && e.place !== "TBA" && (
              <span className="tl-place">{e.place}</span>
            )}
          </li>
        ))}
      </ol>
    </Chapter>
  );
}
