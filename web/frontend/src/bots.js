// "how" is a general definition of each algorithm; the code is in src/cambio/agents.py.
export const BOTS = {
  random: {
    name: "Lucky",
    about: "Random",
    how: "Picks any legal move at random. It never checks its cards or plans ahead.",
  },
  expectimax: {
    name: "Planner",
    about: "Expectimax",
    how: "Looks ahead through possible moves. It takes the best result on its own turns and the average result when others move.",
  },
  montecarlo: {
    name: "Dreamer",
    about: "Monte Carlo",
    how: "Tries each move in many random simulated games, then picks the one with the best average result.",
  },
};
