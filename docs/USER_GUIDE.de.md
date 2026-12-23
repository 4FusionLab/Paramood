# Paramood-Benutzerhandbuch

[English](USER_GUIDE.md) · [Русский](USER_GUIDE.ru.md) · **Deutsch** · [Français](USER_GUIDE.fr.md) · [简体中文](USER_GUIDE.zh.md) · [Übersicht und Installation](../README.de.md)

Dieses Handbuch beschreibt den aktuellen Stand des Quellcodes. Welche Funktionen in Ihrer installierten Version verfügbar sind, entnehmen Sie den Versionshinweisen.

## In der Palette arbeiten

Öffnen Sie die Paramood-Palette in der aktiven Fusion-Konstruktion. Die Standardansicht **Kombiniert** zeigt den Parameterbaum und darunter das fest verankerte Feld für Berechnungen und Zuweisungen. Ergebnisse, Verlauf und Vorschauen erscheinen über der Liste. Schließen Sie diesen Bereich, um die Liste wieder freizugeben. Über **Rechner** und **Parameterliste** wechseln Sie die Ansicht. Die gemeinsame Eingabe bleibt erhalten.

Ab 640 px Breite zeigen **Rechner** und **Parameterliste** die Eingabe und die Ergebnisse gemeinsam in der linken Spalte. Der Parameterbaum beginnt rechts auf derselben Höhe und lässt sich unabhängig scrollen. In der Ansicht **Kombiniert** bleibt die Eingabe unterhalb des Baums.

Öffnen Sie die **Einstellungen** über das Zahnrad rechts unter dem Ausdrucksfeld oder in der Werkzeugleiste der **Parameterliste**. **Palettenhintergrund** bietet fünf Voreinstellungen von **Deckend** bis **Maximale Transparenz**. Standardmäßig ist **Hohe Transparenz** ausgewählt. Die transparenteste Einstellung gibt den freien Bereich für die Modellansicht frei und hält Bedienelemente lesbar. Mit **Palettenfarbton** wählen Sie eine Farbe für die durchscheinenden Flächen. **Zurücksetzen** stellt den neutralen Farbton wieder her.

Unter **Sprache** stehen Englisch, Russisch, Deutsch, Französisch und vereinfachtes Chinesisch zur Auswahl. Unter **Farbschema** stehen **Hell** und **Dunkel** zur Auswahl. Beide Einstellungen verwenden standardmäßig **Systemstandard** und folgen damit dem Betriebssystem. Wenn keine der bevorzugten Sprachen verfügbar ist, verwendet Paramood Englisch. Die Auswahl wird sofort auf die Haupt- und Bereinigungspalette angewendet und lokal für künftige Sitzungen gespeichert.

Mit **Standardansicht** legen Sie die Ansicht für den nächsten Start fest. **Zuletzt verwendet** stellt die zuletzt genutzte Ansicht wieder her. **Zeilendichte** und **Statusleiste** wirken sofort. **Systemstandard** lässt Platz für die Fusion-Statusleiste. **Paramood** zeigt die Auswahl und eine Kopierschaltfläche an, **Keine** entfernt den reservierten Bereich. Die Auswahl und die Sortierung der benannten Parameter werden lokal gespeichert.

Ein Rechtsklick auf ein Parameter- oder Eingabefeld öffnet das Paramood-Kontextmenü. **Umschalt + Rechtsklick** öffnet das Systemmenü der Webansicht. Die üblichen Tastaturkürzel zum Bearbeiten und Einfügen bleiben verfügbar.

Geben Sie `2+3` ein, um eine Berechnung ohne Änderungen am Modell durchzuführen. Mit `width=30mm; height=width/2` öffnen Sie die Vorschau für mehrere Zuweisungen. Prüfen Sie Namen, Ausdrücke, Einheiten und berechnete Werte. Wählen Sie dann **Parameter anwenden**. Der Verweis auf `width` bleibt in Fusion als Abhängigkeit erhalten.
Beim Bearbeiten einer Definition bleibt die vorherige Vorschau sichtbar, bis der aktuelle Ausdruck geprüft wurde. Solange die Vorschau veraltet ist, kann sie nicht angewendet werden. Beim Öffnen und Schließen der Suche wird die Höhe kurz animiert. Einstellungen zur Reduzierung von Animationen werden berücksichtigt.

