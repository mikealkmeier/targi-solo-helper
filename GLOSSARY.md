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

**Spielart**:
Die Wahl vor einer neuen Partie, wie viel die App übernimmt: bei „Mit Andy“ führt sie durch die Runden und würfelt **Andys** **Einsetzwürfe**, bei „Nur Aufgaben“ würfelt sie nur die **Aufgaben** aus, und Micha würfelt Andy selbst am Brett. Eine laufende Partie behält ihre Spielart.
_Avoid_: Modus, Solo-Modus, Variante

**Vorbereitung**:
Die erste der drei Phasen einer Partie, von den **Einstellungen** bis zum Tipp auf „Runde 1 starten“: Die App würfelt **Aufgaben**, **Hindernis** und Startspieler aus und zeigt sie in der **Übersicht**; am Brett wird noch nichts gesetzt. Die Einstellungen gehören dazu, obwohl die Partie in der Spiellogik erst mit „Aufgaben auswürfeln“ entsteht. Im Code `preparation`.
_Avoid_: Setup, Spielvorbereitung, Solo-Modus

**Rundenablauf**:
Die zweite Phase einer Partie, von Runde 1 bis zum letzten **Überfall** oder bis Micha mit der zwölften Stammeskarte beendet: Setzen, **Einsetzwürfe**, Rundenende und Überfälle. Im Code `roundPlay`.
_Avoid_: Spielverlauf, Spielphase, Solo-Modus

**Spielende**:
Die dritte Phase einer Partie, nach dem **Rundenablauf**: die **Checkliste** und das **Ergebnis**. Die Rundenanzeige zeigt „Spielende“ schon ab dem vierten **Überfall**, der noch zum Rundenablauf gehört. Im Code `gameEnd`.
_Avoid_: Auswertung, Abrechnung

**Checkliste**:
Der erste Schritt des **Spielendes**, Statuszeile „Partie zu Ende“: Micha gibt seine Siegpunkte ein und hakt jede **Aufgabe** außer der **Siegpunktaufgabe** ab; das **Hindernis** steht nicht darin. Sein Weiter-Knopf heißt „Auswerten“, im Code die Aktion `evaluate`. Im Code `checklist`, auch als Schritt.
_Avoid_: Prüfliste, Abfrage

