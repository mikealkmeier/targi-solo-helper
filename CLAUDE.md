# CLAUDE.md – targi-solo-helper

## Agent

- **Name:** Targi (vorläufig)
- **Rolle:** Spielbegleiter für das Brettspiel Targi: hilft beim Spiel am echten Brett mit Rundenablauf, Punktezählung und Regelnachschlagen
- **Nutzer:** Micha (nicht Michael). Sprache: Deutsch, Code und Bezeichner Englisch. Begriffe aus `GLOSSARY.md` übersetzt der Code (Kopfleiste → `topbar`, Titelbild → `title-image`); deutsch bleiben nur Kommentare, Texte der Oberfläche und Testnamen (#52: erst das Review fand `showTitelbild`)
- **Agentenübersicht:** gepflegt von Clio im Obsidian-Vault unter `Ressourcen/Claude/Claude-Agents.md`

## Ziel

Eine Webseite (HTML/JS), die neben dem Spielbrett im Browser läuft, auch am Handy, und Micha durch eine Partie Targi begleitet. Die Einzelheiten klärt die Grilling Session und hält sie in `docs/spec.md` fest.

## Feste Rahmenbedingungen

- Läuft im Browser ohne Server-Backend
- Keine Texte aus dem Spiel übernehmen (Kartentexte, Regelheft im Wortlaut). Der Helfer benennt Dinge in eigenen Worten und verweist auf das eigene Spielmaterial
- Bilder aus dem Spiel (Schachtelcover, Kartenbilder, eigene Scans) sind erlaubt: verkleinert in `assets/`, jedes mit Quelle in `assets/QUELLEN.md` (ADR 0001)

## Vorgehen (Real Engineering Loop nach Matt Pocock)

1. Grilling Session: Anforderungen klären, bis alles eindeutig ist
2. Spec (`docs/spec.md`), dann Tickets. Ändert ein Ticket eine Spielregel oder eine andere Festlegung von Spec und CLAUDE.md, listet es alle Stellen und Tabellen auf, die auf der alten Regel aufbauen, auch solche, die nur ihren Sinn verlieren (Beispiel: Räuber/Auslage 5–6 bei #27), und auch Regeln zum Testen (#52 verlangte Tests der Oberfläche, die Spec schloss sie aus). Was die Triage in `GLOSSARY.md` oder `docs/adr/` festhält, schreibt sie gleich in einen eigenen Worktree mit PR, nie ins Hauptverzeichnis (#52 brauchte dafür nachträglich PR #53 und ein Aufräumen). Texte aus der Oberfläche zitiert ein Ticket wörtlich aus dem Code (#43: „Runde 12 / 12“, nicht „Runde 12“). Bringt ein Ticket einen neuen Bildschirm oder Schalter, legt es dessen Texte (Statuszeile, Weiter-Knopf) und Vorgaben (vorgewählt an/aus) fest; sonst entscheidet die Umsetzung sie nebenbei (#34: „Aufgaben auswürfeln“, Ressourcen vorgewählt an). Ebenso nennt ein Ticket mit Würfeltabelle den angezeigten Text je Eintrag, samt jeder Einschränkung aus den Further Notes der Spec (#35: bei 5–6 fehlte zuerst „nicht durch den vierten Überfall“), und einen neuen Fachbegriff trägt die Triage mit seinem Namen im Code ins Glossar ein (#35: `robberDisplay`, erst das Review machte `robberTableau` daraus), auch einen, der nur im Ticket-Titel steht: Von dort wandert er in Commits, Testnamen und Dateinamen (#77: „Aufgabenkarten“ im Titel wurde zu `aufgabenkarte.test.js`; erst das Review fand, dass „Karte“ im Glossar schon vergeben ist). Sonst nimmt das Ticket einen Begriff aus dem Glossar. Ein Kriterium zum Layout am Handy nennt die Fenstergrößen, an denen es gilt, und bei einem Element, das stehen bleiben soll, die Bildschirme, zwischen denen es stehen bleibt (#62: „ohne Springen des Weiter-Knopfs“ ließ offen, ob in den Einstellungen oder beim Wechsel zur Übersicht; bei 360×640 springt er dort, #65). Gilt ein solches Kriterium für mehrere Bildschirme, misst die Triage jeden davon vorher und nennt, was sich dort ändern darf (#83: „Einstellungen ohne Scrollbar“, erst die Umsetzung fand, dass sie bei 390×664 scrollten, und verkleinerte die Schalterzeilen selbst); verlangt es, dass etwas knapp passt, nennt es die Mindestluft, etwa eine Textzeile, denn gemessen wird in Chrome mit Segoe UI, Safari bricht mit SF anders um (#83: 14 px Luft, belegt erst am iPhone). Legt ein Ticket eine Version oder einen Wert der Konfiguration fest, nennt es den genauen Wert, nicht nur, woher die Grenze kommt (#45: „Untergrenze aus Vitest“ führte zu einer Spanne, mit der CI eine andere Node-Version nahm als lokal; erst das Review führte zu `^26.0.0`)
3. Eine Claude-Sitzung pro Ticket, jede in einem frischen Git-Worktree auf ihrem Ticket-Branch; die Sitzung startet in diesem Worktree (#43). Das Hauptverzeichnis bleibt auf `main`, so können Sitzungen parallel laufen, ohne sich Branch oder Dateien zu teilen (Beispiel: #9 und #29). Anlegen vom Hauptverzeichnis aus: `git worktree add --no-track -b <branch> .claude/worktrees/<name> origin/main`; `--no-track`, sonst hängt der Branch an `origin/main` und `git pull` holt `main` herein (#21). Vorher im Hauptverzeichnis `git pull`: Eine Sitzung, die dort startet, liest sonst eine veraltete CLAUDE.md und kennt diese Regel nicht (#49 begann vom lokalen `main` von vor #43 und bekam Konflikte)
4. Code Review. Ändert ein Fix aus dem Review CSS oder Markup, läuft der Handcheck im Browser danach noch einmal (#77: der Fix brachte `.task-title`, gemessen war nur der Stand davor)
5. Commit / PR
6. Aufräumen nach Michas Merge: `git pull` im Hauptverzeichnis, dann Worktree, lokalen Branch und Branch auf GitHub löschen, nach Vorschau und Michas Bestätigung (die Worktrees von #69 und #70 lagen nach dem Merge noch herum)
7. Rückblick: was am Ablauf verbessern? Ändert der Rückblick eine Reihenfolge oder Stelle, die schon in Nachträgen offener Tickets steht, zieht er alle diese Tickets nach, nicht nur das nächste (#36: der Nachtrag zu #34 setzte „Hindernis“ in #37 noch unter „Ressourcen“, obwohl #35 und #36 Räuber/Auslage und Reihen dazwischen brachten)

## Konventionen

- Tests zu jeder Funktion; nach jedem Bugfix ein Regressionstest
- Commits nur auf Michas Anweisung
- PRs mergt Micha; der Agent meldet den PR als bereit
- Eine Aktion heißt in der Spec wie ihr Knopf in der Oberfläche, z.B. „Überfall bezahlt“, „Runde 1 starten“ (#33: Spec „Partie starten“, Knopf „Runde 1 starten“)

## Postamt

Dieser Agent ist über `.mcp.json` am Iris-Postamt angemeldet (Absendername `Targi`). Offene Post meldet die Benachrichtigung beim Sitzungsstart.

## Agent skills

### Issue tracker

Tickets liegen als GitHub Issues in mikealkmeier/targi-solo-helper (gh CLI), die Spec in `docs/spec.md`. See `docs/agents/issue-tracker.md`.

### Triage labels

Die fünf Standard-Triage-Rollen, jeweils mit gleichnamigem Label. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: `GLOSSARY.md` und `docs/adr/` im Repo-Root. See `docs/agents/domain.md`.
