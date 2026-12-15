# Spec – targi-solo-helper

Begriffe wie in [`GLOSSARY.md`](../GLOSSARY.md). Quelle der Spielregeln ist die **Solo-Regel** des Autors (deutsche Fassung, Stand 2020). Die Tabellen unten geben ihre Würfelergebnisse in eigenen Worten wieder.

## Problem Statement

Micha spielt Targi allein am echten Brett nach der **Solo-Regel** gegen **Andy**. Dafür braucht er einen zwölfseitigen Würfel, fünf Markierungssteine und das Beiblatt der Solo-Regel. Vor der Partie würfelt er mehrere **Aufgaben** und ein **Hindernis** aus und sucht deren Bedeutung auf dem Beiblatt. Während der Partie würfelt er für jede Targi-Figur von Andy und schlägt nach, welche **Randkarte** zur Zahl gehört. Am Ende prüft er seine Aufgaben und rechnet den **Rundenbonus** aus. Das ist umständlich, lenkt vom Spiel ab und ist fehleranfällig: Welche Ausnahme gilt ohne Erweiterung? In welcher Runde sind wir? Wer ist Startspieler?

## Solution

Eine Webseite, die auf dem Handy neben dem Brett läuft und den Solo-Teil der Partie übernimmt:

- Vor der Partie würfelt sie die Aufgaben, das Hindernis und den Startspieler aus und zeigt ihre Bedeutung in kurzen Worten.
- Während der Partie führt sie durch jede Runde, macht für Andy den **Einsetzwurf** und zeigt die Randkarte an.
- Am Ende prüft sie mit Micha die Aufgaben, rechnet den Rundenbonus dazu und meldet Sieg oder Niederlage.

Das Brett, die eigenen Züge und die normale Punktezählung bleiben bei Micha am Tisch.

## User Stories

### Partie vorbereiten

1. Als Micha möchte ich mit einem Tipp eine neue Partie beginnen, damit ich ohne echten Würfel und ohne Markierungssteine starten kann.
2. Als Micha möchte ich, dass die Siegpunktaufgabe immer Teil der Partie ist, damit ich nie versehentlich ohne die Pflicht-Siegbedingung spiele.
3. Als Micha möchte ich die wählbaren Bereiche Ressourcen, Räuber/Auslage, Reihen und Hindernis einzeln ein- und ausschalten, damit ich die Schwierigkeit der Partie wähle.
3a. Als Micha möchte ich vor dem Auswürfeln meine Startwaren sehen, damit ich sie ohne Regelheft vor mich lege.
4. Als Micha möchte ich, dass die App je eingeschaltetem Bereich eine Aufgabe mit einem zwölfseitigen Würfel auswürfelt, damit das Ergebnis so zufällig ist wie mit einem echten Würfel.
5. Als Micha möchte ich die Würfelzahl zusammen mit einer kurzen Beschreibung sehen, damit ich nichts auf dem Beiblatt nachschlagen muss.
6. Als Micha möchte ich, dass die App bei Ressourcen und Hindernis die Grundspiel-Regel selbst anwendet (gerade Zahl → nächstniedrigerer Eintrag), damit ich nie eine Aufgabe oder ein Hindernis bekomme, das die Erweiterung braucht.
7. Als Micha möchte ich, dass bei der Siegpunktaufgabe der Wurf gilt, wie er fällt, damit alle Werte von 30 bis 40 möglich sind.
8. Als Micha möchte ich, dass die App den Startspieler auswürfelt (gerade Zahl → ich beginne), damit die erste Runde richtig beginnt.
9. Als Micha möchte ich vor Runde 1 eine Übersicht aller Aufgaben, des Hindernisses und des Startspielers sehen, damit ich das Brett passend vorbereiten kann.

### Runden spielen

