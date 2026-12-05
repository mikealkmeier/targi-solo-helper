// Oberfläche: renders the state and sends actions to the Spiellogik. No game logic here.

import { LAST_ROUND, andyRoll, applyAction, boardPlan, currentStep, newGame, nextAction } from './game.js';

const rollD12 = () => Math.floor(Math.random() * 12) + 1;

// Until #5 (storage, confirmed „Neue Partie“), reloading the page starts a new game.
let state = newGame({}, rollD12);

const START_PLAYER_TEXT = { micha: 'Du beginnst diese Runde', andy: 'Andy beginnt diese Runde' };

/**
 * Per step: status text, the text when the last tap also rolled for Andy (his
 * move is named first), and the label of the button that sends the next action.
 */
const STEPS = {
  micha: { text: 'Du setzt', afterAndy: (andyText) => `${andyText}, dann du`, button: 'Gesetzt' },
  roundEnd: {
    text: 'Alle Targi gesetzt',
    afterAndy: (andyText) => `${andyText}. Alle Targi gesetzt`,
    button: 'Runde beenden',
  },
  gameOver: { text: 'Partie zu Ende', button: null },
};

const andyPlacesText = ({ edgeCard }) => `Andy setzt auf Karte ${edgeCard.number} (${edgeCard.name})`;

const el = (id) => document.getElementById(id);

const ANDY_LABEL = { current: ', Andy setzt hier', earlier: ', Andy hat hier gesetzt' };

/** Draws the Brettplan cells around the centre, exactly as the Spiellogik describes them. */
function renderBoard() {
  const board = el('board');
  board.querySelectorAll('.board-cell').forEach((cell) => cell.remove());
  for (const cell of boardPlan(state)) {
    const div = document.createElement('div');
    div.className = 'board-cell';
    div.style.gridRow = String(cell.row + 1);
    div.style.gridColumn = String(cell.col + 1);
    div.textContent = String(cell.card);
    div.toggleAttribute('data-corner', cell.corner);
    div.toggleAttribute('data-robber', cell.robber);
    if (cell.andyMark) div.dataset.andy = cell.andyMark;
    div.setAttribute(
      'aria-label',
      `Karte ${cell.card}${ANDY_LABEL[cell.andyMark] ?? ''}${cell.robber ? ', Räuber' : ''}`,
    );
    board.append(div);
  }
}

function render() {
  const step = currentStep(state);
  const view = STEPS[step];
  const over = step === 'gameOver';
  const andy = andyRoll(state);

  el('round').textContent = `Runde ${state.round} / ${LAST_ROUND}`;
  el('step').textContent = andy?.justRolled && view.afterAndy ? view.afterAndy(andyPlacesText(andy)) : view.text;
  el('start-player').hidden = over;
  el('start-player').textContent = START_PLAYER_TEXT[state.startPlayer];
  el('reminder').hidden = step !== 'roundEnd';
  el('next').hidden = !view.button;
  el('next').textContent = view.button ?? '';

  el('placement').hidden = over;
  el('placement-roll').hidden = !andy;
  el('placement-roll').textContent = andy ? String(andy.roll) : '';
  el('placement-nth').hidden = !andy;
  el('placement-nth').textContent = andy ? `Andys ${andy.nth}. von ${andy.of}` : '';
  el('placement-card').textContent = andy
    ? `Karte ${andy.edgeCard.number}, ${andy.edgeCard.name}`
    : 'Noch kein Einsetzwurf in dieser Runde.';
  renderBoard();
}

el('next').addEventListener('click', () => {
  state = applyAction(state, { type: nextAction(state) }, rollD12);
  render();
});

render();
