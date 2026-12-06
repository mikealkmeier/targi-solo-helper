// Measures the Kopfleiste on a 360 px wide phone (#43): paste into the browser console
// on the page served by `npm run serve`. Loads the page into a 360 px iframe, so the
// game in the tab itself stays untouched, and prints one table row per case:
// the Übersicht (Aufgaben button hidden), round 1, and the longest round texts.
// Expect: same height in every row, title and round at the same top/left in the
// Übersicht and in round 1, overflow 0.
(async () => {
  const frame = document.createElement('iframe');
  frame.style.cssText = 'width:360px;height:740px;position:fixed;top:0;left:0;z-index:99;border:0;background:#fff';
  frame.src = `${location.pathname}?measure=${Date.now()}`;
  document.body.append(frame);
  await new Promise((resolve) => { frame.onload = resolve; });

  const doc = frame.contentDocument;
  const box = (selector) => {
    const element = doc.querySelector(selector);
    if (element.hidden) return '–';
    const { left, right, top } = element.getBoundingClientRect();
    return `${Math.round(left)}–${Math.round(right)} @${Math.round(top)}`;
  };
  const measure = (name) => ({
    case: name,
    height: Math.round(doc.querySelector('.topbar').getBoundingClientRect().height),
    title: box('h1'),
    aufgaben: box('#show-tasks'),
    round: box('#round'),
    overflow: doc.documentElement.scrollWidth - doc.documentElement.clientWidth,
  });

  const rows = [measure('Übersicht')];
  doc.getElementById('next').click();
  rows.push(measure(doc.getElementById('round').textContent));
  for (const text of ['Runde 12 / 12', 'Spielende']) {
    doc.getElementById('round').textContent = text;
    rows.push(measure(text));
  }
  console.table(rows);
  frame.remove();
})();
