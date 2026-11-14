import { useEffect, useMemo, useRef } from "react";
import "./particles.css";

const KINDS = ["petal-gold", "petal-maroon", "petal-sage", "spark"];

function makeParticles(count) {
  return Array.from({ length: count }).map((_, i) => ({
    id: i,
    left: Math.random() * 100,
    size: 5 + Math.random() * 7,
    duration: 9 + Math.random() * 9,
    delay: -(Math.random() * 14),
    drift: Math.round(Math.random() * 60 - 30),
    kind: KINDS[i % KINDS.length],
  }));
}

export default function Particles({ count = 12, className = "" }) {
  const particles = useMemo(() => makeParticles(count), [count]);
  const ref = useRef(null);

  // pause the CSS animation while this section is off-screen — saves battery
  // on phones, where every chapter's particles would otherwise run at once
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(([entry]) => {
      el.classList.toggle("is-paused", !entry.isIntersecting);
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className={`particles ${className}`} aria-hidden="true">
      {particles.map((p) => (
        <span
          key={p.id}
          className={`particle ${p.kind}`}
          style={{
            left: `${p.left}%`,
            width: p.size,
            height: p.size,
            animationDuration: `${p.duration}s`,
            animationDelay: `${p.delay}s`,
            "--drift": `${p.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
