import Chapter from "../../lib/Chapter";
import Particles from "../../lib/Particles";
import FloralMotif from "../../lib/FloralMotif";
import { BRIDE, GROOM } from "../../config/site";
import "./Story.css";

// The couple's story. Phrases wrapped in <b className="story-big"> are shown
// larger on purpose, so they stand out as highlights.
export default function Story() {
  const names = `${BRIDE} & ${GROOM}`.toUpperCase();

  return (
    // pin={false}: the story is long, so it scrolls like normal text instead of
    // being held on screen
    <Chapter id="story" exit="right" pin={false} className="story-chapter">
      <Particles count={8} />
      <div className="story-motif top"><FloralMotif variant="leaf" /></div>
      <div className="story-motif bottom"><FloralMotif variant="berry" /></div>
      <p className="chapter-eyebrow">Our story</p>
      <h2 className="chapter-title">How it began</h2>
      <div className="chapter-rule" />

      <div className="story-text">
        <p className="story-heading">
          <span className="story-script">Our Beautiful Love Journey</span> ❤️
        </p>

        <p>
          Every beautiful thing begins with a <b className="story-big">small moment</b>…
        </p>

        <p>
          Similarly, our love began with a <b className="story-big">small acquaintance</b>.
        </p>

        <p>
          From the simple meeting at the beginning, to the gradually growing
          chats, taking care of each other, finding joy in small things, and
          unknowingly becoming an important part of each other's lives… all of
          this took shape in our beautiful love story.
        </p>

        <p>
          Sometimes we got angry, sometimes we fought, and sometimes our love
          grew stronger as we tried to understand each other. Whether it was
          happy moments or difficult times, we supported each other every time,
          making our relationship more beautiful.
        </p>

        <p>
          During this journey, we had many dreams, cherished many memories, and
          cherished the dream of spending our lives together.
        </p>

        <p>
          Today, the time has come to take our journey of love to a beautiful
          new level. The bond between two hearts will now be bound for{" "}
          <b className="story-big">seven lifetimes</b>. ❤️Today, the time has
          come to take our journey of love to a beautiful new level. The bond
          between two hearts will now be bound for seven lifetimes.
        </p>

        <p>
          The journey so far has been one of love, trust, and memories… Now the
          next journey will be one of <b className="story-big">life</b>,
          responsibility, dreams, and lifelong companionship!
        </p>

        <p className="story-name">
          The beautiful name of our love story is… ❤️{" "}
          <b className="story-big story-names">{names}</b> 💍✨
        </p>

        <p>The beginning of a beautiful relationship… and a new beginning for us.</p>

        <p className="story-quote">
          "We met unexpectedly, fell in love without realizing it, became each
          other's, and now we will be each other's for the rest of our lives…!"
          ❤️💍
        </p>
      </div>
    </Chapter>
  );
}