10. Als Micha möchte ich die aktuelle Runde sehen, damit ich immer weiß, wo wir in der Partie stehen.
11. Als Micha möchte ich sehen, wer gerade eine Targi-Figur setzt, abwechselnd ich und Andy mit je drei Figuren, damit ich die Reihenfolge nicht verliere.
12. Als Micha möchte ich, dass in jeder Runde der Startspieler zuerst setzt, damit die Reihenfolge den Regeln folgt.
13. Als Micha möchte ich mein eigenes Setzen mit einem Tipp bestätigen, damit die App mit demselben Tipp gleich Andys Zug ausführt, ohne dass ich ein zweites Mal tippe.
14. Als Micha möchte ich, dass die App für Andy den Einsetzwurf von selbst macht, sobald Andy an der Reihe ist, und die Randkarte zeigt (Nummer als markierte Zelle im Brettplan, Name in der Brettmitte), damit ich seine Figur sofort aufs Brett stellen kann.
14a. Als Micha möchte ich, dass die Statuszeile nach Andys Wurf zuerst seinen Zug mit Zähler und dann meinen nennt (etwa „Andys 2. Figur gesetzt, dann du“), damit ich am Brett die richtige Reihenfolge einhalte und auch einen wiederholten Wurf auf dieselbe Karte als neuen Wurf erkenne.
15. Als Micha möchte ich, dass die App Andy von der Karte des Räubers auf die nächste Randkarte im Uhrzeigersinn weitersetzt und darüber hinaus nichts weiterzieht, damit ich Andys Figur selbst im Uhrzeigersinn weiterziehe, wenn die angezeigte Karte belegt oder aus anderem Grund nicht erlaubt ist.
15a. Als Micha möchte ich Andys Einsetzwürfe der laufenden Runde und den Räuber auf einem **Brettplan** sehen, damit ich auf einen Blick erkenne, wo Andys Figur hingehört und wo der Räuber steht.
16. Als Micha möchte ich nach dem Setzen aller Figuren eine Erinnerung sehen, dass Andys Karten am Rundenende abgeworfen werden, damit ich diese Solo-Regel nicht vergesse.
17. Als Micha möchte ich die Runde mit einem Tipp beenden, damit der Rundenzähler weiterzählt und der Startspieler wechselt.
17a. Als Micha möchte ich zu Beginn einer Runde mit Überfall daran erinnert werden, bevor eingesetzt wird, und den Überfall mit einem Tipp als bezahlt bestätigen, damit ich ihn am Brett nicht vergesse.
18. Als Micha möchte ich meine Aufgaben und mein Hindernis jederzeit wieder ansehen, damit ich meine Züge danach planen kann.
19. Als Micha möchte ich den letzten Schritt mit einem Zurück-Knopf rückgängig machen, damit ein versehentlicher Tipp die Partie nicht verdirbt.
20. Als Micha möchte ich, dass ein zurückgenommener Einsetzwurf beim erneuten Auslösen dasselbe Ergebnis liefert, damit Zurück nicht zum Neuwürfeln für Andy taugt.
21. Als Micha möchte ich, dass die Partie ein Neuladen der Seite, eine Bildschirmsperre und einen App-Wechsel übersteht, damit ich auf dem Handy nie eine laufende Partie verliere.
22. Als Micha möchte ich einen Knopf „Neue Partie“, der vorher nachfragt, damit ich eine laufende Partie nicht aus Versehen wegwerfe.

### Spielende

23. Als Micha möchte ich die Partie beenden, entweder weil die letzte Runde vorbei ist oder weil ich meine zwölfte Stammeskarte ausgelegt habe, damit die App weiß, ob es einen Rundenbonus gibt.
24. Als Micha möchte ich, dass die App den Rundenbonus (12 minus aktuelle Runde) ausrechnet, wenn ich mit der zwölften Stammeskarte beende, damit ich die restlichen Runden nicht zählen muss.
25. Als Micha möchte ich meine am Brett gezählten Siegpunkte eingeben, damit die App die Siegpunktaufgabe samt Rundenbonus prüfen kann.
26. Als Micha möchte ich jede weitere Aufgabe als erfüllt oder nicht erfüllt abhaken, damit die App das Ergebnis bestimmen kann.
27. Als Micha möchte ich, dass die App nur dann „Sieg“ zeigt, wenn jede Aufgabe erfüllt ist, und sonst „Niederlage“, damit das Ergebnis der Solo-Regel folgt.
28. Als Micha möchte ich, dass das Hindernis nicht in der Checkliste am Ende auftaucht, damit ich nichts erfüllen soll, das nur eine Erschwernis ist.
29. Als Micha möchte ich das Ergebnis zusammen mit meinen Aufgaben sehen, damit ich nachvollziehen kann, warum ich gewonnen oder verloren habe.

### Nutzung

30. Als Micha möchte ich die Seite auf dem Handy im Hochformat mit großen Tippflächen bedienen, damit das neben dem Brett gut geht.
31. Als Micha möchte ich die Seite auch auf dem Laptop nutzen, damit ich das Gerät nehmen kann, das gerade da ist.
32. Als Micha möchte ich die App über eine feste URL öffnen, damit ich keine Dateien aufs Handy kopieren muss.
33. Als Micha möchte ich, dass die App keine Texte aus dem Spiel zeigt (Kartentexte, Regelheft im Wortlaut), damit das Projekt das Material des Verlags respektiert. Bilder aus dem Spiel sind erlaubt, jedes mit seiner Quelle (ADR 0001).
34. Als Micha möchte ich beim Öffnen der Seite kurz das Schachtelcover sehen, damit ich das Spiel sofort wiedererkenne.

## Implementation Decisions

### Architektur

- **Statische Webseite ohne Build-Schritt und ohne Framework:** eine HTML-Seite plus JavaScript-Module (ES modules) in reinem JavaScript. Kein TypeScript, kein Server-Backend.
- **Auslieferung über GitHub Pages** aus dem Repo. Das Repo wird dafür öffentlich gestellt, aber erst nach ausdrücklicher Bestätigung durch Micha.
- **Oberfläche auf Deutsch**, Bezeichner im Code auf Englisch.

### Gestaltungsgrundsätze

