import { useEffect, useRef } from "react";
import { readCard } from "../cards";
import { paper } from "../sounds";
import { Pixel } from "./Pixel";

/** A two-sided card. `up` decides which side you see; changing it flips it. */
export function Card({ card, up = false }) {
  const face = card && readCard(card);
  const showing = Boolean(up && face);
  const last = useRef(showing);

  useEffect(() => {
    if (last.current === showing) return;
    last.current = showing;
    paper("flip");
  }, [showing]);

  return (
    <span className={`card ${showing ? "card--up" : ""}`}>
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
