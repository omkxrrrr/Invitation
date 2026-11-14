import "./floral-motif.css";

/**
 * FloralMotif — small, original, hand-drawn SVG florals used as scattered
 * decoration. Not derived from any stock image; safe to use anywhere.
 * variant: "blossom" | "leaf" | "berry"
 */
export default function FloralMotif({ variant = "blossom", className = "" }) {
  if (variant === "leaf") {
    return (
      <svg
        viewBox="0 0 60 84"
        className={`floral-motif fm-leaf ${className}`}
        aria-hidden="true"
      >
        <path
          className="fm-leaf-fill"
          d="M30,82 C30,62 8,52 6,28 C4,10 16,2 30,2
             C44,2 56,10 54,28 C52,52 30,62 30,82 Z"
        />
        <path className="fm-vein" d="M30,12 L30,74" />
        <path className="fm-vein fm-vein-thin" d="M30,26 L16,18" />
        <path className="fm-vein fm-vein-thin" d="M30,26 L44,18" />
        <path className="fm-vein fm-vein-thin" d="M30,44 L14,38" />
        <path className="fm-vein fm-vein-thin" d="M30,44 L46,38" />
      </svg>
    );
  }

  if (variant === "berry") {
    return (
      <svg
        viewBox="0 0 96 72"
        className={`floral-motif fm-berry ${className}`}
        aria-hidden="true"
      >
        <path className="fm-stem" d="M4,68 C24,50 44,38 92,6" />
        <path className="fm-stem fm-stem-thin" d="M28,56 L18,46" />
        <path className="fm-stem fm-stem-thin" d="M50,36 L42,24" />
        <path className="fm-stem fm-stem-thin" d="M70,20 L64,10" />
        <circle className="fm-berry-dot" cx="22" cy="58" r="4.5" />
        <circle className="fm-berry-dot" cx="40" cy="44" r="5" />
        <circle className="fm-berry-dot" cx="58" cy="28" r="4.5" />
        <circle className="fm-berry-dot" cx="76" cy="14" r="4" />
        <circle className="fm-berry-dot" cx="90" cy="4" r="3.5" />
      </svg>
    );
  }

  // default: blossom
  return (
    <svg
      viewBox="0 0 64 64"
      className={`floral-motif fm-blossom ${className}`}
      aria-hidden="true"
    >
      <g className="fm-petals">
        <ellipse cx="32" cy="16" rx="10" ry="15" />
        <ellipse cx="32" cy="16" rx="10" ry="15" transform="rotate(72 32 32)" />
        <ellipse cx="32" cy="16" rx="10" ry="15" transform="rotate(144 32 32)" />
        <ellipse cx="32" cy="16" rx="10" ry="15" transform="rotate(216 32 32)" />
        <ellipse cx="32" cy="16" rx="10" ry="15" transform="rotate(288 32 32)" />
      </g>
      <circle className="fm-center" cx="32" cy="32" r="6.5" />
    </svg>
  );
}