Am Ende mehrerer Zuweisungen ist ein Semikolon zulässig, etwa in `width=30mm; height=width/2;`.

Unterstriche bilden virtuelle Gruppen. `box_wall_thickness` erscheint als `box.wall.thickness`; beide Schreibweisen sind bei der Eingabe gültig. **Modellparameter** zeigt Bemaßungen nach Komponente und Ursprungselement in der Zeitleiste an, sofern Fusion diese Zuordnung bereitstellt. Klicken Sie auf einen bearbeitbaren Wert. Mit der **Eingabetaste** prüfen und übernehmen Sie ihn, mit **Esc** brechen Sie ab. Abhängige Skizzenbemaßungen sind schreibgeschützt. Beim Umbenennen eines Parameters werden Verweise aktualisiert und gleichlautende Wörter in Anführungszeichen beibehalten.

Zeigen Sie unter **Benannte Parameter** auf einen Benutzerparameter oder eine virtuelle Gruppe oder fokussieren Sie die Zeile über die Tastatur. Über **+** öffnen Sie die Eingabe. Geben Sie unter `box` etwa `width=4 mm` ein, um `box_width` zu erstellen. Definitionen in einer Sammelanweisung können sich über ihre lokalen Namen aufeinander beziehen. Mit der **Eingabetaste** prüfen und erstellen Sie die Parameter. Mit **Tab** übernehmen Sie Vorschläge, mit **Esc** schließen Sie den Editor. Bestehende Parameter bleiben vor Überschreiben geschützt. Unter **Modellparameter** lassen sich die in Fusion bearbeitbaren Werte ändern.

Bei einer Konstruktion im Direktmodellierungsmodus bietet der Hinweis **Direktmodellierung** die Aktion **Zur parametrischen Modellierung wechseln** an. Sie ändert den Modellierungsmodus der Konstruktion und ermöglicht Arbeitsabläufe, die eine Zeitleiste benötigen.

Um einen bearbeitbaren Parameter zu verschieben, ziehen Sie ihn am Namen auf eine vorhandene virtuelle Gruppe. Die Vorschau zeigt den resultierenden nativen Namen. Wenn Sie `box_width` nach `tray.inner` verschieben, wird daraus `tray_inner_width`. Wenn Sie den Parameter auf **Benannte Parameter** ziehen, kehrt er auf die oberste Ebene zurück (`width`). Nur der gezogene Parameter wird umbenannt. Ein Namenskonflikt blockiert die Verschiebung. Mit **Esc** oder durch Loslassen außerhalb einer Gruppe brechen Sie ab. Durch Anklicken des Namens können Sie den Parameter weiterhin manuell umbenennen.

Klicken Sie auf den Namen einer Gruppe, um ihren Unterbaum umzubenennen. Bearbeiten Sie den Namen auf dieser Ebene. Wird etwa `inner` in `box.inner` zu `inside`, bleibt die Gruppe unter `box` und erhält das native Präfix `box_inside`. Drücken Sie die **Eingabetaste** zum Speichern oder **Esc** zum Abbrechen. Paramood benennt gegebenenfalls den eigenen Parameter der Gruppe und ihre verschachtelten Parameter um und aktualisiert gespeicherte Variantenformeln und Spaltennamen. Namenskonflikte, schreibgeschützte Parameter oder eine zwischenzeitlich geänderte Gruppe blockieren die Aktion.

Ziehen Sie eine Gruppe am Namen auf eine andere Gruppe, um den gesamten Unterbaum mit allen verschachtelten Gruppen und Parametern zu verschieben. Wenn Sie zum Beispiel `box` auf `tray` ziehen, wird aus `box_inner_depth` der Name `tray_box_inner_depth`. Ziehen Sie die Gruppe auf **Benannte Parameter**, um sie auf die oberste Ebene zurückzusetzen. Ein eigener Wert der Gruppe wird mitverschoben. Die Vorschau zeigt das neue Präfix. Sind Zielnamen oder Zielgruppen bereits belegt oder liegt das Ziel im eigenen Unterbaum, wird die Verschiebung abgelehnt. Mit **Esc** brechen Sie ab.

