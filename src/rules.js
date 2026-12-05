// Tables of the Solo-Regel, paraphrased in our own words (see docs/spec.md).

/** Einsetzwurf (W12) → Randkarte where Andy places a Targi figure. Index = roll − 1. */
const EDGE_CARDS = [
  { number: 2, name: 'Adliger' },
  { number: 3, name: 'Datteln' },
  { number: 4, name: 'Salz' },
  { number: 6, name: 'Händler' },
  { number: 7, name: 'Pfeffer' },
  { number: 8, name: 'Datteln' },
  { number: 10, name: 'Fata Morgana' },
  { number: 11, name: 'Silberschmied' },
  { number: 12, name: 'Pfeffer' },
  { number: 14, name: 'Karawane' },
  { number: 15, name: 'Stammeserweiterung' },
  { number: 16, name: 'Salz' },
];

export function edgeCardForRoll(roll) {
  const card = EDGE_CARDS[roll - 1];
  if (!Number.isInteger(roll) || !card) throw new RangeError(`Invalid W12 roll: ${roll}`);
  return { ...card };
}
