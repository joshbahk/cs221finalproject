import { useEffect, useRef, useState } from "react";
import { BOTS } from "../bots";
import { hello, paper } from "../sounds";
import { Face } from "./Face";

/** A player to choose. The "i" turns the card over to explain its algorithm. */
function BotCard({ id, bot, chosen, flipped, onChoose, onFlip }) {
  const infoRef = useRef(null);
  const closeRef = useRef(null);
  const pressed = useRef(false);

  // After pressing "i" or "X", keep keyboard focus on the side you can see
  useEffect(() => {
    if (!pressed.current) return;
    pressed.current = false;
    (flipped ? closeRef : infoRef).current.focus({ preventScroll: true });
  }, [flipped]);

  const flip = () => {
    pressed.current = true;
    paper("flip");
    onFlip();
  };
  const look = chosen ? "bot--on" : "";

  return (
    <div className="bot-slot">
      <div className={`bot-turn ${flipped ? "bot-turn--over" : ""}`}>
        <div className="bot-side" inert={flipped}>
          <label className={`bot ${look}`}>
            <input type="radio" name="bot" value={id} checked={chosen} onChange={onChoose} onClick={() => hello(id)} />
            <Face bot={id} active={chosen} className="bot-face" />
            <span className="bot-name">{bot.name}</span>
            <span className="bot-about">{bot.about}</span>
          </label>
          <button ref={infoRef} type="button" className="bot-corner" aria-label={`Choose ${bot.name} and see how they play`} onClick={flip}>i</button>
        </div>
        <div className="bot-side bot-side--back" inert={!flipped}>
          <div className={`bot bot-back ${look}`}>
            <span className="bot-how-title">{bot.about}</span>
            <span className="bot-how">{bot.how}</span>
          </div>
          <button ref={closeRef} type="button" className="bot-corner" aria-label="Turn back over" onClick={flip}>X</button>
        </div>
      </div>
    </div>
  );
}

export function AgentSelector({ selected, onChange }) {
  const [open, setOpen] = useState(null); // the player whose card is turned over
  const choose = (id) => {
    setOpen(null);
    onChange(id);
  };
  const flip = (id) => {
    if (id !== selected) {
      hello(id);
      onChange(id);
    }
    setOpen(open === id ? null : id);
  };
  return (
    <div className="bots" role="radiogroup" aria-label="Choose who to play">
      {Object.entries(BOTS).map(([id, bot]) => (
        <BotCard
          key={id}
          id={id}
          bot={bot}
          chosen={selected === id}
          flipped={open === id}
          onChoose={() => choose(id)}
          onFlip={() => flip(id)}
        />
      ))}
    </div>
  );
}
