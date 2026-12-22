import { useState } from "react";
import { BOTS } from "./bots";
import { readCard } from "./cards";
import { Card } from "./components/Card";
import { Dialog } from "./components/Dialog";
import { Flight } from "./components/Flight";
import { You } from "./components/You";
import { Bot } from "./components/Bot";
import { VolumeButton } from "./components/VolumeButton";
import { GameOver } from "./components/GameOver";
import { Hand } from "./components/Hand";
import { HelpPanel } from "./components/HelpPanel";
import { Lobby } from "./components/Lobby";
import { MiniCards } from "./components/MiniCards";
import { Pixel } from "./components/Pixel";
import { Spot } from "./components/Spot";
import { useGame } from "./useGame";

const isHandSpot = (spot) => /^(me|opp)-\d$/.test(spot ?? "");
const spotIndex = (spot) => Number(spot.split("-")[1]);

function instruction({ busy, thinking, shown, log, bot, legal, pick }) {
  if (thinking) return `${bot} is thinking...`;
  if (shown.length) return "Memorize it! Tap a card when you're ready.";
  if (busy) return log[0]?.text ?? "";
  const can = (kind) => legal.some((a) => a.kind === kind);
  if (can("draw_deck") || can("draw_discard"))
    return can("call_cambio")
      ? "Take a card, or call it if you think you're lowest."
      : `${bot} called it. This is your last turn!`;
  if (can("discard_drawn")) return "Swap it with one of yours, or discard it.";
  if (can("replace_self")) return "Swap it with one of your cards.";
  if (can("peek_self")) return "Peek: turn over one of your cards.";
  if (can("peek_opponent")) return `Spy: turn over one of ${bot}'s cards.`;
  if (pick.me != null) return `Now pick one of ${bot}'s cards.`;
  if (pick.opp != null) return "Now pick one of your cards.";
  return `Trade: drag one of your cards onto one of ${bot}'s.`;
}