Klicken Sie mit der rechten Maustaste auf eine Parameterzeile und wählen Sie **Parameterreferenz kopieren**. So übernehmen Sie den vollständigen nativen Namen, etwa `box_wall_thickness`, in ein Ausdrucksfeld in Fusion.

IntelliSense schlägt Modellbemaßungen wie `d1` auf beiden Seiten einer Zuweisung nur vor, wenn die aktuelle Eingabe an dieser Stelle genau `d` oder `D` lautet. Bei `de`, `d1` oder einer Zahl werden diese Vorschläge ausgeblendet. Vorhandene Bemaßungsnamen bleiben in Ausdrücken gültig.

Einheiten werden vorgeschlagen, sobald Sie nach einem Wert mit der Eingabe einer Einheit beginnen, etwa bei `25m` oder `25 m`. Eine Zahl allein oder mit einem abschließenden Leerzeichen öffnet die Einheitenliste nicht.

Bei der direkten Bearbeitung eines numerischen Werts aktualisieren `+=5`, `-=5`, `*=2` und `/=2` den vorhandenen Ausdruck. Bei Addition und Subtraktion erhält eine Zahl ohne Einheit die Einheit des Parameters. Bei Multiplikation und Division ist die Zahl einheitenlos. Vorhandene Formelabhängigkeiten bleiben erhalten.

Die Einheitenauswahl neben dem Namen der Konstruktion ändert ihre Anzeigeeinheit in `mm`, `cm`, `m`, `in` oder `ft`. Die physikalischen Abmessungen bleiben erhalten. Wenn Sie einen numerischen Wert direkt oder in einer Zelle der Variantentabelle bearbeiten, übernimmt eine Zahl ohne Einheit die Einheit des Parameters. Ausdrücklich angegebene Einheiten erleichtern die Weitergabe von Beispielen.

Mit dem Kopiersymbol neben dem Rechenergebnis kopieren Sie den Wert einschließlich Einheit. **Ausdruck kopieren** kopiert den eingegebenen Ausdruck. Eine Erfolgsmeldung wird nach 3,5 Sekunden ausgeblendet. Fehler bleiben sichtbar, bis Sie sie schließen.

Bei Änderungen während eines aktiven nativen Befehls wie **Circle** prüft Paramood zunächst die Anfrage und beendet dann den Befehl. Die Änderung wird in einer separaten Transaktion angewendet, während die Skizze geöffnet bleibt. Das gilt für das Anwenden von Parametern, das Umbenennen von Parametern und Gruppen, Favoriten, das Löschen, Variantenaktionen und die Anzeigeeinheiten des Dokuments. Unbestätigte Vorschaugeometrie wird verworfen. Der native Befehl wird nicht fortgesetzt. Bereits fertiggestellte Geometrie bleibt erhalten. Nach dem Beenden der Vorschau wird die Anfrage erneut geprüft. Bei geänderten Parametern, einem geänderten Bearbeitungsplan oder Modellstand wird der Vorgang vor dem Schreiben abgelehnt. Aktualisieren Sie in diesem Fall die Vorschau. Ungültige Anfragen beenden den Befehl nicht. Ob Sie **Finish Sketch** wählen, entscheiden Sie selbst.

Die Suche ist standardmäßig eingeklappt. Klicken Sie auf die Lupe neben **Benannte Parameter**, um **Parameter suchen** zu öffnen und nach Namen, vollständigem nativem Namen (`box_inner_width`), virtuellem Pfad (`box.inner.width`), Ausdruck oder Kommentar zu filtern. Die Suche ignoriert Groß- und Kleinschreibung und unterstützt kyrillische Zeichen. Treffer behalten ihren Gruppenkontext und werden automatisch aufgeklappt. **Suche schließen** oder **Esc** blendet das Feld aus und stellt den vorherigen Gruppenzustand und die Scrollposition wieder her. Auch in den Ergebnissen können Sie Parameter bearbeiten, Favoriten verwalten und Gruppen verschieben.

**Favoriten** entspricht den Favoriten in Fusion. Das Löschsymbol erscheint, wenn der Mauszeiger über einer Zeile steht oder diese den Tastaturfokus erhält. Der Platz für das Symbol bleibt frei. Die Löschbeschränkungen von Fusion gelten weiterhin.

