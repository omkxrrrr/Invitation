import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import "./Story.css";

// EDIT ME — swap in your own story
const STORY = `What began as a chance introduction at a mutual friend's wedding
turned into hundreds of long calls, a shared love for street food,
and two families who felt like one from the very first meeting.
We can't wait to celebrate the next chapter with the people we love most.`;

export default function Story() {
  return (
    <Chapter id="story" exit="right" className="story-chapter">
      <Particles count={8} />
      <div className="story-motif top"><FloralMotif variant="leaf" /></div>
      <div className="story-motif bottom"><FloralMotif variant="berry" /></div>
      <p className="chapter-eyebrow">Our story</p>
      <h2 className="chapter-title">How it began</h2>
      <div className="chapter-rule" />
      <p className="story-text">{STORY}</p>
    </Chapter>
  );
}
