import { Dialog } from "./Dialog";

const POWERS = [
  ["7, 8", "Peek at one of your own cards."],
  ["9, 10", "Spy on one of theirs."],
  ["J, Q", "Trade one of yours for one of theirs, without looking."],
  ["Black K", "Trade one of yours for one of theirs, then see both."],
];

export function HelpPanel({ onClose }) {
  return (
    <Dialog title="How to play" onClose={onClose}>
      <p>
        Finish with the <b>lowest total</b>. You start by seeing two of your
        four cards, so remember them.
      </p>
      <ol>
        <li>Take a card from the deck or the discard pile.</li>
        <li>Put it in place of one of yours, or throw it away. Cards from the discard pile must be kept.</li>
        <li>Think you are lowest? Knock instead of drawing. They get one last turn, then every card is turned over.</li>
      </ol>
      <h3>Drawing these does something extra</h3>
      <dl>
        {POWERS.map(([cards, power]) => (
          <div key={cards}>
            <dt>{cards}</dt>
            <dd>{power}</dd>
          </div>
        ))}
      </dl>
      <p>These happen whether you keep the card or not, and you can't skip them.</p>
      <h3>Points</h3>
      <p>Red K is -1, Joker 0, Ace 1, numbers as shown, J, Q and black K are 10.</p>
      <button type="button" className="btn btn--main" onClick={onClose}>Got it</button>
    </Dialog>
  );
}