## Variantentabelle 2.0

Öffnen Sie die gemeinsame Tabelle über **Variante erstellen** oder **Varianten bearbeiten** in der Kopfzeile des Variantenmenüs. Unter **Konfigurieren** wählen Sie eine gemeinsame Konfiguration aus Parametern und unterstützten Konstruktionselementen für das gesamte Modell aus. Klicken Sie auf eine Zelle, um den Ausdruck dieser Variante zu bearbeiten. Ein Konstruktionselement mit Häkchen ist aktiviert. Ein Element ohne Häkchen ist unterdrückt. Mit den Ziehgriffen können Sie Zeilen und Spalten neu anordnen. Mausgesten und das Wiederherstellen der gespeicherten Reihenfolge wurden in Fusion unter macOS geprüft.
Varianten stehen bei jeder Breite in Zeilen. Parameter und Konstruktionselemente stehen immer in Spalten. Namen werden an Wortgrenzen umgebrochen. Horizontales Scrollen beginnt erst, wenn die Wertespalten in lesbarer Breite nicht mehr hineinpassen.

Die Tabelle bleibt bis zum Klick auf **Speichern** ein Entwurf. Beim Abbrechen oder Schließen bestätigen Sie, ob der Entwurf verworfen werden soll. Das Modell bleibt dabei unverändert. Beim Speichern wird jede Zeile geprüft, nur die bearbeitete aktive Variante angewendet und die Tabelle gespeichert. Im Modus **Ohne Variante** werden nur Werte gespeichert. Parameter außerhalb der Konfiguration bleiben global. Sie werden nie automatisch aufgenommen. Ein Tabellensymbol in der gemeinsamen Parameterliste kennzeichnet konfigurierte Elemente.

Alte Varianten aus Version 1.x bleiben in ihrem Speicherformat. Version 2.0 verwendet ein separates Format und liest oder migriert diese Varianten nicht.
Siehe [Varianten 2.0](VARIANTS_V2.de.md).

## Mit F3D speichern und weitergeben

Varianten werden in den Attributen der Fusion-Konstruktion gespeichert. Verwenden Sie die normale Speicherfunktion von Fusion oder den F3D-Export, um sie zu behalten. Paramood löst keine Speicherung in der Cloud aus. Geben Sie die F3D-Datei weiter und öffnen Sie sie in Fusion bei laufendem Paramood, um ihre Varianten zu lesen.

Beim erneuten Öffnen vergleicht Paramood die gespeicherten Werte der konfigurierten Elemente mit dem Modell. Numerische Werte werden mit einer Toleranz in den internen Fusion-Einheiten verglichen. Texte müssen genau übereinstimmen, einschließlich Leerzeichen und leerer Texte. Eine vollständige Übereinstimmung wählt die jeweilige Variante aus. Wenn mehrere Varianten übereinstimmen, wird die erste Zeile in der gespeicherten Reihenfolge ausgewählt. Wenn keine übereinstimmt, zeigt die Kopfzeile **Ohne Variante**. Eine ausdrückliche Auswahl von **Ohne Variante** wird für das spätere Öffnen nicht als dauerhafte Rücksetzanweisung gespeichert.

Auch ein gültiger Parameterausdruck kann in der Zeitleiste von Fusion ein fehlerhaftes Konstruktionselement verursachen. Die angewendete Variante bleibt bei Warnungen oder Fehlern der Zeitleiste erhalten. Prüfen Sie die Geometrie und wählen Sie eine fehlerfreie Konfiguration, bevor Sie ein Modell für andere speichern. Ausdrucksfehler, veraltete Anfragen und unvollständige Schreibvorgänge werden separat gemeldet.

## Textparameter

Ein Literal in Anführungszeichen erzeugt automatisch einen Textparameter.

```text
caption='Body'
```

`caption="Body"` wird ebenfalls akzeptiert. Die Liste zeigt den berechneten Text. Beim Öffnen des Editors sehen Sie den ursprünglichen Ausdruck. Beim Bearbeiten einer Formel bleiben ihre Verweise erhalten.

```text
label=caption+' / Compact'
```

