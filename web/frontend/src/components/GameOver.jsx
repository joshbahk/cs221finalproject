import { useEffect, useState } from "react";
import { Dialog } from "./Dialog";

const REVEAL = 1100; // time to see the cards turn over before the result pops up

export function GameOver({ scores, bot, onAgain, onLobby }) {
  const [open, setOpen] = useState(false);
  const { you, opponent } = scores;
  const [outcome, title] =
    you < opponent ? ["win", "You win!"] : you > opponent ? ["lose", "You lose"] : ["tie", "It's a tie"];

  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), REVEAL);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <p className="prompt">
        <button type="button" className="btn" onClick={() => setOpen(true)}>Show result</button>
      </p>
      {open && (
        <Dialog title={title} className={`result result--${outcome}`} onClose={() => setOpen(false)}>
          <dl className="scores">
            <div><dt>You</dt><dd>{you}</dd></div>
            <div><dt>{bot}</dt><dd>{opponent}</dd></div>
          </dl>
          <p>Lowest wins.</p>
          <div className="result-actions">
            <button type="button" className="btn btn--main" onClick={onAgain}>Deal again</button>
            <button type="button" className="btn" onClick={onLobby}>Change player</button>
          </div>
          <button type="button" className="bot-corner" aria-label="Close and see the table" onClick={() => setOpen(false)}>X</button>
        </Dialog>
      )}
    </>
  );
}
