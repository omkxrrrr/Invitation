import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import { useImageViewer } from "../../lib/ImageViewer";
import "./Gallery.css";

// how many photos from the sheet to show (2 rows of 3 matches the layout)
const GALLERY_LIMIT = 6;

// Photos are added in the Google Sheet ("Gallery" tab). If there are none,
// the whole section stays hidden.
export default function Gallery({ photos: allPhotos = [] }) {
  const viewer = useImageViewer();
  const photos = allPhotos.slice(0, GALLERY_LIMIT);
  if (!photos.length) return null;

  return (
    <Chapter id="gallery" exit="left" className="gallery-chapter">
      <Particles count={7} />
      <div className="gallery-motif"><FloralMotif variant="leaf" /></div>
      <p className="chapter-eyebrow">A few favourites</p>
      <h2 className="chapter-title">Gallery</h2>
      <div className="chapter-rule" />

      <div className="gallery-grid">
        {photos.map((url, i) => (
          <div
            className="gallery-frame"
            key={`${url}-${i}`}
            onClick={() =>
              viewer.open(url, { uploader: "gallery", date: new Date() })
            }
          >
            <img
              src={url}
              alt=""
              loading="lazy"
              // a link that can't be shown hides its frame instead of leaving a broken box
              onError={(e) => {
                e.currentTarget.parentElement.style.display = "none";
              }}
            />
          </div>
        ))}
      </div>
      {viewer.node}
    </Chapter>
  );
}
