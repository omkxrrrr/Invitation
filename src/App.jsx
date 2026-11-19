import "./App.css";
import Hero from "./components/Hero/Hero";
import Story from "./components/Story/Story";
import Timeline from "./components/Timeline/Timeline";
import Countdown from "./components/Countdown/Countdown";
import Venue from "./components/Venue/Venue";
import Gallery from "./components/Gallery/Gallery";
import PhotoShare from "./components/PhotoShare/PhotoShare";
import PetalPile from "./components/Countdown/PetalPile";
import { useSiteData } from "./config/siteData";

export default function App() {
  // Sheet-driven content (gallery) is loaded once up front. The pinned
  // chapters below mount together after that, so nothing gets inserted into
  // the page after ScrollTrigger has already pinned its neighbours.
  const site = useSiteData();

  return (
    <div className="app-frame">
      <Hero />
      {site && (
        <>
          <Story />
          <Timeline />
          <Countdown />
          <Venue />
          <Gallery photos={site.gallery} />
          <PhotoShare />
          {/* full-screen petals: fall from the countdown onto the venue below */}
          <PetalPile fromId="countdown" toId="venue" />
        </>
      )}
    </div>
  );
}