Für den vorhandenen Längenparameter `width` können Sie beispielsweise diesen bedingten Textausdruck verwenden.

```text
label=if(width<20 mm; 'Short'; 'Long')
```

Unterstützte Textausdrücke umfassen Literale, Verweise auf Textparameter, Verkettung mit `+` und `if` mit einem einzelnen Vergleich kompatibler Werte. Zahlen und Text können nicht als Operanden gemischt werden. Der Typ eines vorhandenen Parameters kann nicht geändert werden.

| Eingabe | Inhalt |
| --- | --- |
| `caption=''` | Leerer Text |
| `caption='a=b;c'` | Gleichheitszeichen und Semikolon im Text |
| `caption='Bird\'s feeder'` | Ein Apostroph im Text |
| `caption='Line 1\nLine 2'` | Ein Zeilenumbruch |
| `caption='C:\\Example'` | Ein umgekehrter Schrägstrich |

Beide Arten von Anführungszeichen werden in Fusion-Ausdrücke mit einfachen Anführungszeichen umgewandelt. Unterstützte Escape-Sequenzen sind `\'`, `\\`, `\n`, `\r` und `\t`. Ein doppeltes Anführungszeichen darf in einem einfach begrenzten Literal ohne Escape-Zeichen stehen. Unbekannte Escape-Sequenzen und unmittelbar aufeinanderfolgende Literale wie `'a''b'` werden abgelehnt. Verwenden Sie zum Verketten `'a'+'b'`.

Ein Textergebnis ist auf 65.536 Zeichen begrenzt. Der erwartete Gesamttext mehrerer geplanter Zuweisungen ist auf 262.144 Zeichen begrenzt. Nicht unterstützte Ausdrücke führen zur Ablehnung, wenn sie für die angeforderte Änderung benötigt werden. Unabhängige Textformeln allein blockieren keine numerischen Änderungen. Abhängigkeitsprüfungen erfassen weiterhin den vollständigen Modellgraphen.

## Ungenutzte Parameter bereinigen

Klicken Sie auf das Besensymbol neben der Baumsuche. Die separate Palette **Paramood – Bereinigung** analysiert das aktive Modell und listet Namen, Ausdrücke und Werte der Kandidaten auf. Das Öffnen oder Aktualisieren der Vorschau ändert das Modell nicht.

Die Kandidaten sind zunächst ausgewählt. Entfernen Sie das Häkchen bei Parametern, die Sie behalten möchten. Alle Eingabeparameter, die ihre Formeln benötigen, bleiben ebenfalls erhalten. Der Grund steht jeweils daneben. Favoriten, von Modelloperationen benötigte Parameter sowie Ziele und Formeln gespeicherter Varianten sind geschützt. Die Suche filtert die angezeigten Zeilen, während die Auswahl erhalten bleibt. Mit **Auswahl aufheben** entfernen Sie alle Häkchen.

Klicken Sie auf **Auswahl löschen…**, prüfen Sie die Anzahl und bestätigen Sie mit **Parameter löschen**. Paramood prüft Dokument, Parameteridentitäten, Modellgraph, gespeicherte Varianten und Vorschau erneut. Anschließend prüft es bei jedem Schritt, ob Fusion das Löschen zulässt. Wenn Fusion einen Schritt ablehnt, wird die gesamte Transaktion abgebrochen. Eine erfolgreiche Bereinigung können Sie mit **Undo** in Fusion rückgängig machen. Aktualisieren Sie nach Konflikten oder externen Modelländerungen die Vorschau. Ein zusätzlicher nativer Löschblocker kann erst sichtbar werden, nachdem abhängige Parameter entfernt wurden. In diesem Fall wird die gesamte Transaktion zurückgesetzt.

## Einschränkungen

