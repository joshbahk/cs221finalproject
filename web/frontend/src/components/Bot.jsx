import { useEffect, useState } from "react";
import { hello } from "../sounds";
import { Face } from "./Face";

// How long each bot's own move takes, in milliseconds (see .face--active in App.css)
const MOVE = { random: 1800, expectimax: 2400, montecarlo: 2600 };

/** The bot's character. It talks as it plays; click it and it says hello and does its move. */
export function Bot({ id, name, thinking, saying }) {
  const [clicks, setClicks] = useState(0);
  const [greeting, setGreeting] = useState(false);

  useEffect(() => {
    if (!clicks) return;
    const timer = setTimeout(() => setGreeting(false), MOVE[id]);
    return () => clearTimeout(timer);
  }, [clicks, id]);

  const greet = () => {
    hello(id);
    setGreeting(true);
    setClicks((n) => n + 1);
  };
  return (
    <div className="player">
      {/* Screen readers already get every move from the line under the table */}
      {saying && <span key={saying} className="bubble" aria-hidden="true">{saying}</span>}
      <button type="button" className="character" aria-label={`Say hello to ${name}`} title={`Say hello to ${name}`} onClick={greet}>
        {/* A new key starts the move over on every click */}
        <Face key={clicks} bot={id} active={thinking || greeting} className="player-face" />
      </button>
      <span className="player-name">{name}</span>
    </div>
  );
}
