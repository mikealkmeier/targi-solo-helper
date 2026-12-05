// Oberfläche: renders the state and sends actions to the Spiellogik. No game logic here.

import { applyAction, newGame } from './game.js';

const rollD12 = () => Math.floor(Math.random() * 12) + 1;

let state = newGame({}, rollD12);

const rollEl = document.getElementById('placement-roll');
const cardEl = document.getElementById('placement-card');

function render() {
  const last = state.andyPlacements.at(-1);
  if (!last) return;
  rollEl.hidden = false;
  rollEl.textContent = String(last.roll);
  cardEl.textContent = `Karte ${last.edgeCard.number}, ${last.edgeCard.name}`;
}

document.getElementById('andy-places').addEventListener('click', () => {
  state = applyAction(state, { type: 'andyPlaces' }, rollD12);
  render();
});

render();
