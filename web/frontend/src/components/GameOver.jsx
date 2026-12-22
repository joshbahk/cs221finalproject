export function GameOver({ scores, bot, onAgain, onLobby }) {
  const { you, opponent } = scores;
  const result = you < opponent ? "You win!" : you > opponent ? `${bot} wins` : "It's a tie";
  return (
    <section className="result" aria-live="polite">
      <h2>{result}</h2>
      <p>You {you}, {bot} {opponent}. Lowest wins.</p>
      <div className="result-actions">
        <button type="button" className="btn btn--main" onClick={onAgain}>Deal again</button>
        <button type="button" className="btn" onClick={onLobby}>Change player</button>
      </div>
    </section>
  );
}
