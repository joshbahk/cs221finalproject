import { readCard } from "../cards";
import { Pixel } from "./Pixel";

/** A two-sided card. `up` decides which side you see; changing it flips it. */
export function Card({ card, up = false }) {
  const face = card && readCard(card);
  return (
    <span className={`card ${up && face ? "card--up" : ""}`}>
      <span className="card-side card-back" />
      <span className={`card-side card-face ${face?.red ? "card-face--red" : ""}`}>
        {face && (
          <>
            <span className="card-rank">{face.rank}</span>
            <Pixel art={face.art} className="card-art" />
            <span className="card-note">{face.note}</span>
          </>
        )}
      </span>
    </span>
  );
}
