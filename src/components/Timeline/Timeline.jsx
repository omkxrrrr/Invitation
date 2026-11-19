import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import "./Timeline.css";
import { EVENTS } from "../../config/site";

// "17 December 2026" → { day: "17", month: "DEC" }
function splitDate(raw) {
  const m = (raw || "").match(/^(\d{1,2})\s+([A-Za-z]+)/);
  return m ? { day: m[1], month: m[2].slice(0, 3).toUpperCase() } : null;
}

const clean = (v) => (v && v !== "TBA" ? v : "");

export default function Timeline() {
  return (
    // pin={false}: with sub-events the schedule is long, so it scrolls normally
    <Chapter id="timeline" exit="left" pin={false} className="timeline-chapter">
      <Particles count={8} />
      <div className="tl-motif tl-motif-1"><FloralMotif variant="blossom" /></div>
      <div className="tl-motif tl-motif-2"><FloralMotif variant="leaf" /></div>
      <p className="chapter-eyebrow">The celebration</p>
      <h2 className="chapter-title">Schedule of events</h2>
      <div className="chapter-rule" />

      <ol className="tl-track">
        {EVENTS.map((e) => {
          const d = splitDate(e.date);
          const time = clean(e.time);
          const place = clean(e.place);
          return (
            <li key={e.name} className="tl-item">
              <div className="tl-day">
                <span className="tl-num">{d ? d.day : "—"}</span>
                {d && <span className="tl-mon">{d.month}</span>}
              </div>
              <div className="tl-body">
                <span className="tl-name">{e.name}</span>
                {time && <span className="tl-meta">{time}</span>}
                {place && <span className="tl-place">{place}</span>}
                {e.items?.length > 0 && (
                  <ul className="tl-subs">
                    {e.items.map((sub) => (
                      <li key={sub.title} className="tl-sub">
                        <span className="tl-sub-title">{sub.title}</span>
                        {sub.time && <span className="tl-sub-time">{sub.time}</span>}
                        {sub.place && <span className="tl-sub-place">{sub.place}</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </Chapter>
  );
}
