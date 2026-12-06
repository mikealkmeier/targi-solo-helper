# targi-solo-helper

Ein Spielbegleiter für eine Partie Targi, die Micha allein am echten Brett gegen einen imaginären Gegner nach der **Solo-Regel** spielt.

## Sprache

### Partie und Regeln

**Solo-Regel**:
Die Solo-Variante „Targi Solo“ des Spielautors, nach der eine Partie allein gegen **Andy** gespielt wird.
_Avoid_: Solo-Modus, Solo-Anleitung

**Andy**:
Der imaginäre Gegenspieler der **Solo-Regel**; er setzt Targi-Figuren nur, um **Randkarten** zu blockieren, und sammelt weder Waren noch Stammeskarten.
_Avoid_: Andi, Solo-Agent, Bot, Solo-Gegner

**Randkarte**:
Eine der zwölf Karten am Rand des Spielfelds ohne die vier Ecken (1, 5, 9, 13); auf sie setzen Micha und **Andy** ihre Targi-Figuren.
_Avoid_: Feld, Aktionskarte

**Räuber**:
Die Figur, die jede Runde eine Karte im Uhrzeigersinn um das Spielfeld zieht; in Runde r steht sie auf Karte r + 1, beginnend auf Karte 2 (Adliger). Auf den Ecken 5, 9 und 13 löst sie einen Überfall aus.

**Rundenbonus**:
Ein Siegpunkt je Runde, die noch zu spielen gewesen wäre, wenn Micha die Partie durch das Auslegen seiner zwölften Stammeskarte beendet.

### Würfeln

**Einsetzwurf**:
Der Wurf mit dem zwölfseitigen Würfel, der bestimmt, auf welche **Randkarte** **Andy** eine Targi-Figur setzt.
_Avoid_: Bewegung, Zugwurf

**Aufgabe**:
Eine vor der Partie erwürfelte Bedingung, die Micha am Spielende erfüllt haben muss, um gegen **Andy** zu gewinnen; die **Siegpunktaufgabe** ist Pflicht, Aufgaben weiterer Bereiche sind wählbar.
_Avoid_: Spielziel, Ziel

**Siegpunktaufgabe**:
Die Pflicht-**Aufgabe**: die erwürfelte Mindestzahl an Siegpunkten am Spielende.

**Hindernis**:
Eine vor der Partie erwürfelte Erschwernis, die während der ganzen Partie gilt, aber am Ende nicht erfüllt werden muss; höchstens eines pro Partie.
_Avoid_: Hürde, Aufgabe

### Anzeige

**Brettplan**:
Die vereinfachte Darstellung des Kartenrings in der App: 16 Felder, Karte 1 oben links, im Uhrzeigersinn, Ecken 1, 5, 9 und 13. Markiert sind **Andys** **Einsetzwürfe** der laufenden Runde und der **Räuber**.
_Avoid_: Raster, Grid, Karte

**Statuszeile**:
Die zwei Zeilen oben unter der Rundenanzeige: die erste sagt, welcher Schritt dran ist, die zweite, wer die Runde beginnt, am Rundenende stattdessen die Erinnerung, **Andys** Karten abzuwerfen. Keine der beiden Zeilen verändert ihre Höhe, damit **Brettplan** und Weiter-Button nicht springen: die erste ist immer zwei Textzeilen hoch, die zweite eine.
_Avoid_: Statusleiste, Header, Hinweisbox
