import { readCard } from "../cards";
import { Card } from "./Card";
import { Spot } from "./Spot";

export function Hand({ owner, cards, known, up, hidden, lifted, active, picked, onTap, onDrop }) {
  const mine = owner === "me";
  // The two cards you start out knowing sit closest to you, as in real life.
  const order = mine ? [2, 3, 0, 1] : [0, 1, 2, 3];
  return (
    <div className={`hand hand--${owner}`}>
      {order.map((i) => {
        const id = `${owner}-${i}`;
        const seen = known[i] && !up(id);
        const what = up(id) && cards[i] ? readCard(cards[i]).name : "face down";
        return (
          <Spot
            key={i}
            id={id}
            label={`${mine ? "Your" : "Their"} card ${i + 1}, ${what}${seen ? ", you have seen it" : ""}`}
            className={[hidden.includes(id) && "spot--empty", lifted === id && "spot--lifted"].filter(Boolean).join(" ")}
            active={active(id)}
            picked={picked === i}
            onTap={() => onTap(id)}
            onDrop={onDrop && active(id) ? (target, rect) => onDrop(id, target, rect) : undefined}
          >
            <Card card={cards[i]} up={up(id)} />
            {seen && <span className="seen" title="You have seen this card" />}
          </Spot>
        );
      })}
    </div>
  );
}
