import { useCallback, useEffect, useRef, useState } from "react";
import { BOTS } from "./bots";
import { smash } from "./sounds";
import { say } from "./talk";

const BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const prefersCalm = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const rectOf = (spot) =>
  document.querySelector(`[data-spot="${spot}"]`)?.getBoundingClientRect();

async function call(path, options) {
  let res;
  try {
    res = await fetch(BASE + path, options);
  } catch {
    throw new Error("Can't reach the game server. Is it running?");
  }
  const body = await res.json().catch(() => null);
  if (!res.ok) throw new Error(body?.detail ?? "That move didn't go through.");
  return body;
}

const post = (path, body) =>
  call(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body && JSON.stringify(body),
  });

/**
 * One line for the Moves list. Only cards everyone saw on the discard pile are
 * shown; `null` draws a face-down card, so the list never does your remembering.
 */
function describe({ by, kind, view: next }, bot, before) {
  const [who, own, other] =
    by === 0 ? ["You", "your", "their"] : [bot, "their", "your"];
  const [text, cards] = {
    draw_deck: [`${who} drew from the deck.`, [null]],
    draw_discard: [`${who} took the top discard.`, [before.discard_top]],
    replace_self: [`${who} swapped out one of ${own} cards.`, [next.discard_top]],
    discard_drawn: [`${who} threw the drawn card away.`, [next.discard_top]],
    peek_self: [`${who} peeked at one of ${own} own cards.`, [null]],
    peek_opponent: [`${who} peeked at one of ${other} cards.`, [null]],
    blind_swap: [`${who} traded cards without looking.`, [null, null]],
    king_swap: [`${who} traded cards, then looked at both.`, [null, null]],
    call_cambio: [`${who} called it. One last turn!`, []],
  }[kind];
  return { text, cards };
}

/**
 * Runs the game. The server decides what happens; this hook acts each move out
 * on the table before letting the next one start.
 */