- **Keine doppelte Information:** Jede Information erscheint auf dem Bildschirm genau einmal. Was der Brettplan zeigt, wiederholt kein Text. Unsichtbare Beschriftungen für Screenreader zählen nicht als Anzeige.
- **Ohne Scrollbar am iPhone 13:** Bei 390×664, Safari auf dem iPhone 13 mit Adress- und Symbolleiste, zeigt kein Bildschirm eine Scrollbar: Einstellungen, Übersicht, Rundenablauf, Aufgaben-Ansicht, Checkliste und Ergebnis, auch mit der längsten möglichen Liste. Die Schalterzeilen der Einstellungen sind dafür so hoch wie die Mindest-Tippfläche. In kleineren Fenstern scrollt nur die Liste der Aufgaben in sich (#83), am Spielende ebenso die Checkliste (#6).

### Module

1. **Spiellogik (game)**, das tiefe Modul und die einzige Test-Seam. Es kennt weder DOM noch Speicher.
   - Schnittstelle: eine Funktion, die aus Einstellungen (eingeschaltete Bereiche) und einem Würfel eine neue Partie erzeugt, und eine Funktion, die zu einem Zustand und einer Aktion den Folgezustand liefert. Dazu kommen lesende Abfragen auf den Zustand: welcher Schritt dran ist (Übersicht, Überfall, letzter Überfall, Micha setzt, Rundenende, Partie zu Ende mit der Checkliste, Ergebnis), welche Runde die Rundenanzeige zeigt, welche Aktion weiterführt, ob „Zwölfte Stammeskarte“ möglich ist, welche Aufgaben die Partie hat, welche davon in der Checkliste stehen, der Rundenbonus und das Ergebnis. Die Oberfläche fragt diese ab, statt den Ablauf selbst zu kennen.
   - Der Würfel wird hineingereicht, als Funktion, die eine Zahl von 1 bis 12 liefert. Im Browser ist er zufällig, in Tests liefert er feste Folgen.
   - Andy hat keinen eigenen Schritt und keine eigene Aktion: Sobald er an der Reihe ist, macht die Spiellogik seinen Einsetzwurf in derselben Aktion mit, also bei „Micha hat gesetzt“, bei „Runde beenden“, wenn Andy die nächste Runde beginnt und sie ohne Überfall beginnt, bei „Überfall bezahlt“, wenn Andy die Runde beginnt, und bei „Runde 1 starten“ in der Übersicht, wenn Andy Runde 1 beginnt.
   - Aktionen, mindestens: Runde 1 starten, Micha hat gesetzt, Runde beenden, Überfall bezahlt, Zurück, Zwölfte Stammeskarte, Auswerten (mit Michas Siegpunkten und den abgehakten Aufgaben). Den Grund des Spielendes kennt die Spiellogik aus dem Weg dorthin: Zwölfte Stammeskarte oder „Überfall bezahlt“ beim letzten Überfall (#6).
   - Der Zustand ist reine, JSON-serialisierbare Daten: Einstellungen, ausgewürfelte Aufgaben und Hindernis (je mit Würfelzahl und wirksamem Eintrag), Startspieler, aktuelle Runde, ob der Überfall zu Rundenbeginn noch zu bezahlen ist, Position im Setzablauf, Andys Einsetzwürfe dieser Runde, Verlauf für Zurück, ob Micha mit der zwölften Stammeskarte beendet hat, Michas Siegpunkte und abgehakte Aufgaben nach „Auswerten“. Das Ergebnis selbst rechnet die Spiellogik daraus.
   - **Zurück** stellt den Zustand vor der letzten Aktion wieder her, also vor Michas letztem Tipp, einschließlich eines Einsetzwurfs, den dieser Tipp für Andy ausgelöst hat. Ein dabei zurückgenommener Würfelwurf wird aufbewahrt und beim erneuten Auslösen derselben Aktion wiederverwendet statt neu gewürfelt.
2. **Tabellen der Solo-Regel (rules data):** die Zuordnungen Würfelzahl → Bedeutung in eigenen kurzen Worten, Teil der Spiellogik. Siehe unten.
3. **Speicher (storage):** dünner Adapter, der den ganzen Zustand nach jeder Aktion im lokalen Speicher des Browsers ablegt und beim Laden wiederherstellt. Keine eigene Logik.
4. **Oberfläche (ui):** zeigt den Zustand an und schickt Aktionen an die Spiellogik. Bildschirme: Titelbild, Einstellungen, Übersicht vor Runde 1, Rundenablauf, Aufgaben-Ansicht (jederzeit erreichbar), Spielende mit Checkliste, Ergebnis. Für das Handy im Hochformat gestaltet, mit großen Tippflächen.

### Regeln der Partie

- **Startspieler:** W12, gerade Zahl → Micha beginnt. Danach wechselt der Startspieler nach jeder Runde.
- **Titelbild:** Bei jedem Öffnen und Neuladen der Seite bedeckt das Schachtelcover die ganze App, auf der Themenfarbe, ganz und unbeschnitten. Es verschwindet nach 2 Sekunden oder beim ersten Tipp. Der Tipp bewirkt sonst nichts, trifft also auch nicht „Runde 1 starten“ darunter, und das Titelbild ändert den Zustand der Partie nicht.
- **Einstellungen:** Vor einer neuen Partie, nach dem Titelbild, zeigt die App die Bereiche als Schalter an der Stelle des Brettplans. Die Siegpunktaufgabe steht oben als „immer dabei“, ihr Schalter ist an und nicht bedienbar. Darunter folgt je wählbarem Bereich ein Schalter, „Ressourcen“, „Räuber/Auslage“ und „Reihen“, zuletzt der Schalter „Hindernis“, alle vorgewählt an. Unter den Schaltern steht der Block „Deine Startwaren“ mit der Zeile „2 Datteln · 2 Salz · 2 Pfeffer · 1 Gold · 4 Siegpunkte“, gebaut aus der Tabelle `startingGoods`. Er ist reine Anzeige, immer da und ohne Schalter, gilt auch bei einer künftigen Spielart (#56) gleich, nennt nur Michas Startwaren und immer die üblichen, auch wenn das Hindernis sie wegnimmt; die Korrektur steht dann im Hindernis-Text der Übersicht (#62). Zeile 1 der Statuszeile lautet „Neue Partie“ und ist hier nur eine Textzeile hoch, wie in der ganzen Vorbereitung (#86). Zeile 2, Rundenanzeige und der Knopf „Aufgaben“ bleiben leer bzw. ausgeblendet. Der Weiter-Knopf heißt „Aufgaben auswürfeln“; erst er erzeugt die Partie, die Einstellungen selbst sind kein Schritt der Spiellogik. Die Spiellogik würfelt zuerst den Startspieler, dann die Siegpunktaufgabe, danach je eingeschaltetem Bereich eine Aufgabe in fester Reihenfolge: Ressourcen, Räuber/Auslage, Reihen; zuletzt das Hindernis, wenn sein Schalter an ist. Das Hindernis ist keine Aufgabe und steht im Zustand für sich (#37).
- **Übersicht vor Runde 1:** Die neue Partie beginnt mit einem eigenen Schritt. Die Rundenanzeige zeigt schon Runde 1, Zeile 1 der Statuszeile lautet „Deine Aufgaben“ und ist wie in den Einstellungen nur eine Textzeile hoch (#86), Zeile 2 nennt den Startspieler von Runde 1. An der Stelle des Brettplans stehen die Aufgaben, je mit Bereich, Bedeutung in eigenen Worten und Würfelzahl. Die Würfelzahl steht klein in Klammern hinter dem Bereich, in derselben Zeile; greift die Grundspiel-Regel, steht der wirksame Eintrag dabei („Ressourcen (Wurf 6, gilt als 5)“). Die Klammer bricht nie in sich um; passt sie nicht hinter den Bereich, rutscht sie als Ganzes in die nächste Zeile (#77). Ist ein Hindernis gewürfelt, steht es als letzter Eintrag derselben Liste, gebaut wie eine Aufgabe („Hindernis (Wurf 6, gilt als 5)“, darunter die Erschwernis), aber von den Aufgaben abgesetzt: mehr Abstand mit einer Trennlinie darüber, gestrichelter Rahmen und Name in Akzentfarbe. Es ist eine Erschwernis, keine Bedingung am Spielende (#37). Passt die Liste nicht in diesen Platz, scrollt sie in sich; ein Verlauf am Rand zeigt dann an, dass sie weitergeht. Kopfleiste, Statuszeile und Weiter-Knopf bleiben stehen, die Einträge werden dabei nicht gestaucht. Passt sie, steht sie mittig, ohne Scrollbalken und ohne Verlauf (#65). Die Einträge sind kompakt (Schrift 1rem, wenig Innenabstand, wenig Abstand dazwischen), sodass bei 390×664, Safari auf dem iPhone 13 mit Adress- und Symbolleiste, auch die längste mögliche Liste ohne Scrollbar passt: alle Bereiche an, je der längste Text. Erst in kleineren Fenstern scrollt sie in sich (#83). Der Knopf heißt „Runde 1 starten“. Erst dieser Tipp startet das Einsetzen; beginnt Andy, wird sein erster Einsetzwurf erst mit diesem Tipp gewürfelt.
- **Aufgaben-Ansicht:** In jedem anderen Schritt blendet der Knopf „Aufgaben“ dieselbe Liste ein; „Schließen“ blendet sie aus. Beides ändert den Zustand der Partie nicht. Der Dialog wird nie höher als das Fenster: Wird es eng, scrollt die Liste darin wie in der Übersicht, Überschrift und „Schließen“ bleiben ohne Scrollen sichtbar (#65). Der Knopf steht in der Kopfleiste zwischen dem Titel „Targi“ und der Rundenanzeige, weit weg vom Weiter-Knopf, und ist kleiner als dieser. In der Übersicht und im ganzen Spielende ist er ausgeblendet, denn dort stehen die Aufgaben schon auf dem Bildschirm; Titel und Rundenanzeige bleiben dabei an ihrem Platz.
- **Setzablauf je Runde:** Startspieler zuerst, dann abwechselnd, bis Micha und Andy je 3 Targi gesetzt haben. Micha bestätigt nur sein eigenes Setzen; Andys Einsetzwürfe folgen ohne eigenen Tipp. Danach führt Micha am Brett die Aktionen aus, und die App erinnert daran, dass Andys Karten abgeworfen werden. Weiter geht es mit „Runde beenden“ oder mit „Zwölfte Stammeskarte“ (siehe Spielende).
- **Runden:** höchstens 12 Runden, in denen gesetzt wird. Nach Runde 12 folgt nur noch der vierte Überfall zu Beginn von Runde 13, denn der Räuber erreicht Ecke 16. Er beendet die Partie.
- **Überfall im Rundenablauf:** Zu Beginn der Runden 4, 7 und 10 kommt vor dem Einsetzen ein eigener Schritt. Zeile 1 der Statuszeile lautet „Überfall!“, Zeile 2 nennt den Startspieler, denn gezahlt wird ab dem Startspieler. Der Knopf heißt „Überfall bezahlt“. Erst dieser Tipp startet das Einsetzen; beginnt Andy die Runde, wird sein erster Einsetzwurf erst mit diesem Tipp gewürfelt, nicht schon mit „Runde beenden“. Nach „Runde beenden“ in Runde 12 kommt derselbe Schritt mit „Letzter Überfall!“, die Rundenanzeige zeigt „Spielende“ statt einer Rundenzahl, und nach „Überfall bezahlt“ ist die Partie zu Ende: Es folgt die Checkliste, ohne Rundenbonus. Was beim Überfall abzugeben ist, zeigt die App nicht.
- **Spielende mit der zwölften Stammeskarte (#6):** Die Partie endet am Ende der Runde, in der Micha seine zwölfte Stammeskarte auslegt. Ausgelegt wird in der Aktionsphase, deshalb steht im Schritt Rundenende („Alle Targi gesetzt“) über dem Weiter-Knopf „Runde beenden“ ein zweiter, kleinerer Knopf „Zwölfte Stammeskarte“, gebaut wie der Knopf „Aufgaben“. Er führt zur Checkliste mit Rundenbonus 12 − aktuelle Runde und würfelt nicht für Andy. In den anderen Schritten fehlt er, seine Zeile behält im ganzen Rundenablauf aber ihre Höhe, damit Brettplan und Weiter-Knopf nicht springen; der Brettplan ist dadurch im ganzen Rundenablauf um diese Zeile kleiner (bei 390×664: 263 px breit). In Vorbereitung und Spielende fehlt die Zeile.
- **Checkliste (#6):** Erster Schritt des Spielendes. Die Rundenanzeige zeigt „Spielende“, Zeile 1 der Statuszeile lautet „Partie zu Ende“, Zeile 2 bleibt leer. An der Stelle des Brettplans steht oben die Zeile „Deine Siegpunkte“ mit einem Zahlenfeld, darunter klein „Siegpunktaufgabe: mindestens N“. Bei Ende mit der zwölften Stammeskarte folgt „Rundenbonus: +B Siegpunkte“, sonst und bei einem Bonus von 0 fehlt diese Zeile. Darunter steht je weiterer Aufgabe ein Schalter mit Bereich und Bedeutung, vorgewählt aus. Die Siegpunktaufgabe hakt Micha nicht ab, die App prüft sie aus seinen Siegpunkten; das Hindernis steht nicht in der Checkliste. Auch Räuber/Auslage hakt Micha selbst ab, die App setzt keinen Fall von selbst (entschieden von Micha zu #6). Die Zeilen sind kompakt (Schrift 1rem, wenig Innenabstand), aber so hoch wie die Mindest-Tippfläche; mit den längsten Texten bleiben bei 390×664 66 px Luft. Der Weiter-Knopf heißt „Auswerten“ und ist ausgegraut, bis die Siegpunkte eine ganze Zahl ab 0 sind.
- **Ergebnis (#6):** Zeile 1 der Statuszeile lautet „Sieg!“ oder „Niederlage“, Zeile 2 bleibt leer, die Rundenanzeige zeigt „Spielende“. An der Stelle des Brettplans stehen alle Aufgaben in der Liste der Übersicht, ohne Hindernis; statt der Würfelzahl steht in der Klammer „erfüllt“ oder, in Akzentfarbe, „nicht erfüllt“. Die Siegpunktaufgabe zeigt die Rechnung: „31 + 3 Rundenbonus = 34 Siegpunkte, mindestens 34“, ohne Rundenbonus „50 Siegpunkte, mindestens 37“. Der Weiter-Knopf heißt „Neue Partie“ und führt ohne Nachfrage zurück zu den Einstellungen, denn die Partie ist zu Ende; die Nachfrage aus Story 22 gilt einer laufenden Partie.
- **Kartenring:** 16 Karten, im Uhrzeigersinn nummeriert wie auf dem Spielbrett: Jede Karte trägt ihre Nummer aufgedruckt, Karte 1 ist die Karte Adliger (#70). Die Ecken sind 4, 8, 12 und 16, die übrigen zwölf sind die Randkarten.
- **Räuber:** zieht zu Beginn jeder Runde eine Karte im Uhrzeigersinn weiter und steht in Runde 1 auf Karte 1 (Adliger). Erreicht er eine Ecke, ist am Brett ein Überfall fällig, danach zieht er sofort auf die nächste Randkarte weiter; während des Einsetzens steht er nie auf einer Ecke. In Runde r steht er also auf Karte r + ⌊(r − 1)/3⌋:

  | Runde | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
  |---|---|---|---|---|---|---|---|---|---|---|---|---|
  | Räuber auf Karte | 1 | 2 | 3 | 5 | 6 | 7 | 9 | 10 | 11 | 13 | 14 | 15 |

  Die Überfälle sind zu Beginn der Runden 4, 7, 10 und 13 auf den Ecken 4, 8, 12 und 16. Nach den ersten drei wird die Runde normal gespielt, der vierte beendet die Partie. Die Spiellogik rechnet die Position aus der Runde aus, es gibt keine Eingabe.

### Brettplan

- 5×5-Raster: Der äußere Ring zeigt die 16 Karten, Ecke 16 fest oben links, rechts daneben Karte 1, weiter im Uhrzeigersinn bis Karte 15 links unter der 16. Die Ecken sind gedämpft. In der Mitte (3×3) steht groß nur der Name der Karte des aktuellen Einsetzwurfs. Vor dem ersten Wurf der Runde bleibt die Mitte leer.
- In jeder Zelle steht nur die Kartennummer.
- Andys Einsetzwürfe der laufenden Runde sind markiert: der aktuelle mit Akzentfarbe, fetter Nummer und dickem Rahmen, die früheren der Runde schwächer.
- Der Räuber: Zelle in Tintenfarbe mit heller Nummer und kleinem „R“. Sie trägt nie Andys Markierung, denn Andy weicht der Räuberkarte aus (siehe Tabelle Einsetzwurf → Randkarte). Im Überfall-Schritt steht der Räuber auf der Ecke des Überfalls (4, 8, 12 bzw. 16), Einsetzwürfe sind dann keine markiert.
- Eine einzeilige Legende unter dem Brettplan erklärt beide Markierungen.
- Die Zuordnung Kartennummer → Zelle ist eine Tabelle der Spiellogik (`rules.js`) und wird getestet. Die Oberfläche zeichnet nur danach.
- **Rundenbonus:** Beendet Micha die Partie mit der zwölften Stammeskarte in Runde r, gibt es 12 − r Siegpunkte. Bei Ende nach der letzten Runde gibt es keinen Bonus.
- **Sieg:** Michas Siegpunkte plus Rundenbonus erreichen mindestens die Siegpunktaufgabe, und jede weitere Aufgabe ist abgehakt. Sonst Niederlage. Das Hindernis zählt nicht.
- **Grundspiel-Regel:** Bei Ressourcen und Hindernis gilt eine gerade Würfelzahl als die nächstniedrigere ungerade. Bei allen anderen Bereichen gilt der Wurf, wie er fällt.

### Tabellen (eigene Worte)

**Einsetzwurf → Randkarte**

| W12 | Randkarte |
|---|---|
| 1 | Karte 1, Adliger |
| 2 | Karte 2, Datteln |
| 3 | Karte 3, Salz |
| 4 | Karte 5, Händler |
| 5 | Karte 6, Pfeffer |
| 6 | Karte 7, Datteln |
| 7 | Karte 9, Fata Morgana |
| 8 | Karte 10, Silberschmied |
| 9 | Karte 11, Pfeffer |
| 10 | Karte 13, Karawane |
| 11 | Karte 14, Stammeserweiterung |
| 12 | Karte 15, Salz |

Steht der Räuber auf der erwürfelten Karte, setzt Andy auf die nächste Randkarte im Uhrzeigersinn: die Karte der nächsthöheren Würfelzahl, nach Karte 15 also Karte 1. Die Ecken werden übersprungen (3 → 5, 7 → 9, 11 → 13, 15 → 1). Andys Einsetzwurf hält dann die Ausweichkarte fest, Brettplan, Mitte und Statuszeile zeigen sie; die Würfelzahl bleibt erhalten. Ob die Karte schon belegt ist, durch Micha oder durch Andys frühere Würfe der Runde, prüft die App nicht.

**Siegpunktaufgabe:** W12 1–10 → 30–39 Siegpunkte (Wurf + 29). W12 11 und 12 → 40 Siegpunkte. Die Oberfläche zeigt „mindestens N Siegpunkte“ (#83).

**Ressourcen** (gerade → nächstniedrigere ungerade; die Oberfläche hängt „besitzen“ an, etwa „2 Datteln besitzen“, #83):

| W12 | Am Spielende besitzen |
|---|---|
| 1 (2) | 2 Datteln |
| 3 (4) | 2 Salz |
| 5 (6) | 2 Pfeffer |
| 7 (8) | 1 Gold |
| 9 (10) | 1 Gold und 1 beliebige Ware |
| 11 (12) | 3 beliebige Waren |

**Räuber/Auslage:**

| W12 | Bedingung am Spielende |
|---|---|
| 1–2 | Räuber höchstens auf Ecke 16 (Karte des vierten Überfalls): Er überschreitet sie nie, die Bedingung ist also immer erfüllt; die Oberfläche zeigt nur „Räuber höchstens auf Ecke 16“ (#83) |
| 3–4 | mindestens 10 Stammeskarten ausgelegt |
| 5–6 | Räuber höchstens auf Salz (Karte 15): Er steht dort in Runde 12, also Ende spätestens in Runde 12 mit der zwölften Stammeskarte; endet die Partie durch den vierten Überfall, ist die Bedingung verfehlt |
| 7–8 | mindestens 11 Stammeskarten ausgelegt |
| 9–10 | Räuber höchstens auf Stammeserweiterung (Karte 14): Er steht dort in Runde 11, also Ende spätestens in Runde 11 |
| 11–12 | mindestens 12 Stammeskarten ausgelegt |

**Reihen** (der Wurf gilt, wie er fällt):

| W12 | Bedingung am Spielende |
|---|---|
| 1–2 | mindestens 1 Reihe verschieden |
| 3–4 | mindestens 1 Reihe gleich |
| 5–6 | mindestens 1 Reihe verschieden und 1 Reihe gleich |
| 7–8 | mindestens 2 Reihen verschieden |
| 9–10 | mindestens 2 Reihen gleich |
| 11–12 | 3 Reihen, alle verschieden oder alle gleich |

**Hindernis** (gerade → nächstniedrigere ungerade; die Oberfläche zeigt die kurze Fassung der rechten Spalte, #83):

| W12 | Erschwernis während der Partie | Anzeige |
|---|---|---|
| 1 (2) | Start ohne die üblichen Startwaren, nur mit den 4 Siegpunkten | ohne Startwaren beginnen, nur mit 4 Siegpunkten |
| 3 (4) | Den zweiten Überfall doppelt bezahlen (deutsche Fassung; die Oberfläche nennt die Fassung nicht) | den zweiten Überfall doppelt bezahlen |
| 5 (6) | Keine eigene Targi-Figur gegenüber dem Räuber einsetzen | keine Targi-Figur gegenüber dem Räuber einsetzen |
| 7 (8) | Die erste ausgelegte Stammeskarte verliert ihre Fähigkeit (umdrehen) | die erste ausgelegte Stammeskarte umdrehen, sie hat keine Fähigkeit |
| 9 (10) | Bei jedem Überfall 1 Siegpunkt oder 1 Ware zusätzlich abgeben, jedes Mal frei wählbar | bei jedem Überfall 1 Siegpunkt oder 1 Ware mehr abgeben |
| 11 (12) | Am Spielende bringt jede Reihe mit Bonuspunkten 1 Punkt weniger | jede Reihe mit Bonuspunkten bringt 1 Punkt weniger |

## Testing Decisions

- **Gute Tests prüfen nur äußeres Verhalten an der Seam:** Einstellungen und Würfelfolge hinein, Aktionen anwenden, den sichtbaren Zustand prüfen (Aufgaben, wer setzt, Randkarte, Runde, Ergebnis). Keine Tests auf interne Hilfsfunktionen oder die Form des Verlaufs.
- **Seams:** Getestet wird das Spiellogik-Modul einschließlich seiner Tabellen, mit **Vitest** unter Node und einem festen Würfel. Dazu kommen die Stilregeln von `style.css` und das feste Markup von `index.html` (siehe unten, Oberfläche).
- **Pflichtfälle**, unter anderem:
  - jede Würfelzahl jeder Tabelle, einschließlich der Grundspiel-Regel bei geraden Würfen
  - die Startwaren-Tabelle: 2 Datteln, 2 Salz, 2 Pfeffer, 1 Gold, 4 Siegpunkte
  - Startspieler bei gerader und ungerader Zahl
  - Übersicht als erster Schritt; Andys erster Einsetzwurf erst nach „Runde 1 starten“, bei beiden Startspielern
  - die Aufgaben sind in jedem Schritt abrufbar, ohne den Zustand zu ändern
  - Setzreihenfolge für beide Startspieler, Wechsel des Startspielers nach jeder Runde
  - Ende nach Runde 12 und dem vierten Überfall
  - Überfall-Schritt genau zu Beginn der Runden 4, 7, 10 und nach Runde 12, mit dem Räuber auf der Ecke, bei beiden Startspielern; Andys erster Einsetzwurf erst nach „Überfall bezahlt“
  - Räuberposition: jede Runde 1–12 nach der Tabelle oben, insbesondere Runde 4 → Karte 5; in keiner Runde auf einer Ecke
  - Brettplan-Tabelle: jede der 16 Karten hat eine eigene Ringzelle, Ecken an den Ecken, keine Karte in der Mitte
  - Andy weicht der Räuberkarte aus: Runde 1, W12 1 → Karte 2; über die Ecken 3 → 5, 7 → 9, 11 → 13, 15 → 1; die Zelle des Räubers trägt nie Andys Markierung
  - Rundenbonus bei Ende mit der zwölften Stammeskarte, auch in Runde 1 und 12; „Zwölfte Stammeskarte“ nur im Schritt Rundenende
  - Sieg und Niederlage, auch knapp an der Siegpunktgrenze
  - das Hindernis taucht nicht in der Checkliste auf
  - Zurück über einen Einsetzwurf liefert beim erneuten Auslösen dieselbe Zahl
  - der Zustand übersteht eine JSON-Hin-und-Rück-Umwandlung unverändert
- **Speicher und Oberfläche** bekommen keine eigenen Unit-Tests ihres Codes. Sie enthalten keine Logik und werden im Browser von Hand geprüft. Was die Spec über das Aussehen zusagt, pinnen dagegen Tests der Stilregeln (über `test/style-rules.js`) und des festen Markups von `index.html`, bei Features wie bei Bugfixes (#43, #77), bis der echte Browsertest aus #23 sie ablöst. Liest ein solcher Test Markup oder CSS mit einem Suchmuster, läuft er einmal gegen absichtlich verdorbenes Markup und muss dann fehlschlagen (#36: das Muster übersprang „immer dabei“, obwohl der Testname es versprach). Ausnahme ist auch das Titelbild: sein Verschwinden nach 2 Sekunden oder per Tipp ist mit einem von Hand gesteuerten Timer getestet, und ein Test prüft, dass jedes Bild in `assets/` unter 200 KB liegt und in `assets/QUELLEN.md` eine Quelle hat.
- **Vorbild:** die bestehenden Tests in `test/`: `game.test.js` für die Spiellogik mit festem Würfel (Hilfen in `test/helpers.js`), `aufgaben-scroll.test.js` für Stilregeln über `test/style-rules.js`.
- **Regressionstest nach jedem Bugfix**, wie in `CLAUDE.md`. Für Fehler der Oberfläche ist ein Regressionstest erlaubt, solange es keinen Browsertest gibt (#23), z.B. eine Prüfung der Stilregel oder der Dateiverweise.

## Out of Scope

- Die Erweiterung (Wasser, Targia, Wanderdünen und ihre Sonderregeln für Andy)
- Die **Variante** der Solo-Regel mit Schwierigkeitsstufen, die nach einem Sieg steigen, und der Speicher über mehrere Partien
- Regeln nachschlagen. Ausnahme sind Michas Startwaren auf dem Bildschirm Einstellungen (#62)
- Den Stand des Bretts verfolgen, also Belegung der Randkarten, den Räuber bewegen oder eingeben und automatisches Weiterziehen im Uhrzeigersinn, außer Andys Ausweichen von der Räuberkarte (#29). Die *Anzeige* des Räubers, aus der Runde abgeleitet, gehört dazu (Brettplan).
- Ein vollständiger Punkterechner für Stammeskarten, Waren und Gold
- Partien zu zweit

## Further Notes

- Räuber/Auslage 1–2: Das Beiblatt zeigt den Räuber „max.“ neben einer Überfallkarte; „max.“ heißt, am Spielende darf er auf dieser Karte stehen, aber nicht weiter. Gemeint ist Ecke 16, die Karte des vierten Überfalls: Die Karten auf dem Beiblatt tragen kleine aufgedruckte Nummern, 9–10 Stammeserweiterung 14, 5–6 Salz 15, 1–2 Überfall 16, und die Überfallkarte zeigt den Räuber mit Ausrufezeichen wie beim vierten Überfall. Da die Partie spätestens auf Ecke 16 endet, ist die Bedingung immer erfüllt, auch bei einem Ende durch den vierten Überfall. Das passt zur Tabelle, die nach unten schwerer wird. Die frühere Lesart „letzte Überfallkarte = Ecke des dritten Überfalls“ (Grilling Session zu #8, damals Karte 13) und die Folgerung „Ende spätestens in Runde 9“ (#27) waren falsch (#69).
- Räuber/Auslage 5–6 und 9–10 zählen den Räuber ebenso am Spielende: Beim vierten Überfall zieht er auf Ecke 16, also über Karte 15 hinaus. Bei 5–6 muss Micha die Partie deshalb selbst mit der zwölften Stammeskarte beenden; ohne diese Lesart wäre die Bedingung immer erfüllt (entschieden von Micha zu #27). Anders als bei 1–2: Dort zeigt das Beiblatt Ecke 16 selbst, die Bedingung ist dort bewusst immer erfüllt (#69). Die Oberfläche nennt bei 5–6 nur „Räuber höchstens auf Salz (Karte 15)“; die Einschränkung „nicht durch den vierten Überfall“ gilt weiter, steht aber nur hier (entschieden von Micha zu #69).
- Der Räuber überspringt die Ecken: Eine frühere Fassung dieser Spec ließ ihn in Runde r auf Karte r + 1 der damaligen Zählung stehen (siehe unten), also auch auf den Ecken, und die Partie zu lang laufen. Richtig sind höchstens 12 Runden, Regelquelle Grundregel, abgeglichen mit yucata.de (#27).
- Die Solo-Regel liegt Micha als PDF vor, auf Deutsch und auf Englisch. Wo sich die Fassungen widersprechen, gilt die deutsche (Hindernis 3: zweiter Überfall).
- Die Kartennummern sind die auf den Karten des Spielbretts aufgedruckten, die auch das Beiblatt der Solo-Regel zeigt, mit den Ecken 4, 8, 12 und 16. Bis #70 zählte die App eins höher, mit Karte 1 an der Ecke oben links (heute Ecke 16), sodass sie am Brett auf das falsche Feld verwies; entschieden von Micha (#70). In dieser alten Zählung hatte eine noch frühere Fassung dieser Spec für die Würfe 10–12 die Karten 13–15 statt 14–16, in heutiger Zählung 12–14 statt 13–15 (geklärt in der Grilling Session zu #8).
