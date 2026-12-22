import sys
from pathlib import Path
from threading import Lock

# file path putting root node
ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "src"
sys.path.insert(0, str(SRC))

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from cambio.actions import Action
from cambio.agents import ExpectimaxAgent, MonteCarloAgent, RandomAgent
from cambio.cards import card_value
from cambio.env import CambioEnv

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

AGENTS = {
    "random": lambda: RandomAgent(),
    "expectimax": lambda: ExpectimaxAgent(),
    "montecarlo": lambda: MonteCarloAgent(),
}

YOU, BOT = 0, 1

# One game at a time, shared by everyone connected to this server.
lock = Lock()
agent_name = "random"
bot = AGENTS[agent_name]()
env = CambioEnv()
env.reset()
drew_from_discard = False
# Bot cards you peeked at that the bot has since replaced.
outdated_peeks: set[int] = set()


def your_view():
    """Everything you are allowed to see right now, and nothing more."""
    view = env.get_observation(YOU).to_json()
    view["turn"] = env.state.current_player

    # The bot's drawn card is secret unless it came from the discard pile.
    if view["turn"] == BOT and not drew_from_discard:
        view["drawn_card"] = None

    view["opponent_cards"] = [
        None if slot in outdated_peeks else card
        for slot, card in enumerate(view["opponent_cards"])
    ]
    return view


def game_state():
    done = env.is_terminal()
    result = {
        "agent": agent_name,
        "observation": your_view(),
        "legal_actions": [a.to_json() for a in env.legal_actions(YOU)],
        "done": done,
    }
    if done:
        you, opponent = env.state.players
        result["hands"] = {
            "you": [c.short_name() for c in you.hand],
            "opponent": [c.short_name() for c in opponent.hand],
        }
        result["scores"] = {
            "you": sum(card_value(c) for c in you.hand),
            "opponent": sum(card_value(c) for c in opponent.hand),
        }
    return result


def play(player, action):
    """Apply one move and describe it, so the page can act it out."""
    global drew_from_discard
    env.step(action)

    if action.kind in ("draw_deck", "draw_discard"):
        drew_from_discard = action.kind == "draw_discard"

    if player == BOT and action.kind == "replace_self":
        outdated_peeks.add(action.get("slot"))
    elif action.kind in ("blind_swap", "king_swap"):
        outdated_peeks.discard(action.get("opp_slot" if player == YOU else "my_slot"))
    elif player == YOU and action.kind == "peek_opponent":
        outdated_peeks.discard(action.get("slot"))

    return {"by": player, **action.to_json(), "view": your_view()}


@app.get("/agents")
def list_agents():
    return {"agents": list(AGENTS.keys())}


@app.get("/state")
def get_state():
    with lock:
        return game_state()


@app.post("/reset")
def reset(agent: str = "random"):
    global bot, agent_name, drew_from_discard
    if agent not in AGENTS:
        raise HTTPException(400, f"Unknown opponent: {agent}")
    with lock:
        agent_name = agent
        bot = AGENTS[agent]()
        env.reset()
        drew_from_discard = False
        outdated_peeks.clear()
        return game_state()


@app.post("/action")
def perform_action(action_data: dict):
    """Your move."""
    with lock:
        if env.is_terminal() or env.state.current_player != YOU:
            raise HTTPException(400, "It isn't your turn.")
        try:
            action = Action.make(action_data["kind"], **action_data.get("params", {}))
            event = play(YOU, action)
        except (KeyError, TypeError, ValueError):
            raise HTTPException(400, "You can't make that move right now.")
        return {"event": event, "state": game_state()}


@app.post("/bot")
def bot_move():
    """One bot move. The page calls this until it is your turn again."""
    with lock:
        if env.is_terminal() or env.state.current_player != BOT:
            raise HTTPException(400, "It isn't the bot's turn.")
        action = bot.choose_action(env.get_observation(BOT), env.legal_actions(BOT))
        event = play(BOT, action)
        return {"event": event, "state": game_state()}
