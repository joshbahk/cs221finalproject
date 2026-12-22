import { useEffect, useState } from "react";
import { Dialog } from "./Dialog";
import { MiniCards } from "./MiniCards";

const REVEAL = 1100; // time to see the cards turn over before the result pops up

/** The final scores and hands. The card stays until you deal again or change player. */
export function GameOver({ scores, hands, bot, onAgain, onLobby }) {
  const [open, setOpen] = useState(false);
  const { you, opponent } = scores;
  const [outcome, title] =
    you < opponent ? ["win", "You Win!"] : you > opponent ? ["lose", "You Lose"] : ["tie", "It's a Tie"];

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), REVEAL);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <p className="prompt" /> {/* keeps the table the same size */}
      {open && (
        <Dialog title={title} className={`result result--${outcome}`}>
          <dl className="scores">
            <div><dt>You</dt><dd><MiniCards cards={hands.you} /></dd><dd className="score">{you}</dd></div>
            <div><dt>{bot}</dt><dd><MiniCards cards={hands.opponent} /></dd><dd className="score">{opponent}</dd></div>
          </dl>
          <div className="result-actions">
            <button type="button" className="btn btn--main" onClick={onAgain}>Deal Again</button>
            <button type="button" className="btn" onClick={onLobby}>Change Player</button>
          </div>
        </Dialog>
      )}
    </>
  );
}
