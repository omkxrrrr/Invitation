import { useState } from "react";
import { motion } from "framer-motion";
import "./Hero.css";
import Particles from "../../lib/Particles";
import couple from "../../assets/couple.webp";
import CoupleSilhouette from "./CoupleSilhouette";
import FloralMotif from "../../lib/FloralMotif";
import { BRIDE, GROOM, OCCASION, DATE_LABEL } from "../../config/site";

// /groom puts the groom first, /bride puts the bride first.
// Any other address keeps the default order (bride first).
function nameOrder() {
  const path = window.location.pathname.replace(/\/+$/, "").toLowerCase();
  if (path === "/groom") return [GROOM, BRIDE];
  return [BRIDE, GROOM];
}

function makeStars() {
  const createStars = (count, size) =>
    Array.from({ length: count }).map(() => ({
      size,
      top: Math.random() * 55,
      left: Math.random() * 100,
      duration: (Math.random() * 2 + 1.5).toFixed(2),
      delay: (Math.random() * 2).toFixed(2),
    }));

  return [
    ...createStars(3, "big"),
    ...createStars(6, "medium"),
    ...createStars(16, "small"),
  ];
}

// scattered original floral motifs around the arch — mixed sizes & types
const FLORALS = [
  { variant: "blossom", className: "sprig sprig-1" },
  { variant: "leaf", className: "sprig sprig-2" },
  { variant: "berry", className: "sprig sprig-3" },
  { variant: "leaf", className: "sprig sprig-4" },
  { variant: "blossom", className: "sprig sprig-5" },
  { variant: "berry", className: "sprig sprig-6" },
  { variant: "leaf", className: "sprig sprig-7" },
  { variant: "blossom", className: "sprig sprig-8" },
];

export default function Hero() {
  const [stars] = useState(makeStars);
  const [firstName, secondName] = nameOrder();

  return (
    <section className="hero">
      <svg width="0" height="0" style={{ position: "absolute" }}>
        <defs>
          <clipPath id="mandap-arch" clipPathUnits="objectBoundingBox">
            <path d="M0,1 L0,0 L1,0 L1,1 C0.75,0.6 0.25,0.6 0,1 Z" />
          </clipPath>
        </defs>
      </svg>

      <div className="mandap-shadow-wrapper">
        <div className="mandap-container">
          <div className="stars">
            {stars.map((star, i) => (
              <div
                key={i}
                className={`star ${star.size}`}
                style={{
                  top: `${star.top}%`,
                  left: `${star.left}%`,
                  animationDuration: `${star.duration}s`,
                  animationDelay: `${star.delay}s`,
                }}
              />
            ))}
          </div>

          <Particles count={9} />

          <div className="mandap-content">
            <p className="hero-eyebrow">Together with our families, we invite you to our wedding</p>
             <h1>
              <span className="name">{firstName}</span>
              <span className="amp">&amp;</span>
              <span className="name">{secondName}</span>
            </h1>
            <p className="hero-occasion">{OCCASION}</p>
          </div>
        </div>

        {FLORALS.map((f, i) => (
          <motion.div
            key={i}
            className={f.className}
            initial={{ y: -60, opacity: 0, rotate: -12 }}
            animate={{ y: 0, opacity: 1, rotate: 0 }}
            transition={{
              type: "spring",
              stiffness: 110,
              damping: 13,
              delay: 0.15 + i * 0.07,
            }}
          >
            <FloralMotif variant={f.variant} />
          </motion.div>
        ))}
      </div>

      <motion.p
        className="hero-date"
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.9, duration: 0.6 }}
      >
        {DATE_LABEL}
      </motion.p>

      <motion.div
        className="hero-silhouette"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.05, duration: 0.7 }}
      >
        {/* The couple photo is shown. To use the silhouette instead, comment out
            the <img> line and uncomment <CoupleSilhouette />. */}
        <img className="hero-couple" src={couple} alt="Aarti and Tejas" />
        {/* <CoupleSilhouette /> */}
      </motion.div>

      <motion.div
        className="scroll-cue"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.5 }}
      >
        <span />
        <small>scroll to begin</small>
      </motion.div>
    </section>
  );
}