- Bearbeitet werden nur Parameter der aktiven Konstruktion. Extern verknüpfte Komponenten bleiben unverändert.
- Fusion kann Änderungen und Löschvorgänge verhindern. Abhängige Bemaßungen sind schreibgeschützt.
- Eine gültige Anfrage, die das Modell ändert, beendet einen aktiven nativen Befehl vor dem Schreiben in einer separaten Paramood-Transaktion. Wenn Sie die aktuelle Vorschau des nativen Befehls selbst abschließen oder verwerfen möchten, beenden Sie den Befehl zuerst. Das Bearbeiten einer geöffneten Skizze ohne aktiven Befehl wird unterstützt. Nach dem Abbruch einer Vorschau behält Paramood die erfassten Stände für Varianten und Dokumenteinheiten bei. Hat sich ein Stand geändert, aktualisieren Sie die Vorschau und versuchen Sie es erneut.
- Normale, über Fusion zugängliche Auswahlen werden vor der Parametertransaktion erfasst und danach wiederhergestellt. Wenn sich das aktive Dokument oder der Befehl ändert, wird die Wiederherstellung beendet. Ungültige Objekte und neue, unabhängige Auswahlen werden dabei nicht verändert. Eine Auswahl aus einer beendeten nativen Vorschau wird nicht wiederhergestellt. Das Erstellen von Parametern wird nach dem Zurücksetzen der Vorschau erneut geprüft und nur fortgesetzt, wenn die geplanten Operationen weiterhin der ursprünglichen Vorschau entsprechen. Transaktionen mit **Circle**, gespeicherte Varianten, Text, Löschen, Dokumenteinheiten und das Wiederherstellen der Auswahl wurden unter macOS in einem temporären Modell geprüft. Andere native Befehle wurden nur teilweise validiert. Siehe die [unabhängige Wiederholungsprüfung](validation/strict-reacceptance-2026-11-12.md).
- Die Bereinigung entfernt Benutzerparameter erst nach einer ausdrücklichen Vorschau und Bestätigung. Sie ist gesperrt, wenn native Abhängigkeiten unsicher sind, gespeicherte Varianten nicht aufgelöst werden können oder die Vorschau veraltet ist.
- Automatisierte Prüfungen und Fusion-Tests mit temporären Konstruktionen decken einen Teil der vollständigen Abnahme der installierten Palette ab. Die native Validierung unter Windows steht aus. Den geprüften Umfang entnehmen Sie den Validierungshinweisen der jeweiligen Version.

## Rundgang durch das Modell

Das [Cedar-&-Sage-Beispiel](DEMO_V2.de.md) zeigt den Variantenwechsel, Namen von Parametern und Gruppen sowie Textformeln in einem Futterhaus-Modell.

### Referenzen suchen

Bewegen Sie den Mauszeiger über eine Parameterzeile, bis die Lupe erscheint, und klicken Sie darauf, um **Referenzen suchen** zu öffnen. Das Pop-up zeigt die zugehörigen Skizzen und Elemente der Zeitleiste, die verwendenden Ausdrücke und abhängige Benutzerparameter. **Direkte** Referenzen nennen den Parameter im Ausdruck. **Indirekte** Referenzen zeigen die Kette der dazwischenliegenden Parameter. Mehrere Verwendungen innerhalb eines Elements werden zusammengefasst.

Klicken Sie auf einen abhängigen Parameter, um dessen Referenzen zu suchen. Über die Navigationsschaltflächen gelangen Sie zu einer früheren Suche zurück. Klicken Sie auf ein Konstruktionselement oder eine Skizze, um es in Fusion auszuwählen. Beenden Sie den aktiven Befehl oder die Skizzenbearbeitung, bevor Sie ein Ergebnis auswählen. Bei der Auswahl werden das aktive Dokument, die Parameteridentität und das aktuelle Vorliegen der Referenz erneut geprüft. Die Zeitleistenmarkierung und die Ausdrücke bleiben unverändert.

Eine gestrichelte Unterstreichung kennzeichnet einen Benutzerparameter, für den keine Abhängigkeiten nachgewiesen wurden und der in keiner gespeicherten Variantenspalte oder -formel verwendet wird. Modellparameter sind bereits Modellobjekten zugeordnet. Bei unbekannten oder widersprüchlichen Abhängigkeitsdaten erscheint keine Kennzeichnung als ungenutzt. Kann das zugehörige Element der Zeitleiste nicht aufgelöst werden, zeigt das Ergebnis eine Warnung an und lässt die Verwendung offen. Externe oder private Referenzen, die Fusions Parameter-API nicht bereitstellt, können nicht aufgelistet werden.