function Game() {
  const g = useGame();
  const [agent, setAgent] = useState("random");
  const [panel, setPanel] = useState(null); // log | leave
  const [pick, setPick] = useState({});
  const [openHand, setOpenHand] = useState(false);

  if (g.phase === "loading")
    return (
      <main className="lobby">
        <h1 className="title">Cambio</h1>
        <p className="lobby-line" role="status">
          {g.error ?? "Shuffling..."}
        </p>
        {g.error && (
          <button type="button" className="btn btn--main" onClick={g.load}>
            Try Again
          </button>
        )}
      </main>
    );

  if (g.phase === "lobby")
    return (
      <>
        <Lobby
          agent={agent}
          onChange={setAgent}
          onDeal={g.deal}
          busy={g.busy}
        />
        {g.error && (
          <p className="toast" role="alert">
            {g.error}
          </p>
        )}
      </>
    );

  const { game, view, busy, shown, hidden } = g;
  const bot = BOTS[game.agent].name;
  const done = game.done && !busy;
  const legal = busy || game.done ? [] : game.legal_actions;
  const find = (kind, match = () => true) =>
    legal.find((a) => a.kind === kind && match(a.params));
  const trading = legal.some((a) => a.params.my_slot !== undefined);
  const held =
    view.turn === 0 && view.phase.startsWith("after_draw")
      ? view.drawn_card
      : null;

  const mine = done ? game.hands.you : view.my_cards;
  const theirs = done ? game.hands.opponent : view.opponent_cards;
  const isUp = (cards) => (spot) =>
    done ||
    shown.includes(spot) ||
    (openHand && !hidden.includes(spot) && !!cards[spotIndex(spot)]);

  const play = (action, rect) => {
    if (!action) return;
    setPick({});
    g.act(action, rect);
  };
  const trade = (my, opp, rect) =>
    play(
      legal.find((a) => a.params.my_slot === my && a.params.opp_slot === opp),
      rect,
    );

  /** The move that touching this spot would make, if there is one. */
  const moveFor = (spot) => {
    if (spot === "deck") return find("draw_deck");
    if (spot === "discard")
      return find("draw_discard") ?? find("discard_drawn");
    if (!isHandSpot(spot)) return undefined;
    const at = (p) => p.slot === spotIndex(spot);
    return spot.startsWith("me")
      ? (find("replace_self", at) ?? find("peek_self", at))
      : find("peek_opponent", at);
  };
  const active = (spot) => shown.includes(spot) || trading || !!moveFor(spot);

  const tap = (spot) => {
    if (shown.length) return g.skip();
    if (trading) {
      if (!isHandSpot(spot)) return;
      const side = spot.startsWith("me") ? "me" : "opp";
      const next = {
        ...pick,
        [side]: pick[side] === spotIndex(spot) ? undefined : spotIndex(spot),
      };
      if (next.me != null && next.opp != null) trade(next.me, next.opp);
      else setPick(next);
      return;
    }
    const move = moveFor(spot);
    if (move) play(move);
  };
  const dropHeld = (target, rect) => {
    const move = target && moveFor(target);
    if (move) play(move, rect);
  };
  const dropTrade = (from, target, rect) => {
    if (!isHandSpot(target)) return;
    if (from.startsWith("me") === target.startsWith("me")) return;
    const [my, opp] = from.startsWith("me") ? [from, target] : [target, from];
    trade(
      spotIndex(my),
      spotIndex(opp),
      from.startsWith("me") ? rect : undefined,
    );
  };
  const pull = (spot) =>
    find(spot === "deck" ? "draw_deck" : "draw_discard")
      ? (target, rect) => play(moveFor(spot), rect)
      : undefined;

  const cardsLabel = openHand ? "Hide Cards I Know" : "Show Cards I Know";
  const knock = find("call_cambio");
  const leave = () => (game.done ? g.openLobby() : setPanel("leave"));

  return (
    <div className={`table ${g.knock ? "table--knock" : ""}`}>
      <header className="bar">
        <h1 className="title title--small">
          <button
            type="button"
            className="btn btn--main brand"
            aria-label="Cambio, new game"
            title="New Game"
            onClick={leave}
            disabled={busy}
          >
            Cambio
            <Pixel art="restart" />
          </button>
        </h1>
        <button
          type="button"
          className="btn icon bar-cards"
          aria-label={cardsLabel}
          title={cardsLabel}
          onClick={() => setOpenHand(!openHand)}
        >
          <Pixel art={openHand ? "cardUp" : "cardDown"} />
        </button>
        <button
          type="button"
          className="btn icon"
          aria-label="Moves"
          title="Moves"
          onClick={() => setPanel("log")}
        >
          <Pixel art="moves" />
        </button>
      </header>

      <main className="felt">
        <div className="play">
          <section className="side" aria-label={`${bot}'s cards`}>
            <Bot
              id={game.agent}
              name={bot}
              thinking={g.thinking}
              saying={g.saying}
            />
            <Hand
              owner="opp"
              cards={theirs}
              known={view.opponent_cards}
              up={isUp(theirs)}
              hidden={hidden}
              lifted={g.lifted}
              active={(s) => shown.includes(s) || trading || !!moveFor(s)}
              picked={pick.opp}
              onTap={tap}
              onDrop={trading ? dropTrade : undefined}
            />
            <div className="bot-held" data-spot="opp-held">
              {g.botHeld && (
                <Card card={g.botHeld.card} up={!!g.botHeld.card} />
              )}
            </div>
          </section>

          <section className="middle" aria-label="Deck and discard pile">
            <div className="pile">
              <Spot
                id="deck"
                label={`Deck, ${view.deck_size} cards`}
                className="deck"
                active={active("deck") && !trading}
                onTap={() => tap("deck")}
                onDrop={pull("deck")}
              >
                {view.deck_size > 0 && <Card />}
              </Spot>
              <span className="pile-name">Deck {view.deck_size}</span>
            </div>
            <div className="pile">
              <Spot
                id="held"
                label={
                  held
                    ? `You are holding the ${readCard(held).name}`
                    : "Your drawn card goes here"
                }
                className={held ? "holding" : "holding holding--empty"}
                active={!!held && !busy}
                onDrop={held && !busy ? dropHeld : undefined}
              >
                {held && <Card card={held} up />}
              </Spot>
              <span className="pile-name">{held ? "In Your Hand" : ""}</span>
            </div>
            <div className="pile">
              <Spot
                id="discard"
                label={
                  view.discard_top
                    ? `Discard pile, ${readCard(view.discard_top).name}`
                    : "Discard pile, empty"
                }
                active={active("discard") && !trading}
                onTap={() => tap("discard")}
                onDrop={pull("discard")}
              >
                {view.discard_top && <Card card={view.discard_top} up />}
              </Spot>
              <span className="pile-name">Discard</span>
            </div>
          </section>

          <section className="side" aria-label="Your cards">
            <You />
            <Hand
              owner="me"
              cards={mine}
              known={view.my_cards}
              up={isUp(mine)}
              hidden={hidden}
              lifted={g.lifted}
              active={(s) => shown.includes(s) || trading || !!moveFor(s)}
              picked={pick.me}
              onTap={tap}
              onDrop={trading ? dropTrade : undefined}
            />
            <button
              type="button"
              className="btn knock"
              disabled={!knock}
              onClick={() => play(knock)}
            >
              Call It!
            </button>
          </section>
        </div>
      </main>

      {done ? (
        <GameOver
          scores={game.scores}
          hands={game.hands}
          bot={bot}
          onAgain={() => g.deal(game.agent)}
          onLobby={g.openLobby}
        />
      ) : (
        <p className="prompt" role="status">
          {instruction({
            busy,
            thinking: g.thinking,
            shown,
            log: g.log,
            bot,
            legal,
            pick,
          })}
        </p>
      )}

      {g.knock && (
        <div className="shout" aria-hidden="true">
          Cambio!
        </div>
      )}
      <div className="air" aria-hidden="true">
        {g.flights.map((f) => (
          <Flight key={f.id} {...f} />
        ))}
      </div>

      {g.error && (
        <p className="toast" role="alert">
          {g.error}
          <button type="button" className="btn" onClick={g.clearError}>
            OK
          </button>
        </p>
      )}
      {panel === "log" && (
        <Dialog title="Moves So Far" onClose={() => setPanel(null)}>
          {g.log.length === 0 && (
            <p>Nothing yet. New moves will show up here.</p>
          )}
          <ol className="rows">
            {g.log.map(({ text, cards }, i) => (
              <li key={g.log.length - i}>
                {cards.length > 0 ? <MiniCards cards={cards} /> : <span />}
                <span>{text}</span>
              </li>
            ))}
          </ol>
          <button
            type="button"
            className="btn btn--main"
            onClick={() => setPanel(null)}
          >
            Close
          </button>
        </Dialog>
      )}
      {panel === "leave" && (
        <Dialog title="Start a New Game?" onClose={() => setPanel(null)}>
          <p>This game will be lost.</p>
          <div className="result-actions">
            <button
              type="button"
              className="btn btn--main"
              onClick={() => {
                setPanel(null);
                setPick({});
                g.openLobby();
              }}
            >
              New Game
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => setPanel(null)}
            >
              Keep Playing
            </button>
          </div>
        </Dialog>
      )}
    </div>
  );
}

/** The corner buttons live outside the screens, so they stay put when those change. */
export default function App() {
  const [help, setHelp] = useState(false);
  return (
    <>
      <div className="corner">
        <button
          type="button"
          className="btn corner-help"
          onClick={() => setHelp(true)}
        >
          How to Play
        </button>
        <VolumeButton />
      </div>
      <Game />
      {help && <HelpPanel onClose={() => setHelp(false)} />}
    </>
  );
}
