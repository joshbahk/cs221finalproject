const SUITS = { H: "hearts", D: "diamonds", C: "clubs", S: "spades" };
const NAMES = { A: "Ace", J: "Jack", Q: "Queen", K: "King" };

export function readCard(card) {
  if (card === "JOKER")
    return { rank: "0", art: "JOKER", name: "Joker", note: "joker" };
  const rank = card.slice(0, -1);
  const suit = card.slice(-1);
  const red = suit === "H" || suit === "D";
  let note = "";
  if (rank === "7" || rank === "8") note = "peek";
  if (rank === "9" || rank === "10") note = "spy";
  if (rank === "J" || rank === "Q") note = "trade";
  if (rank === "K") note = red ? "-1 pt" : "trade";
  return {
    rank, red, note, art: suit,
    name: `${NAMES[rank] ?? rank} of ${SUITS[suit]}`,
  };
}
