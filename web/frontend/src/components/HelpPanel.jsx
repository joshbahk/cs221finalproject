import { Dialog } from "./Dialog";
import { MiniCards } from "./MiniCards";
import { Pixel } from "./Pixel";

// [name read aloud, cards to draw, what it says]
const POWERS = [
  ["7 or 8", ["7", "8"], "Peek at one of your cards."],
  ["9 or 10", ["9", "10"], "Spy on one of theirs."],
  ["Jack or queen", ["J", "Q"], "Trade a card without looking."],
  ["Black king", ["KS", "KC"], "Trade a card, then see both."],
];
const POINTS = [
  ["Red king", ["KH", "KD"], "-1"],
  ["Black king", ["KS", "KC"], "10"],
  ["Jack or queen", ["J", "Q"], "10"],
  ["2 to 10", ["2", "10"], "2 to 10"],
  ["Ace", ["A"], "1"],
  ["Joker", ["JOKER"], "Joker, 0"],
];

const BUTTONS = [
  [["cardDown", "cardUp"], "Show or hide the cards you know."],
  [["moves"], "See every move so far."],
  [["restart"], "Start a new game."],
  [["speaker3"], "Change the volume."],
];

function CardList({ rows, className = "" }) {
  return (
    <dl className={`rows ${className}`}>
      {rows.map(([name, cards, text]) => (
        <div key={name}>
          <dt><MiniCards cards={cards} label={name} /></dt>
          <dd>{text}</dd>
        </div>
      ))}
    </dl>
  );
}

export function HelpPanel({ onClose }) {
  return (
    <Dialog title="How to Play" onClose={onClose}>
      <p>
        Finish with the <b>lowest total</b>. You start by seeing two of your
        four cards, so remember them.
      </p>
      <ol>
        <li>Take a card from the deck or the discard pile.</li>
        <li>Put it in place of one of yours, or throw it away. Cards from the discard pile must be kept.</li>
        <li>Think you are lowest? Press <b>Call It!</b> instead of drawing. They get one last turn, then every card is turned over.</li>
      </ol>
      <h3>Special Draws</h3>
      <CardList rows={POWERS} />
      <p>You can't skip these, even if you keep the card.</p>
      <h3>Points</h3>
      <CardList rows={POINTS} className="rows--pairs" />
      <h3>Buttons</h3>
      <dl className="rows">
        {BUTTONS.map(([icons, what]) => (
          <div key={icons[0]}>
            <dt className="minis">{icons.map((art) => <Pixel key={art} art={art} />)}</dt>
            <dd>{what}</dd>
          </div>
        ))}
      </dl>
      <button type="button" className="btn btn--main" onClick={onClose}>Got It</button>
    </Dialog>
  );
}
