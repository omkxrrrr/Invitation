import "./CoupleSilhouette.css";

export default function CoupleSilhouette({ className = "" }) {
  return (
    <svg
      className={`couple-silhouette ${className}`}
      viewBox="0 0 240 195"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* dais / ground line */}
      <ellipse cx="120" cy="186" rx="96" ry="3.5" className="cs-ground" />

      {/* groom */}
      <path
        className="cs-fill"
        d="M59,54 C59,48 65,46 85,46 C105,46 111,48 111,54
           L107,105 C109,140 116,165 117,180
           L53,180 C54,165 61,140 63,105 Z"
      />
      <circle className="cs-fill" cx="85" cy="34" r="15" />
      <ellipse className="cs-fill" cx="85" cy="21" rx="21" ry="12" />
      <path
        className="cs-fill"
        d="M92,12 Q100,2 106,6 Q99,10 92,12 Z"
      />

      {/* bride */}
      <path
        className="cs-fill"
        d="M137,52 C137,46 143,46 155,46 C167,46 173,46 173,52
           C178,70 195,110 205,150 C210,168 208,178 205,182
           L105,182 C102,178 100,168 105,150
           C115,110 132,70 137,52 Z"
      />
      <path
        className="cs-fill cs-dupatta"
        d="M168,26 C185,35 205,70 208,120 C210,150 205,170 198,182
           L185,178 C190,150 188,110 178,80
           C172,60 166,40 165,32 Z"
      />
      <circle className="cs-fill" cx="155" cy="34" r="15" />

      {/* clasped-hands flourish */}
      <path
        className="cs-fill cs-heart"
        d="M128,124 C124,118 118,116 118,110 C118,105 122,102 126,106
           C127,107 128,108 128,109 C128,108 129,107 130,106
           C134,102 138,105 138,110 C138,116 132,118 128,124 Z"
      />

      {/* bud between heads */}
      <path
        className="cs-fill cs-bud"
        d="M120,2 C124,6 124,12 120,16 C116,12 116,6 120,2 Z"
      />
    </svg>
  );
}
