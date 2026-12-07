// Oberfläche: renders the state and sends actions to the Spiellogik. No game logic here.

import {
  LAST_ROUND,
  andyRoll,
  applyAction,
  boardPlan,
  currentStep,
  newGame,
  nextAction,
  shownRound,
  statusNote,
  tasks,
} from './game.js?v=202612071143';
import { showTitleImage } from './title-image.js?v=202612071143';

// First of all, so that an error further down can never leave the app covered.
showTitleImage(document.getElementById('title-image'));

const rollD12 = () => Math.floor(Math.random() * 12) + 1;

// Until #5 (storage, confirmed „Neue Partie“), reloading the page starts a new game.
// No game yet while the Einstellungen show: their button creates it.
let state = null;

/** The Einstellungen screen, before a game exists: not a step of the Spiellogik. */
const SETTINGS_VIEW = { text: 'Neue Partie', button: 'Aufgaben auswürfeln' };

/** The settings for newGame, read from the switches. */
const chosenSettings = () => ({ resources: el('setting-resources').checked });

/** Per note: the second line of the Statuszeile, and whether it is a highlighted reminder. */
const STATUS_NOTES = {
  michaStarts: { text: 'Du beginnst diese Runde', reminder: false },
  andyStarts: { text: 'Andy beginnt diese Runde', reminder: false },
  discardAndyCards: { text: 'Andys Karten abwerfen', reminder: true },
};

/**
 * Per step: status text, the text when the last tap also rolled for Andy (his
 * move is named first), and the label of the button that sends the next action.
 */
const STEPS = {
  overview: { text: 'Deine Aufgaben', button: 'Runde 1 starten' },
  raid: { text: 'Überfall!', button: 'Überfall bezahlt' },
  finalRaid: { text: 'Letzter Überfall!', button: 'Überfall bezahlt' },
  micha: { text: 'Du setzt', afterAndy: (andyText) => `${andyText}, dann du`, button: 'Gesetzt' },
  roundEnd: {
    text: 'Alle Targi gesetzt',
    afterAndy: (andyText) => `${andyText}. Alle Targi gesetzt`,
    button: 'Runde beenden',
  },
  gameOver: { text: 'Partie zu Ende', button: null },
};

// The card itself shows on the Brettplan; the counter keeps the text changing
// when Andy rolls the same card twice in a round.
const andyCountText = ({ nth }) => `Andys ${nth}. Figur gesetzt`;

const el = (id) => document.getElementById(id);

/** Per area of an Aufgabe: its name and what it asks for, in our own words. */
const TASK_VIEWS = {
  victoryPoints: { name: 'Siegpunktaufgabe', text: (task) => `mindestens ${task.points} Siegpunkte am Spielende` },
  resources: { name: 'Ressourcen', text: (task) => `am Spielende ${task.goods} besitzen` },
};

/** The roll, and for an even roll under the Grundspiel-Regel the entry it counts as. */
const rollText = (task) =>
  task.entry !== undefined && task.entry !== task.roll ? `Wurf ${task.roll}, gilt als ${task.entry}` : `Wurf ${task.roll}`;

/** Fills a list with Aufgaben: name, meaning and the roll it came from. */
function renderTasks(list, gameTasks) {
  list.replaceChildren(
    ...gameTasks.map((task) => {
      const view = TASK_VIEWS[task.area];
      const item = document.createElement('li');
      const name = document.createElement('strong');
      name.textContent = view.name;
      const text = document.createElement('span');
      text.textContent = view.text(task);
      const roll = document.createElement('span');
      roll.className = 'task-roll';
      roll.textContent = rollText(task);
      item.append(name, text, roll);
      return item;
    }),
  );
}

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
  const overview = step === 'overview';
  const andy = andyRoll(state);

  const round = shownRound(state);
  el('round').textContent = round === null ? 'Spielende' : `Runde ${round} / ${LAST_ROUND}`;
  el('step').textContent = andy?.justRolled && view.afterAndy ? view.afterAndy(andyCountText(andy)) : view.text;
  const note = STATUS_NOTES[statusNote(state)];
  el('status-note').textContent = note?.text ?? '';
  el('status-note').toggleAttribute('data-reminder', Boolean(note?.reminder));
  el('next').hidden = !view.button;
  el('next').textContent = view.button ?? '';

  // In the Übersicht the Aufgaben show in place of the Brettplan, so the button to show them is not needed.
  el('overview').hidden = !overview;
  if (overview) renderTasks(el('overview-tasks'), tasks(state));
  el('show-tasks').hidden = overview;
  el('placement').hidden = over || overview;
  el('card-name').textContent = andy ? andy.edgeCard.name : '';
  renderBoard();
}

/** The Einstellungen: only the switches and the button that rolls the Aufgaben. */
function renderSettings() {
  el('round').textContent = '';
  el('step').textContent = SETTINGS_VIEW.text;
  el('status-note').textContent = '';
  el('status-note').removeAttribute('data-reminder');
  el('next').hidden = false;
  el('next').textContent = SETTINGS_VIEW.button;
  el('show-tasks').hidden = true;
  el('overview').hidden = true;
  el('placement').hidden = true;
}

function renderScreen() {
  el('settings').hidden = state !== null;
  if (state === null) renderSettings();
  else render();
}

el('next').addEventListener('click', () => {
  state =
    state === null ? newGame(chosenSettings(), rollD12) : applyAction(state, { type: nextAction(state) }, rollD12);
  renderScreen();
});

el('show-tasks').addEventListener('click', () => {
  renderTasks(el('dialog-tasks'), tasks(state));
  el('tasks-dialog').showModal();
});

renderScreen();
