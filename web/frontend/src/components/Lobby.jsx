import { AgentSelector } from "./AgentSelector";

export function Lobby({ agent, onChange, onDeal, busy }) {
  return (
    <main className="lobby">
      <h1 className="title">Cambio</h1>
      <p className="lobby-credits">by Josh, Gabi, Adam, and Rachel.</p>
      <AgentSelector selected={agent} onChange={onChange} />
      <button
        type="button"
        className="btn btn--main btn--big"
        onClick={() => onDeal(agent)}
        disabled={busy}
      >
        Deal the Cards
      </button>
    </main>
  );
}
