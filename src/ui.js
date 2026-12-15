// Oberfläche: renders the state and sends actions to the Spiellogik. No game logic here.

import {
  LAST_ROUND,
  andyRoll,
  applyAction,
  boardPlan,
  canEndWithTwelfthCard,
  checklist,
  currentPhase,
  currentStep,
  hindrance,
  isValidVictoryPoints,
  newGame,
  nextAction,
  result,
  roundBonus,
  shownRound,
  startingGoods,
  statusNote,
  tasks,
  victoryTask,
} from './game.js?v=202612150918';
import { showTitleImage } from './title-image.js?v=202612150918';

// First of all, so that an error further down can never leave the app covered.
showTitleImage(document.getElementById('title-image'));

const rollD12 = () => Math.floor(Math.random() * 12) + 1;

// Until #5 (storage, confirmed „Neue Partie“), reloading the page starts a new game.
// No game yet while the Einstellungen show: their button creates it.
let state = null;

/** Per note: the second line of the Statuszeile, and whether it is a highlighted reminder. */
const STATUS_NOTES = {
  michaStarts: { text: 'Du beginnst diese Runde', reminder: false },
  andyStarts: { text: 'Andy beginnt diese Runde', reminder: false },
  discardAndyCards: { text: 'Andys Karten abwerfen', reminder: true },
};

/**
 * Per step: status text (or a function of the game giving it), the text when the
 * last tap also rolled for Andy (his move is named first), and the label of the
 * button that sends the next action.
 */
const STEPS = {
  // Not a step of the Spiellogik: the Einstellungen show before a game exists.
  settings: { text: 'Neue Partie', button: 'Aufgaben auswürfeln' },
  overview: { text: 'Deine Aufgaben', button: 'Runde 1 starten' },
  raid: { text: 'Überfall!', button: 'Überfall bezahlt' },
  finalRaid: { text: 'Letzter Überfall!', button: 'Überfall bezahlt' },
  micha: { text: 'Du setzt', afterAndy: (andyText) => `${andyText}, dann du`, button: 'Gesetzt' },
  roundEnd: {
    text: 'Alle Targi gesetzt',
    afterAndy: (andyText) => `${andyText}. Alle Targi gesetzt`,
    button: 'Runde beenden',
  },
  // The checklist of the Spielende (#6).
  checklist: { text: 'Partie zu Ende', button: 'Auswerten' },
  // „Neue Partie“ is no action of the Spiellogik: the game is over, so it goes back
  // to the Einstellungen without asking; nothing is lost (#6).
  result: { text: (game) => (result(game).victory ? 'Sieg!' : 'Niederlage'), button: 'Neue Partie' },
};

// The card itself shows on the Brettplan; the counter keeps the text changing
// when Andy rolls the same card twice in a round.
const andyCountText = ({ nth }) => `Andys ${nth}. Figur gesetzt`;

const el = (id) => document.getElementById(id);

/** The settings for newGame, read from the switches. */
const chosenSettings = () => ({
  resources: el('setting-resources').checked,
  robberTableau: el('setting-robber-tableau').checked,
  rows: el('setting-rows').checked,
  hindrance: el('setting-hindrance').checked,
});

const rollAsFalls = (task) => `Wurf ${task.roll}`;

/** Grundspiel-Regel: an even roll names the entry it counts as. */
const rollWithEntry = (task) =>
  task.entry === task.roll ? rollAsFalls(task) : `Wurf ${task.roll}, gilt als ${task.entry}`;

/** Per area of an Aufgabe: its name, what it asks for in our own words, and how its roll reads. */
const TASK_VIEWS = {
  victoryPoints: {
    name: 'Siegpunktaufgabe',
    text: (task) => `mindestens ${task.points} Siegpunkte`,
    roll: rollAsFalls,
  },
  resources: { name: 'Ressourcen', text: (task) => `${task.goods} besitzen`, roll: rollWithEntry },
  robberTableau: { name: 'Räuber/Auslage', text: (task) => task.condition, roll: rollAsFalls },
  rows: { name: 'Reihen', text: (task) => task.condition, roll: rollAsFalls },
};

