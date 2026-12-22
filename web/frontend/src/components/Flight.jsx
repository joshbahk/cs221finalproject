import { useEffect, useRef } from "react";
import { paper } from "../sounds";
import { Card } from "./Card";

const EASE = "cubic-bezier(.3,.9,.35,1)";

/** One card travelling across the table, flipping on the way if it needs to. */
export function Flight({ from, to, card, startUp = false, endUp = false, ms = 440, delay = 0, arc = 0, onLand }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    const dx = from.left + from.width / 2 - (to.left + to.width / 2);
    const dy = from.top + from.height / 2 - (to.top + to.height / 2);
    const lift = Math.min(26, Math.hypot(dx, dy) / 8);
    const options = { duration: ms, delay, easing: EASE, fill: "both" };
    const path = el.animate(
      [
        { transform: `translate(${dx}px, ${dy}px) scale(${from.height / to.height})` },
        { transform: `translate(${dx / 2 + arc}px, ${dy / 2 - lift}px) scale(1.12) rotate(${dx > 0 ? -5 : 5}deg)` },
        { transform: "none" },
      ],
      options,
    );
    const turn = el.querySelector(".card").animate(
      [
        { transform: `rotateY(${startUp ? 180 : 0}deg)` },
        { transform: `rotateY(${endUp ? 180 : 0}deg)` },
      ],
      options,
    );
    const hush = paper(startUp === endUp ? "slide" : "flip", delay + ms * 0.2);
    path.onfinish = onLand;
    // Browsers can pause animations in hidden tabs; never leave the game stuck.
    const backup = setTimeout(onLand, ms + delay + 400);
    return () => {
      clearTimeout(backup);
      path.cancel();
      turn.cancel();
      hush();
    };
  }, [from, to, startUp, endUp, ms, delay, arc, onLand]);

  return (
    <span
      ref={ref}
      className="flight"
      style={{ left: to.left, top: to.top, width: to.width, height: to.height }}
    >
      <Card card={card} up={startUp} />
    </span>
  );
}