export function useGame() {
  const [game, setGame] = useState(null);
  const [view, setView] = useState(null);
  const [phase, setPhase] = useState("loading"); // loading | lobby | playing
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [log, setLog] = useState([]);

  const [flights, setFlights] = useState([]); // cards in the air
  const [hidden, setHidden] = useState([]); // spots waiting for a card to land
  const [shown, setShown] = useState([]); // spots turned face up for a moment
  const [botHeld, setBotHeld] = useState(null);
  const [lifted, setLifted] = useState(null); // card the bot is peeking at
  const [knock, setKnock] = useState(false);
  const [saying, setSaying] = useState(null); // stays up until you move

  const busyRef = useRef(false);
  const viewRef = useRef(null);
  const skipRef = useRef(null);
  const flightId = useRef(0);

  const show = useCallback((next) => {
    viewRef.current = next;
    setView(next);
  }, []);

  const fly = useCallback((moves) => {
    if (prefersCalm()) return Promise.resolve();
    return Promise.all(
      moves.map(
        (move) =>
          new Promise((resolve) => {
            const from = move.fromRect ?? rectOf(move.from);
            const to = rectOf(move.to);
            if (!from || !to) return resolve();
            const id = ++flightId.current;
            setFlights((all) => [
              ...all,
              { ...move, id, from, to, onLand: resolve },
            ]);
          }),
      ),
    );
  }, []);

  /** Turn cards face up for a moment. Tapping one ends it early. */
  const flash = useCallback(async (spots, ms) => {
    setShown(spots);
    await Promise.race([
      wait(ms),
      new Promise((resolve) => (skipRef.current = resolve)),
    ]);
    skipRef.current = null;
    setShown([]);
    await wait(320);
  }, []);

  const actOut = useCallback(
    async (event, bot, held, fromRect) => {
      const { kind, params, view: next } = event;
      const before = viewRef.current;
      const mine = event.by === 0;
      const [me, them] = mine ? ["me", "opp"] : ["opp", "me"];
      const hand = mine ? "held" : "opp-held";
      const moving = { ...next, drawn_card: null, phase: "moving" };

      setLog((all) => [describe(event, bot, before), ...all].slice(0, 40));

      const land = () => {
        setFlights([]);
        setHidden([]);
        show(next);
      };

      if (kind === "draw_deck") {
        show(moving);
        const card = mine ? next.drawn_card : null;
        await fly([{ from: "deck", to: hand, fromRect, card, endUp: mine }]);
        land();
        if (!mine) setBotHeld({ card: null });
        return { card };
      }

      if (kind === "draw_discard") {
        const card = before.discard_top;
        show(moving);
        await fly([
          { from: "discard", to: hand, fromRect, card, startUp: true, endUp: true },
        ]);
        land();
        if (!mine) setBotHeld({ card });
        return { card };
      }

      if (kind === "replace_self" || kind === "discard_drawn") {
        const card = mine ? before.drawn_card : (held?.card ?? null);
        const top = next.discard_top;
        // Keep the old discard showing until the new one lands on it.
        show({ ...moving, discard_top: before.discard_top });
        setBotHeld(null);
        if (kind === "discard_drawn") {
          await fly([
            { from: hand, to: "discard", fromRect, card: top, startUp: mine, endUp: true },
          ]);
        } else {
          const slot = `${me}-${params.slot}`;
          setHidden([slot]);
          await fly([
            { from: hand, to: slot, fromRect, card, startUp: !!card },
            { from: slot, to: "discard", card: top, endUp: true, delay: 90 },
          ]);
        }
        return land();
      }

      if (kind === "blind_swap" || kind === "king_swap") {
        const a = `${me}-${params.my_slot}`;
        const b = `${them}-${params.opp_slot}`;
        setHidden([a, b]);
        show(moving);
        await fly([
          { from: a, to: b, fromRect, ms: 620, arc: 34 },
          { from: b, to: a, ms: 620, arc: -34 },
        ]);
        land();
        if (mine && kind === "king_swap") await flash([a, b], 3000);
        return;
      }

      show(next);
      if (kind === "call_cambio") {
        setKnock(true);
        smash();
        await wait(1400);
        setKnock(false);
      } else {
        const slot = `${kind === "peek_self" ? me : them}-${params.slot}`;
        if (mine) return flash([slot], 2600);
        setLifted(slot);
        await wait(950);
        setLifted(null);
      }
    },
    [flash, fly, show],
  );

  const settle = useCallback(
    (state) => {
      setFlights([]);
      setHidden([]);
      setBotHeld(null);
      setGame(state);
      show(state.observation);
    },
    [show],
  );

  /** Let the bot move until it is your turn again. */
  const runBot = useCallback(
    async (state) => {
      const bot = BOTS[state.agent].name;
      let held = null;
      if (!state.done && state.observation.turn === 1) setSaying(say(state.agent, "think"));
      while (!state.done && state.observation.turn === 1) {
        setThinking(true);
        const [reply] = await Promise.all([post("/bot"), wait(550)]);
        setThinking(false);
        const { kind, params } = reply.event;
        const card = kind === "draw_discard" ? viewRef.current.discard_top : held?.card;
        setSaying(say(state.agent, kind, { card, slot: params.opp_slot ?? params.slot }));
        held = await actOut(reply.event, bot, held);
        state = reply.state;
      }
      return state;
    },
    [actOut],
  );

  /** Run one thing at a time, and recover if it fails. */
  const run = useCallback(
    async (work) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setBusy(true);
      setError(null);
      try {
        settle(await work());
      } catch (err) {
        setError(err.message);
        setThinking(false);
        setSaying(null);
        setShown([]);
        // Get back in step with the server so the game can go on.
        await call("/state").then(settle, () => {});
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
    },
    [settle],
  );

  const act = useCallback(
    (action, fromRect) =>
      run(async () => {
        setSaying(null);
        const { event, state } = await post("/action", action);
        await actOut(event, BOTS[state.agent].name, null, fromRect);
        return runBot(state);
      }),
    [actOut, run, runBot],
  );

  const deal = useCallback(
    (agent) =>
      run(async () => {
        const state = await post(`/reset?agent=${agent}`);
        const spots = [0, 1, 2, 3].flatMap((i) => [`me-${i}`, `opp-${i}`]);
        setLog([]);
        setSaying(null);
        setShown([]);
        setGame(state);
        show({ ...state.observation, phase: "moving" });
        setHidden(spots);
        setPhase("playing");
        await wait(60); // let the table appear before measuring it
        await fly(
          spots.map((to, i) => ({ from: "deck", to, ms: 300, delay: i * 85 })),
        );
        setFlights([]);
        setHidden([]);
        setLog([{ text: "Two cards are yours to memorize.", cards: [null, null] }]);
        await flash(["me-0", "me-1"], 4500);
        return state;
      }),
    [flash, fly, run, show],
  );

  const load = useCallback(async () => {
    try {
      const state = await call("/state");
      setError(null);
      setGame(state);
      show(state.observation);
      const underway =
        !state.done &&
        (state.observation.turn_count > 0 ||
          state.observation.phase !== "start_turn");
      setPhase(underway ? "playing" : "lobby");
      // The page may have been closed while the bot was mid-turn.
      if (underway && state.observation.turn === 1) run(() => runBot(state));
    } catch (err) {
      setError(err.message);
    }
  }, [run, runBot, show]);

  useEffect(() => {
    const start = setTimeout(load, 0);
    return () => clearTimeout(start);
  }, [load]);

  return {
    game, view, phase, error, busy, thinking, log,
    flights, hidden, shown, botHeld, lifted, knock, saying,
    act, deal, load,
    openLobby: () => setPhase("lobby"),
    clearError: () => setError(null),
    skip: () => skipRef.current?.(),
  };
}
