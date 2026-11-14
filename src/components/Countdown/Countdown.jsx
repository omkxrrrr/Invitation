import { useEffect, useState } from "react";
import Chapter from "../../lib/Chapter";
import "./Countdown.css";
import { WEDDING_DATE } from "../../config/site";
import { getWaitProgress } from "./waitProgress";

function getTimeLeft() {
  const diff = Math.max(0, WEDDING_DATE.getTime() - Date.now());
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    mins: Math.floor((diff / 60000) % 60),
    secs: Math.floor((diff / 1000) % 60),
  };
}

// The petals themselves are drawn by <PetalPile /> (mounted in App.jsx) — it
// needs to sit over the whole page so petals can fall from this section onto
// the next one. This section just holds the clock and the caption.
export default function Countdown() {
  const [t, setT] = useState(getTimeLeft);
  const [progress, setProgress] = useState(getWaitProgress);

  useEffect(() => {
    const id = setInterval(() => {
      setT(getTimeLeft());
      setProgress(getWaitProgress());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { label: "Days", value: t.days },
    { label: "Hours", value: t.hours },
    { label: "Mins", value: t.mins },
    { label: "Secs", value: t.secs },
  ];

  return (
    <Chapter
      id="countdown"
      exit="up"
      length={150}
      hold={0.7}
      className="countdown-chapter"
    >
      <p className="chapter-eyebrow">Almost there</p>
      <h2 className="chapter-title">Counting down to the big day</h2>
      <div className="chapter-rule" />

      <div className="countdown-grid" role="timer" aria-label="Time left until the wedding">
        {units.map((u) => (
          <div key={u.label} className="countdown-cell">
            {/* keyed by value so each change replays the little tick-in */}
            <span key={u.value} className="countdown-num">
              {String(u.value).padStart(2, "0")}
            </span>
            <span className="countdown-label">{u.label}</span>
          </div>
        ))}
      </div>

      <p className="petal-caption">
        {Math.round(progress)}% of the wait is behind us — keep scrolling and
        watch the petals fall
      </p>
    </Chapter>
  );
}
