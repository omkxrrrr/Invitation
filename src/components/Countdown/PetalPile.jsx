import { useEffect, useRef } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./PetalPile.css";
import { getWaitProgress } from "./waitProgress";
import {
  createScene,
  createSprites,
  drawScene,
  layoutScene,
} from "./petalEngine";

const TOTAL_PETALS = 120;

// scroll positions of a chapter's "held" stretch. Falls back to plain element
// geometry when the chapter isn't pinned (short screens / reduced motion).
function sectionMarks(el, vh) {
  const st = ScrollTrigger.getAll().find((s) => s.trigger === el && s.pin);
  if (st) return { start: st.start, end: st.end };
  const r = el.getBoundingClientRect();
  const top = r.top + window.scrollY;
  return { start: top, end: top + Math.max(0.6 * vh, r.height - vh) };
}

/**
 * PetalPile — a full-screen layer, fixed over the page. As you scroll, petals
 * drift down from the top of the screen and heap up along the bottom edge.
 * They keep falling while the countdown hands over to `toId`, so the pile ends
 * up resting on the next section, then settles away as that section leaves.
 *
 * The number of fallen petals = the share of the wait that's already gone.
 */
export default function PetalPile({ fromId = "countdown", toId = "venue" }) {
  const skyRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const sky = skyRef.current;
    const canvas = canvasRef.current;
    const from = document.getElementById(fromId);
    const to = document.getElementById(toId);
    const ctx = canvas.getContext("2d");
    if (!from || !to || !ctx) return;

    const makeCanvas = (w, h) => {
      const c = document.createElement("canvas");
      c.width = w;
      c.height = h;
      return c;
    };
    const sprites = createSprites(makeCanvas);
    const filledFor = () => Math.round((getWaitProgress() / 100) * TOTAL_PETALS);
    const scene = createScene({ total: TOTAL_PETALS, filled: filledFor() });

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let W = 0;
    let H = 0;
    let dpr = 1;
    let marks = null;
    let target = window.scrollY;
    let shown = target;
    let raf = 0;
    let last = 0;

    const measure = () => {
      const vh = window.innerHeight;
      const cd = sectionMarks(from, vh);
      const vn = sectionMarks(to, vh);
      marks = { a: cd.start, b: cd.end, c: vn.start, d: vn.end, vh };
    };

    const size = () => {
      const r = sky.getBoundingClientRect();
      W = Math.round(r.width);
      H = Math.round(r.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      layoutScene(scene, W, H);
    };

    const draw = () => {
      if (!marks || !W) return;
      drawScene(ctx, scene, sprites, {
        W,
        H,
        dpr,
        scroll: shown,
        marks,
        reduced: motion.matches,
      });
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      // ease toward the real scroll so petals glide instead of stepping
      const k = motion.matches ? 1 : 1 - Math.exp(-dt * 12);
      shown += (target - shown) * k;
      if (Math.abs(target - shown) < 0.4) shown = target;
      draw();
      raf = shown === target ? 0 : requestAnimationFrame(tick);
    };

    const onScroll = () => {
      target = window.scrollY;
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onRefresh = () => {
      measure();
      draw();
    };

    size();
    measure();
    draw();

    const ro = new ResizeObserver(() => {
      size();
      draw();
    });
    ro.observe(sky);
    window.addEventListener("scroll", onScroll, { passive: true });
    ScrollTrigger.addEventListener("refresh", onRefresh);

    // keep the count honest if the page is left open for a while
    const clock = setInterval(() => {
      const f = filledFor();
      if (f !== scene.filled) {
        scene.filled = f;
        draw();
      }
    }, 60000);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(clock);
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      ScrollTrigger.removeEventListener("refresh", onRefresh);
    };
  }, [fromId, toId]);

  return (
    <div ref={skyRef} className="petal-sky" aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
