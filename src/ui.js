// Oberfläche: renders the state and sends actions to the Spiellogik. No game logic here.

import { applyAction, newGame } from './game.js';

/** A fair W12 using the browser's crypto RNG. */
function rollD12() {
  const max = 2 ** 32 - (2 ** 32 % 12); // reject the biased tail
  const buf = new Uint32Array(1);
  do crypto.getRandomValues(buf);
  while (buf[0] >= max);
  return (buf[0] % 12) + 1;
}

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