**Zählhinweis**:
Eine Zeile der **Checkliste** unter „Deine Siegpunkte“, die einen Fall der **Solo-Regel** nennt, der Michas Zählen am Brett ändert: immer einer zum **Rundenbonus** („Rundenbonus +3 rechnet die App dazu“ oder „Kein Rundenbonus“), bei **Hindernis** 11 einer zu den **Reihen**. Reine Anzeige (#90). Im Code `countingHint`.
_Avoid_: Tipp, Warnung, Regelhinweis

**Ergebnis**:
„Sieg!“ oder „Niederlage“ nach „Auswerten“, mit jeder **Aufgabe** und ob sie erfüllt ist. Im Code `result`.
_Avoid_: Auswertung, Endstand

**Randkarte**:
Eine der zwölf Karten am Rand des Spielfelds ohne die vier Ecken (4, 8, 12, 16); auf sie setzen Micha und **Andy** ihre Targi-Figuren.
_Avoid_: Feld, Aktionskarte

**Räuber**:
Die Figur, die zu Beginn jeder Runde eine Karte im Uhrzeigersinn um das Spielfeld zieht, beginnend in Runde 1 auf Karte 1 (Adliger). Erreicht sie eine Ecke, folgt ein **Überfall**, und sie zieht sofort auf die nächste **Randkarte** weiter; auf einer Ecke bleibt sie nie stehen.

**Überfall**:
Die Abgabe, die fällig wird, wenn der **Räuber** zu Beginn einer Runde eine Ecke erreicht: viermal pro Partie, in den Runden 4, 7, 10 und 13 auf den Ecken 4, 8, 12 und 16. Nach den ersten drei wird die Runde ganz normal gespielt; der vierte beendet die Partie.

**Rundenbonus**:
Ein Siegpunkt je Runde, die noch zu spielen gewesen wäre, wenn Micha die Partie durch das Auslegen seiner zwölften Stammeskarte beendet: 12 − Runde. Micha meldet das mit dem Knopf „Zwölfte Stammeskarte“ am Rundenende, im Code die Aktion `twelfthCard`. Im Code `roundBonus`.

**Auslage**:
Michas ausgelegte Stammeskarten vor ihm, höchstens zwölf in drei **Reihen** zu je vier. Im Code `tableau` (#35: `robberDisplay` las sich als Bildschirm).
_Avoid_: Display, Tableau (in Texten der Oberfläche)

**Reihe**:
Eine waagrechte Reihe von vier Stammeskarten in der **Auslage**, mit gleichen oder mit unterschiedlichen Karten. Im Code `row`.
_Avoid_: Zeile, Linie

**Startwaren**:
Was Micha zu Beginn der Partie vor sich legt: Waren, Gold und Siegpunkte. Das **Hindernis** kann sie wegnehmen. Im Code `startingGoods`.
_Avoid_: Startressourcen, Ressourcen (so heißt ein Bereich der **Aufgaben**)

### Würfeln

**Einsetzwurf**:
Der Wurf mit dem zwölfseitigen Würfel, der bestimmt, auf welche **Randkarte** **Andy** eine Targi-Figur setzt. Steht dort der **Räuber**, setzt Andy auf die nächste Randkarte im Uhrzeigersinn.
_Avoid_: Bewegung, Zugwurf

**Aufgabe**:
Eine vor der Partie erwürfelte Bedingung, die Micha am Spielende erfüllt haben muss, um gegen **Andy** zu gewinnen; die **Siegpunktaufgabe** ist Pflicht, Aufgaben weiterer Bereiche sind wählbar.
_Avoid_: Spielziel, Ziel

**Siegpunktaufgabe**:
Die Pflicht-**Aufgabe**: die erwürfelte Mindestzahl an Siegpunkten am Spielende.

**Hindernis**:
Eine vor der Partie erwürfelte Erschwernis, die während der ganzen Partie gilt, aber am Ende nicht erfüllt werden muss; höchstens eines pro Partie. Im Code `hindrance`, getrennt von den **Aufgaben** (#37); die Erschwernis selbst heißt dort `effect`.
_Avoid_: Hürde, Aufgabe

### Anzeige

**Brettplan**:
Die vereinfachte Darstellung des Kartenrings in der App: 16 Felder, nummeriert wie die Karten auf dem Spielbrett: Ecke 16 oben links, rechts daneben Karte 1, im Uhrzeigersinn, Ecken 4, 8, 12 und 16. Markiert sind **Andys** **Einsetzwürfe** der laufenden Runde und der **Räuber**.
_Avoid_: Raster, Grid, Karte

**Titelbild**:
Das Schachtelcover des Spiels, das beim Öffnen der Seite kurz die ganze App bedeckt; es verschwindet nach zwei Sekunden oder per Tipp, und dieser Tipp bewirkt sonst nichts.
_Avoid_: Cover, Splash, Startbildschirm

**Einstellungen**:
Der Bildschirm vor einer neuen Partie, nach dem **Titelbild**: Schalter für die wählbaren Bereiche und das **Hindernis**, die **Siegpunktaufgabe** als immer dabei, darunter Michas **Startwaren**. Sein Weiter-Knopf „Aufgaben auswürfeln“ erzeugt die Partie; die Einstellungen selbst sind noch kein Schritt der Partie.
_Avoid_: Optionen, Setup, Konfiguration

**Übersicht**:
Der erste Schritt einer neuen Partie, vor Runde 1: zeigt die **Aufgaben**, darunter abgesetzt das **Hindernis**, und den Startspieler, damit Micha das Brett vorbereitet. Erst ihr Tipp startet Runde 1.
_Avoid_: Startbildschirm, Setup

**Kopfleiste**:
Die oberste Zeile der App: links der Titel „Targi“, in der Mitte der Knopf „Aufgaben“, rechts die Rundenanzeige. Sie bricht nie um; in der **Übersicht** und im **Spielende** ist der Knopf ausgeblendet, Titel und Rundenanzeige bleiben an ihrem Platz.
_Avoid_: Header, Titelleiste

**Weiter-Knopf**:
Der große Knopf unten, der die Partie einen Schritt weiterbringt; seine Beschriftung nennt die Aktion, z. B. „Runde 1 starten“, „Gesetzt“, „Überfall bezahlt“.
_Avoid_: Weiter-Button, Hauptknopf

**Statuszeile**:
Die zwei Zeilen oben unter der **Kopfleiste**: die erste sagt, welcher Schritt dran ist, die zweite, wer die Runde beginnt, am Rundenende stattdessen die Erinnerung, **Andys** Karten abzuwerfen, im **Spielende** nichts. Innerhalb einer Phase verändert keine der beiden Zeilen ihre Höhe, damit **Brettplan** und **Weiter-Knopf** nicht springen: die erste ist in **Rundenablauf** und **Spielende** zwei Textzeilen hoch, in der **Vorbereitung** eine, denn dort bricht ihr Text nie um; die zweite ist immer eine Textzeile hoch.
_Avoid_: Statusleiste, Header, Hinweisbox
