import { readCard } from "./cards";

const SPOTS = ["top left", "top right", "bottom left", "bottom right"];
const RANKS = { A: "ace", J: "jack", Q: "queen", K: "king", 0: "joker" };

/**
 * What each bot says as it plays. `card` is only filled in when you saw it too
 * (it came off the discard pile), and `spot` is where one of your cards sits.
 */
const LINES = {
  random: {
    think: "Hmm...",
    draw_deck: "New card!",
    draw_discard: ({ card }) =>
      card === "king" || card === "queen" || card === "jack"
        ? `Wow, how royal! A ${card}!`
        : `Ooh, that ${card}!`,
    replace_self: ({ card }) =>
      card ? `That ${card} is mine!` : "I'll keep it!",
    discard_drawn: "I'm going to let this one go!",
    peek_self: "Quick peek!",
    peek_opponent: ({ spot }) => `Show me your ${spot}!`,
    blind_swap: ({ spot }) => `Swap for your ${spot}!`,
    king_swap: ({ spot }) => `Swap for your ${spot}! I'm looking!`,
    call_cambio: "I'm calling it!",
  },
  expectimax: {
    think: "Let me think.",
    draw_deck: "I'll draw.",
    draw_discard: ({ card }) => `I can use that ${card}.`,
    replace_self: ({ card }) =>
      card ? `The ${card} stays.` : "This one stays.",
    discard_drawn: "I don't need it.",
    peek_self: "Checking my card.",
    peek_opponent: ({ spot }) => `What's your ${spot}?`,
    blind_swap: ({ spot }) => `I want your ${spot}.`,
    king_swap: ({ spot }) => `I want your ${spot}. Let me see.`,
    call_cambio: "I'm done. Call it!",
  },
  montecarlo: {
    think: "Hmm...",
    draw_deck: "One more...",
    draw_discard: ({ card }) => `That ${card} looks nice.`,
    replace_self: ({ card }) =>
      card ? `I'll hold that ${card}.` : "I'll hold on to it.",
    discard_drawn: "Not for me.",
    peek_self: "What was this one?",
    peek_opponent: ({ spot }) => `Can I see your ${spot}?`,
    blind_swap: ({ spot }) => `Trade for your ${spot}?`,
    king_swap: ({ spot }) => `Trade for your ${spot}? I'll look too.`,
    call_cambio: "I have a feeling. Call it!",
  },
};

export function say(bot, kind, { card, slot } = {}) {
  const line = LINES[bot][kind];
  if (typeof line !== "function") return line;
  const rank = card && readCard(card).rank;
  return line({ card: RANKS[rank] ?? rank, spot: SPOTS[slot] });
}
