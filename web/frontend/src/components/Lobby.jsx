import { AgentSelector } from "./AgentSelector";

export function Lobby({ agent, onChange, onDeal, onHelp, busy }) {
  return (
    <main className="lobby">
      <h1 className="title">Cambio</h1>
      <p className="lobby-line">Four cards. Two you know. Get the lowest total.</p>
      <AgentSelector selected={agent} onChange={onChange} />
      <button type="button" className="btn btn--main btn--big" onClick={() => onDeal(agent)} disabled={busy}>
        Deal the cards
      </button>
      <button type="button" className="btn" onClick={onHelp}>How to play</button>
    </main>
  );
}