/**
 * One entry of the list: name with the roll it came from in brackets on one
 * line, „Ressourcen (Wurf 6, gilt als 5)“, then the meaning (#77).
 */
function listEntry(nameText, rollText, meaning) {
  const item = document.createElement('li');
  const titleLine = document.createElement('span');
  titleLine.className = 'task-title';
  const name = document.createElement('strong');
  name.textContent = nameText;
  const roll = document.createElement('span');
  roll.className = 'task-roll';
  roll.textContent = `(${rollText})`;
  titleLine.append(name, ' ', roll);
  const text = document.createElement('span');
  text.textContent = meaning;
  item.append(titleLine, text);
  return item;
}

/**
 * Fills a list with the game's Aufgaben, then its Hindernis, if any, as the last
 * entry, set apart from them: a hardship, not a condition at game end (#37).
 */
function renderTaskList(list, game) {
  const entries = tasks(game).map((task) => {
    const view = TASK_VIEWS[task.area];
    return listEntry(view.name, view.roll(task), view.text(task));
  });
  const gameHindrance = hindrance(game);
  if (gameHindrance) {
    const item = listEntry('Hindernis', rollWithEntry(gameHindrance), gameHindrance.effect);
    item.className = 'hindrance';
    entries.push(item);
  }
  list.replaceChildren(...entries);
}

const ANDY_LABEL = { current: ', Andy setzt hier', earlier: ', Andy hat hier gesetzt' };

/** Michas Siegpunkte as entered: a whole number from 0, or null while the field is empty or invalid. */
function enteredVictoryPoints() {
  const value = el('victory-points').value.trim();
  const victoryPoints = value === '' ? NaN : Number(value);
  return isValidVictoryPoints(victoryPoints) ? victoryPoints : null;
}

/** „Auswerten“: Michas Siegpunkte and the areas of the Aufgaben he ticked. */
const evaluation = () => ({
  type: 'evaluate',
  victoryPoints: enteredVictoryPoints(),
  fulfilled: [...el('checklist-tasks').querySelectorAll('input:checked')].map((input) => input.dataset.area),
});

/**
 * The checklist, filled on entering the Spielende: the Siegpunkte field empty with
 * the Siegpunktaufgabe beside it, the Rundenbonus if there is one, and one switch
 * per further Aufgabe, preselected off (#6).
 */
function renderChecklist() {
  el('victory-target').textContent = `Siegpunktaufgabe: mindestens ${victoryTask(state).points}`;
  const bonus = roundBonus(state);
  el('round-bonus').textContent = `Rundenbonus: +${bonus} Siegpunkte`;
  el('round-bonus').hidden = bonus === 0;
  const rows = checklist(state).map((task) => {
    const view = TASK_VIEWS[task.area];
    const row = document.createElement('label');
    row.className = 'setting';
    const input = document.createElement('input');
    input.type = 'checkbox';
    input.dataset.area = task.area;
    const text = document.createElement('span');
    text.className = 'checklist-task';
    const name = document.createElement('strong');
    name.textContent = view.name;
    const meaning = document.createElement('span');
    meaning.textContent = view.text(task);
    text.append(name, meaning);
    row.append(input, text);
    return row;
  });
  el('checklist-tasks').replaceChildren(...rows);
}

/** The Siegpunktaufgabe in the Ergebnis: Michas Siegpunkte, with the Rundenbonus added if there is one. */
function victoryPointsSum({ victoryPoints, roundBonus: bonus, total }, task) {
  const sum = bonus > 0 ? `${victoryPoints} + ${bonus} Rundenbonus = ${total}` : `${total}`;
  return `${sum} Siegpunkte, mindestens ${task.points}`;
}

