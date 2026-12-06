// Measures the Brettplan and the Weiter-Knopf at the window sizes of #49: paste into the
// browser console on the page served by `npm run serve`. Loads the page into one iframe
// per size, so the game in the tab itself stays untouched, taps through the Übersicht and
// round 1, and prints one table row per size.
// Expect: square board, never below 160; fits "yes" for every size but 1280×400;
// one y position per size (#25); phones 390×844 → 358, 360×800 → 328.
(async () => {
  const sizes = [[1920, 950], [1366, 650], [1280, 551], [1280, 400], [390, 844], [360, 800], [360, 640]];
  const rows = [];
  for (const [width, height] of sizes) {
    const frame = document.createElement('iframe');
    frame.style.cssText = `width:${width}px;height:${height}px;position:fixed;top:0;left:0;z-index:99;border:0;background:#fff`;
    frame.src = `${location.pathname}?measure=${Date.now()}`;
    document.body.append(frame);
    await new Promise((resolve) => { frame.onload = resolve; });

    const doc = frame.contentDocument;
    const rect = (id) => doc.getElementById(id).getBoundingClientRect();
    const boards = new Set();
    const positions = new Set();
    let fits = true;
    doc.getElementById('next').click(); // Übersicht → round 1
    for (let tap = 0; tap < 8; tap++) {
      const board = rect('board');
      const next = rect('next');
      boards.add(`${Math.round(board.width)}×${Math.round(board.height)}`);
      positions.add(`${Math.round(board.top)}/${Math.round(next.top)}`);
      fits &&= next.bottom <= height && doc.documentElement.scrollHeight <= height;
      doc.getElementById('next').click();
    }
    rows.push({
      window: `${width}×${height}`,
      board: [...boards].join(', '),
      fits: fits ? 'yes' : 'scrolls',
      'y board/button': [...positions].join(', '),
    });
    frame.remove();
  }
  console.table(rows);
})();
