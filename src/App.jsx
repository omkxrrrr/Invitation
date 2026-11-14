import "./App.css";
import Hero from "./components/Hero/Hero";
import Story from "./components/Story/Story";
import Timeline from "./components/Timeline/Timeline";
import Countdown from "./components/Countdown/Countdown";
import Venue from "./components/Venue/Venue";
import Gallery from "./components/Gallery/Gallery";
import PhotoShare from "./components/PhotoShare/PhotoShare";
import PetalPile from "./components/Countdown/PetalPile";

export default function App() {
  return (
    <div className="app-frame">
      <Hero />
      <Story />
      <Timeline />
      <Countdown />
      <Venue />
      <Gallery />
      <PhotoShare />
      {/* full-screen petals: fall from the countdown onto the venue below */}
      <PetalPile fromId="countdown" toId="venue" />
    </div>
  );
}
