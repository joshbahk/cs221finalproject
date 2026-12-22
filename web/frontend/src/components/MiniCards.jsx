import { readCard } from "../cards";
import { Pixel } from "./Pixel";

/**
 * A small row of cards for lists. Each card is a code like "KS", a rank alone
 * like "7" when any suit will do, or null for a face-down card.
 */
export function MiniCards({ cards, label }) {
  const name = (card) => (card ? readCard(card).name : "face-down card");
  return (
    <span className="minis" role="img" aria-label={label ?? cards.map(name).join(", ")}>
      {cards.map((card, i) => <Mini key={i} card={card} />)}
    </span>
  );
}

function Mini({ card }) {
  if (!card) return <span className="mini mini--back" />;
  if (/^(\d+|[AJQK])$/.test(card)) return <span className="mini">{card}</span>;
  if (card === "JOKER") return <span className="mini mini--joker"><Pixel art="JOKER" /></span>;
  const { rank, art, red } = readCard(card);
  return (
    <span className={`mini mini--suit ${red ? "mini--red" : ""}`}>
      {rank}
      <Pixel art={art} />
    </span>
  );
}
