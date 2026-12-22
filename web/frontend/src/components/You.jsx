import { useState } from "react";
import { pop } from "../sounds";
import { Face } from "./Face";

const LOOKS = ["you-1", "you-2", "you-3", "you-4"];
const KEY = "cambio-you";

/** Your character. Click it to go to the next look. */
export function You() {
  const [look, setLook] = useState(() => Math.max(0, LOOKS.indexOf(localStorage.getItem(KEY))));
  const change = () => {
    const next = (look + 1) % LOOKS.length;
    localStorage.setItem(KEY, LOOKS[next]);
    setLook(next);
    pop(next);
  };
  return (
    <div className="player">
      <button type="button" className="character" aria-label="Change your character" title="Change Your Character" onClick={change}>
        <Face bot={LOOKS[look]} className="player-face" />
      </button>
      <span className="player-name">You</span>
    </div>
  );
}
