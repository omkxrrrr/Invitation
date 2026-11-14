import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import "./Gallery.css";

// EDIT ME — import your real photos and replace the src values below, e.g.
// import photo1 from "../../assets/gallery/1.jpg";
const PLACEHOLDER_COUNT = 6;

export default function Gallery() {
  return (
    <Chapter id="gallery" exit="left" className="gallery-chapter">
      <Particles count={7} />
      <div className="gallery-motif"><FloralMotif variant="leaf" /></div>
      <p className="chapter-eyebrow">A few favourites</p>
      <h2 className="chapter-title">Gallery</h2>
      <div className="chapter-rule" />

      <div className="gallery-grid">
        {Array.from({ length: PLACEHOLDER_COUNT }).map((_, i) => (
          <div className="gallery-frame" key={i}>
            <span>Photo {i + 1}</span>
          </div>
        ))}
      </div>
      <p className="gallery-hint">Swap these frames for your own photos in Gallery.jsx</p>
    </Chapter>
  );
}
