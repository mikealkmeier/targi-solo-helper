// Oberfläche: renders the state and sends actions to the Spiellogik. No game logic here.

import { LAST_ROUND, applyAction, currentStep, newGame } from './game.js';

const rollD12 = () => Math.floor(Math.random() * 12) + 1;

let state = newGame({}, rollD12);

const START_PLAYER_TEXT = { micha: 'Du beginnst diese Runde', andy: 'Andy beginnt diese Runde' };

/** Per step: status text, button label and the action the button sends (null = new game). */
const STEPS = {
  micha: { text: 'Du setzt', button: 'Gesetzt', action: 'michaPlaces' },
  andy: { text: 'Andy setzt', button: 'Andy setzt', action: 'andyPlaces' },
  roundEnd: { text: 'Alle Targi gesetzt', button: 'Runde beenden', action: 'endRound' },
  gameOver: { text: 'Partie zu Ende', button: 'Neue Partie', action: null },
};

const el = (id) => document.getElementById(id);

function render() {
  const step = currentStep(state);
  const view = STEPS[step];

  const over = step === 'gameOver';

  el('round').textContent = `Runde ${state.round} / ${LAST_ROUND}`;
  el('step').textContent = view.text;
  el('start-player').hidden = over;
  el('start-player').textContent = START_PLAYER_TEXT[state.startPlayer];
  el('reminder').hidden = step !== 'roundEnd';
  el('next').textContent = view.button;

  el('placement-roll').parentElement.hidden = over;
  const last = state.andyPlacements.at(-1);
  el('placement-roll').hidden = !last;
  el('placement-roll').textContent = last ? String(last.roll) : '';
  el('placement-card').textContent = last
    ? `Karte ${last.edgeCard.number}, ${last.edgeCard.name}`
    : 'Noch kein Einsetzwurf in dieser Runde.';
}

el('next').addEventListener('click', () => {
  const { action } = STEPS[currentStep(state)];
  state = action ? applyAction(state, { type: action }, rollD12) : newGame({}, rollD12);
  render();
});

render();
