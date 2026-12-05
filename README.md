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
```

Die Seite braucht einen lokalen Server, weil Browser ES-Module nicht von `file://` laden.

## Aufbau

- `src/game.js`: Spiellogik, die einzige Test-Seam. Kennt weder DOM noch Speicher. Der Würfel wird hineingereicht.
- `src/rules.js`: Tabellen der Solo-Regel in eigenen Worten
- `src/ui.js`, `index.html`, `style.css`: Oberfläche
- `test/`: Vitest-Tests der Spiellogik
