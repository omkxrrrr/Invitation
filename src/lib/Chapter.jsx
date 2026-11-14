import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

// phones show/hide their address bar while scrolling, which fires "resize".
// Don't rebuild every pin for that — only the real width changes matter.
ScrollTrigger.config({ ignoreMobileResize: true });

let refreshTimer = 0;
function refreshSoon() {
  clearTimeout(refreshTimer);
  refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 120);
}

// true when the chapter's own content is taller than the screen, so pinning
// it would clip text (small phones, landscape, large system font sizes)
function contentOverflows(inner) {
  const kids = [...inner.children].filter(
    (el) => getComputedStyle(el).position !== "absolute"
  );
  if (!kids.length) return false;
  const top = Math.min(...kids.map((k) => k.getBoundingClientRect().top));
  const bottom = Math.max(...kids.map((k) => k.getBoundingClientRect().bottom));
  const cs = getComputedStyle(inner);
  const room =
    inner.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
  return bottom - top > room - 16;
}

/**
 * Chapter — a full-height section that pins in place while the user
 * scrolls, then slides/fades aside to reveal the next chapter.
 *
 * exit:   "left" | "right" | "up" | "fade"  — which way this chapter exits
 * length: how much extra scroll (in vh) the pin holds before releasing
 * hold:   0+ — keep the content still for this much of the exit timeline
 *         before it starts leaving (1 = as long as the exit itself)
 * pin:    false → plain section that scrolls normally (use for the last one)
 *
 * If the content doesn't fit the screen (or the person prefers reduced
 * motion) the chapter quietly turns into a normal scrolling section instead.
 */
export default function Chapter({
  children,
  className = "",
  id,
  exit = "left",
  length = 100,
  hold = 0,
  pin = true,
}) {
  const sectionRef = useRef(null);
  const innerRef = useRef(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    const inner = innerRef.current;
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ctx = null;
    let cancelled = false;
    let lastWidth = window.innerWidth;

    const exitVars = {
      left: { xPercent: -35, opacity: 0, scale: 0.94 },
      right: { xPercent: 35, opacity: 0, scale: 0.94 },
      up: { yPercent: -30, opacity: 0, scale: 0.96 },
      fade: { opacity: 0, scale: 0.98 },
    }[exit];

    const build = () => {
      ctx?.revert();
      ctx = null;
      section.classList.remove("chapter--flow");

      if (!pin || reduceMotion.matches || contentOverflows(inner)) {
        section.classList.add("chapter--flow");
        return;
      }

      ctx = gsap.context(() => {
        gsap
          .timeline({
            scrollTrigger: {
              trigger: section,
              start: "top top",
              end: `+=${length}%`,
              scrub: 0.6,
              pin: true,
              pinSpacing: true,
              anticipatePin: 1,
            },
          })
          .to(inner, { ...exitVars, ease: "power1.in", duration: 1 }, hold);
      }, section);
    };

    build();

    const onResize = () => {
      if (window.innerWidth === lastWidth) return;
      lastWidth = window.innerWidth;
      build();
      refreshSoon();
    };
    window.addEventListener("resize", onResize);

    // web fonts change text height — re-check once they've loaded
    document.fonts?.ready.then(() => {
      if (cancelled) return;
      build();
      refreshSoon();
    });

    return () => {
      cancelled = true;
      window.removeEventListener("resize", onResize);
      ctx?.revert();
    };
  }, [exit, length, hold, pin]);

  return (
    <section ref={sectionRef} id={id} className={`chapter ${className}`}>
      <div ref={innerRef} className="chapter-inner">
        {children}
      </div>
    </section>
  );
}
