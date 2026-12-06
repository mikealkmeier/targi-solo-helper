# targi-solo-helper

Ein Spielbegleiter im Browser für das Brettspiel Targi: Rundenablauf, Punktezählung und Regelnachschlagen am echten Spielbrett.

**App öffnen:** <https://mikealkmeier.github.io/targi-solo-helper/>

Anforderungen: [`docs/spec.md`](docs/spec.md) · Begriffe: [`GLOSSARY.md`](GLOSSARY.md) · Entscheidungen: [`docs/adr/`](docs/adr/)

## Entwicklung

Statische Seite ohne Build-Schritt. Voraussetzung: Node.js (für die Tests) und Python (für den lokalen Server).

```sh
npm install      # einmalig: Vitest
npm test         # Testsuite der Spiellogik
npm run serve    # Seite unter http://127.0.0.1:8080/
npm run bump     # neue Versionsnummer an allen Dateiverweisen, vor jedem Merge auf main
```

Die Seite braucht einen lokalen Server, weil Browser ES-Module nicht von `file://` laden.

Das Layout prüfen die Tests nicht. Für die Kopfleiste am 360 px breiten Handy: `scripts/measure-topbar.js` in die Browser-Konsole der laufenden Seite einfügen; es gibt Höhe und Lage von Titel, „Aufgaben“ und Rundenanzeige als Tabelle aus (#43).

Jeder Verweis auf eine eigene Datei (`index.html`, Importe in `src/`) trägt dieselbe Versionsnummer `?v=…`. Sonst kombiniert der Browser nach einem Deploy neues HTML mit alten Skripten aus dem Cache, und die Seite bricht ab (#19). Wer Dateien ändert, ruft vor dem Merge `npm run bump` auf; ein Test prüft, dass alle Verweise dieselbe Nummer tragen.

Der Workflow `.github/workflows/test.yml` führt `npm test` bei jedem PR und jedem Push auf `main` auf GitHub aus; ein roter Lauf zeigt sich am PR.

## Aufbau

- `src/game.js`: Spiellogik, die einzige Test-Seam. Kennt weder DOM noch Speicher. Der Würfel wird hineingereicht.
- `src/rules.js`: Tabellen der Solo-Regel in eigenen Worten
- `src/ui.js`, `index.html`, `style.css`: Oberfläche
- `test/`: Vitest-Tests der Spiellogik
