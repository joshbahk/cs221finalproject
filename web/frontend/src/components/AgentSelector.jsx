import { BOTS } from "../bots";
import { Face } from "./Face";

export function AgentSelector({ selected, onChange }) {
  return (
    <div className="bots" role="radiogroup" aria-label="Choose who to play">
      {Object.entries(BOTS).map(([id, bot]) => (
        <label key={id} className={`bot ${selected === id ? "bot--on" : ""}`}>
          <input type="radio" name="bot" value={id} checked={selected === id} onChange={() => onChange(id)} />
          <Face bot={id} active={selected === id} className="bot-face" />
          <span className="bot-name">{bot.name}</span>
          <span className="bot-level">{bot.level}</span>
          <span className="bot-about">{bot.about}</span>
        </label>
      ))}
    </div>
  );
}
