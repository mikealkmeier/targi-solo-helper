# targi-solo-helper

Ein Spielbegleiter im Browser für das Brettspiel Targi: Rundenablauf, Punktezählung und Regelnachschlagen am echten Spielbrett.

**App öffnen:** <https://mikealkmeier.github.io/targi-solo-helper/>

Anforderungen: [`docs/spec.md`](docs/spec.md) · Begriffe: [`GLOSSARY.md`](GLOSSARY.md) · Entscheidungen: [`docs/adr/`](docs/adr/)

## Entwicklung

Statische Seite ohne Build-Schritt. Voraussetzung: Node.js (für die Tests; die passenden Versionen nennt `engines.node` in `package.json`, der Test-Workflow liest sie von dort) und Python (für den lokalen Server).

```sh
npm install      # einmalig: Vitest
npm test         # Testsuite der Spiellogik
npm run serve    # Seite unter http://127.0.0.1:8080/
npm run bump     # neue Versionsnummer an allen Dateiverweisen, vor jedem Merge auf main
```

Die Seite braucht einen lokalen Server, weil Browser ES-Module nicht von `file://` laden.

Das Layout prüfen die Tests nicht. Für die Kopfleiste am 360 px breiten Handy: `scripts/measure-topbar.js` in die Browser-Konsole der laufenden Seite einfügen; es gibt Höhe und Lage von Titel, „Aufgaben“ und Rundenanzeige als Tabelle aus (#43). Für Brettplan und Weiter-Knopf in sieben Fenstergrößen vom Desktop bis zum kleinen Handy: `scripts/measure-board.js`; es tippt sich durch Runde 1 und zeigt je Größe Brettplan-Kante, ob alles ins Fenster passt und die y-Positionen (#49). Eine Prüfung der Stilregeln ersetzt diese Messung nicht: In #49 waren die Tests grün, und doch blieb der Brettplan in Chrome stets auf der Untergrenze.

Jeder Verweis auf eine eigene Datei (`index.html`, Importe in `src/`) trägt dieselbe Versionsnummer `?v=…`. Sonst kombiniert der Browser nach einem Deploy neues HTML mit alten Skripten aus dem Cache, und die Seite bricht ab (#19). Wer Dateien ändert, ruft vor dem Merge `npm run bump` auf; ein Test prüft, dass alle Verweise dieselbe Nummer tragen.

Der Workflow `.github/workflows/test.yml` führt `npm test` bei jedem PR und jedem Push auf `main` auf GitHub aus; ein roter Lauf zeigt sich am PR.

## Aufbau

- `src/game.js`: Spiellogik, die Haupt-Test-Seam. Kennt weder DOM noch Speicher. Der Würfel wird hineingereicht.
- `src/rules.js`: Tabellen der Solo-Regel in eigenen Worten
- `src/ui.js`, `index.html`, `style.css`: Oberfläche
- `src/title-image.js`: das Titelbild beim Öffnen der Seite; verschwindet nach 2 Sekunden oder per Tipp
- `assets/`: Bilder aus dem Spiel, verkleinert unter 200 KB, jedes mit Quelle in `assets/QUELLEN.md` (ADR 0001)
- `test/`: Vitest-Tests der Spiellogik, dazu Prüfungen von Stilregeln, Dateiverweisen, Bildern und Titelbild
