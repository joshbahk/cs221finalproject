# Cambio CS221 Final Project

![First page: choose Lucky, Planner or Dreamer to play against](images/choose-player.png)

This project models Cambio as a hidden-information stochastic game. We implement a two-player Cambio simulator, generate self-play data from bots, and compare baseline agents against an information-set Monte Carlo planning agent.

The simulator tracks the full true game state, while agents only receive observations containing the cards they are allowed to know.

## Screens

### Choose a player

| Bot | How it plays |
|---|---|
| **Lucky** (random) | Picks any legal move at random. |
| **Planner** (expectimax) | Looks ahead through its possible moves and picks the best expected result. |
| **Dreamer** (Monte Carlo) | Tries each move in many random simulated games and picks the best average. |

| Learn how a bot thinks | Memorize two cards |
|---|---|
| ![Dreamer's card turned over to explain Monte Carlo](images/algorithm-info.png) | ![Start of a game with two of your cards face up](images/memorize.png) |

### Play

| Swap or discard | The bots talk as they play |
|---|---|
| ![Holding a drawn card against Dreamer](images/your-turn.png) | ![Lucky taking a joker and saying so in a speech bubble](images/speech-bubble.png) |
| **Spy on a card** | **Trade cards** |
| ![One of Planner's cards turned face up](images/spy.png) | ![One of your cards picked up, ready to trade with Dreamer](images/trade.png) |
| **Look back at every move** | **Learn the rules** |
| ![List of the moves so far with small cards](images/moves.png) | ![How to Play panel with small card pictures](images/how-to-play.png) |

### Call it

![Cambio! across the table after calling it](images/call-it.png)

| Win | Lose |
|---|---|
| ![You Win card with both hands and totals](images/you-win.png) | ![You Lose card with both hands and totals](images/you-lose.png) |

### Every screen size

![The first page, a game and the result on a phone](images/phones.png)

| Phone held sideways | Tablet |
|---|---|
| ![A game on a phone held sideways](images/phone-sideways.png) | <img src="images/tablet.png" alt="A game on a tablet" width="300"> |

## Run

Install dependencies:

```bash
pip install -r requirements.txt
```

Run tests:

```bash
PYTHONPATH=src python3 -m pytest
```

Play against the placeholder random bot in the terminal:

```bash
PYTHONPATH=src python3 -m cambio.cli
```

## Running the Project

To run the project locally, open two terminal windows from the project root directory.

### Backend

Start the FastAPI backend server:

```bash
uvicorn web.backend.server:app --reload
```

### Frontend

In a second terminal, start the React frontend:

```bash
cd web/frontend
npm install
npm run dev
```

> Note: `npm install` is only required the first time you set up the project.

### Accessing the Application

Once both servers are running, open the URL displayed by Vite in your browser (typically `http://localhost:5173`).

The frontend will communicate with the FastAPI backend running locally.