/** The Ergebnis: every Aufgabe with whether it is fulfilled; the Siegpunktaufgabe with the sum. */
function renderResult() {
  const gameResult = result(state);
  const entries = gameResult.tasks.map((task) => {
    const view = TASK_VIEWS[task.area];
    // The Ergebnis lists copies of the Aufgaben, so compare by area, not by identity.
    const meaning = task.area === victoryTask(state).area ? victoryPointsSum(gameResult, task) : view.text(task);
    const item = listEntry(view.name, task.fulfilled ? 'erfüllt' : 'nicht erfüllt', meaning);
    item.toggleAttribute('data-missed', !task.fulfilled);
    return item;
  });
  el('result-tasks').replaceChildren(...entries);
}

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

/** The Rundenanzeige: „Spielende“ from the fourth Überfall on. */
const roundText = (round) => (round === null ? 'Spielende' : `Runde ${round} / ${LAST_ROUND}`);

/** Shows the Einstellungen while there is no game, otherwise the game's current step. */
function render() {
  const settings = state === null;
  const step = settings ? 'settings' : currentStep(state);
  const view = STEPS[step];
  // The Einstellungen come before a game exists but belong to the Vorbereitung.
  const phase = settings ? 'preparation' : currentPhase(state);
  const over = phase === 'gameEnd';
  const overview = step === 'overview';
  const andy = settings ? null : andyRoll(state);
  const stepText = typeof view.text === 'function' ? view.text(state) : view.text;

  el('round').textContent = settings ? '' : roundText(shownRound(state));
  el('step').textContent = andy?.justRolled && view.afterAndy ? view.afterAndy(andyCountText(andy)) : stepText;
  el('step').dataset.phase = phase;
  const note = settings ? null : STATUS_NOTES[statusNote(state)];
  el('status-note').textContent = note?.text ?? '';
  el('status-note').toggleAttribute('data-reminder', Boolean(note?.reminder));
  el('next').hidden = !view.button;
  el('next').textContent = view.button ?? '';

  el('settings').hidden = !settings;
  // In the Übersicht the Aufgaben show in place of the Brettplan, so the button to show them is not needed.
  el('overview').hidden = !overview;
  if (overview) renderTaskList(el('overview-tasks'), state);
  // In the Spielende the checklist and the Ergebnis show the Aufgaben themselves.
  el('show-tasks').hidden = settings || overview || over;
  el('placement').hidden = settings || over || overview;
  el('twelfth-card-row').hidden = phase !== 'roundPlay';
  el('twelfth-card').hidden = settings || !canEndWithTwelfthCard(state);
  // Only on entering the checklist: a later render must not wipe what Micha entered.
  if (step === 'checklist' && el('checklist').hidden) {
    el('victory-points').value = '';
    renderChecklist();
  }
  el('checklist').hidden = step !== 'checklist';
  el('next').disabled = step === 'checklist' && enteredVictoryPoints() === null;
  el('result').hidden = step !== 'result';
  if (step === 'result') renderResult();
  if (settings || over) return;
  el('card-name').textContent = andy ? andy.edgeCard.name : '';
  renderBoard();
}

/** The action the Weiter-Knopf sends: „Auswerten“ carries what Micha entered. */
const nextButtonAction = () => (nextAction(state) === 'evaluate' ? evaluation() : { type: nextAction(state) });

el('next').addEventListener('click', () => {
  if (state === null) state = newGame(chosenSettings(), rollD12);
  else if (currentStep(state) === 'result') state = null;
  else state = applyAction(state, nextButtonAction(), rollD12);
  render();
});

el('twelfth-card').addEventListener('click', () => {
  state = applyAction(state, { type: 'twelfthCard' }, rollD12);
  render();
});

// „Auswerten“ only once the Siegpunkte are a whole number from 0.
el('victory-points').addEventListener('input', () => {
  el('next').disabled = enteredVictoryPoints() === null;
});

// Michas Startwaren never change, so the Einstellungen get their line once. On a
// phone the line wraps; the no-break space keeps each count with its name.
el('starting-goods').textContent = startingGoods.map(({ count, name }) => `${count} ${name}`).join(' · ');

el('show-tasks').addEventListener('click', () => {
  renderTaskList(el('dialog-tasks'), state);
  el('tasks-dialog').showModal();
});

render();
