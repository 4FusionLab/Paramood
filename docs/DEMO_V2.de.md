# Cedar & Sage – Demo für Paramood 2.0

[English](DEMO_V2.md) · [Русский](DEMO_V2.ru.md) · **Deutsch** · [Français](DEMO_V2.fr.md) · [简体中文](DEMO_V2.zh.md) · [Arbeiten mit Varianten](VARIANTS_V2.de.md)

Der [Demo-Export für 2.0](../examples/cedar-sage-v2/Cedar-Sage-Paramood-2-review.f3d) wurde in Fusion 2706.1.17 unter macOS erneut geöffnet. Alle drei Varianten wurden über die aus dem Quellcode geladene Palette angewendet. Alle 11 Spalten konnten aufgelöst werden. Die vorhandene [Cedar-&-Sage-Datei](../examples/cedar-sage/Cedar-Sage-Paramood.f3d) im Repository gehört zur Version 1.x. Ihre gespeicherten Varianten erscheinen in 2.0 nicht. Verwenden Sie für die hier gezeigten Schritte den Demo-Export für 2.0.

## Die Variantentabelle erkunden

Öffnen Sie die geprüfte Demo für 2.0 in Fusion bei laufendem Paramood. Öffnen Sie die Variantenauswahl und wählen Sie in deren Kopfzeile **Varianten bearbeiten**. Die Tabelle verwendet eine Konfiguration für das gesamte Modell. Jede Variante bildet eine Zeile, und jeder ausgewählte Parameter oder jedes ausgewählte Element der Zeitleiste bildet eine Spalte. Ein Element mit Häkchen ist **Aktiviert**. Ein Element ohne Häkchen ist **Unterdrückt**.

Das Beispielmodell enthält die folgenden gespeicherten Ausdrücke und Zustände. Die Breite der Variante Compact beträgt 120 mm und wurde vom Modelleigentümer bestätigt.

| Variante | Schalenbreite | Schalentiefe | Pfostenhöhe | Dachneigung | Elemente der Sitzstange |
| --- | --- | --- | --- | --- | --- |
| Classic | 180 mm | 130 mm | 120 mm | 25 deg | Aktiviert |
| Compact | 120 mm | 100 mm | 100 mm | 30 deg | Unterdrückt |
| Garden | 220 mm | 160 mm | 150 mm | 20 deg | Aktiviert |

Jede Zeile enthält außerdem `caption_variant` mit dem Namen der Variante. Die sechs konfigurierten Elemente der Sitzstange bilden die beiden Stützen, die Landestange und deren abgerundete Kanten ab. Die übrigen Modellparameter gelten global. Der Parameter `post=4` ist nicht Teil der Konfiguration. Seine Rolle in der Demo ist offen.

Wählen Sie in der Kopfzeile eine andere Variante aus, um sie anzuwenden. Prüfen Sie die Geometrie, die Beschriftung und die Zeitleiste. Wählen Sie zum Experimentieren **Varianten bearbeiten**, klicken Sie auf eine Zelle und bearbeiten Sie ihren Ausdruck. Die Tabelle bleibt bis zum Klick auf **Speichern** ein Entwurf. Mit **Abbrechen** verwerfen Sie Änderungen nach einer Bestätigung. Beim Speichern werden alle Zeilen geprüft. Die aktive Zeile wird angewendet, wenn sie geändert wurde. Andere Zeilen werden gespeichert, ohne die Variante zu wechseln. **Ohne Variante** behält den aktuellen Modellzustand bei, ohne eine Zeile anzuwenden. Wenn Sie einen Parameter außerhalb der Konfiguration bearbeiten, bleibt er außerhalb der Tabelle.

Der Zelleneditor unterstützt IntelliSense, `this`, relative Änderungen und die unterstützten Ausdrücke zum Erstellen und Verknüpfen von Parametern. Neue CAD-Parameter werden erst beim Speichern erstellt. Ein Tabellensymbol in der Hauptparameterliste kennzeichnet konfigurierte Parameter.

<a name="variant-labels"></a>

## Variantenbeschriftungen am Futterhaus

Öffnen Sie im Fusion-Browser den Ordner **Skizzen** der Hauptkonstruktion und blenden Sie **Sketch32** über das Sichtbarkeitssymbol ein. Der Skizzentext verwendet `caption_variant`. Beim Variantenwechsel ändert sich deshalb die Beschriftung an der inneren Rückwand. Die Fusion-Aufnahmen zeigen denselben Kamerawinkel.

![Cedar & Sage mit der Skizzenbeschriftung Classic an der inneren Rückwand](../assets/screenshots/2.5.0/classic-caption.jpg)

![Cedar & Sage mit der Skizzenbeschriftung Compact an der inneren Rückwand](../assets/screenshots/2.5.0/compact-caption.jpg)

![Cedar & Sage mit der Skizzenbeschriftung Garden an der inneren Rückwand](../assets/screenshots/2.5.0/garden-caption.jpg)

Auf dem Futterhaus steht **Compact**. Daneben zeigt die Tabelle die gespeicherten Werte für `caption.variant` der Varianten **Classic**, **Compact** und **Garden**. Ein Klick öffnet das Bild in Originalgröße.

[![Fusion mit der Beschriftung Compact an der Wand und den drei gespeicherten Beschriftungen in der Variantentabelle](../assets/screenshots/2.5.0/palette-variant-table-caption.jpg)](../assets/screenshots/2.5.0/palette-variant-table-caption.jpg)

## Eine Kopie weitergeben

Laden Sie die verlinkte F3D-Datei herunter und öffnen Sie sie in Fusion mit Paramood 2.0. Speichern Sie für Experimente eine eigene Kopie. Auch ein gültiger Ausdruck kann eine Warnung oder einen Fehler in der Fusion-Zeitleiste verursachen. Prüfen Sie das Modell vor der Weitergabe. Paramood speichert seine Variantendaten in der Konstruktion und arbeitet ohne Autodesk Configuration API. Der Funktionsumfang dieses Ablaufs deckt einen Teil der Fusion-Konfigurationen ab.

Die SHA-256-Prüfsumme des Demo-Exports lautet `853d7084c86c46380adfdaa9f442d410e5b262df4caea0eb4b75cf79bd37e639`. Die Benutzeroberfläche des installierten Pakets wurde unter macOS in begrenztem Umfang geprüft. Die native Validierung unter Windows steht aus.

![Modell in der Variante Classic](../assets/screenshots/v2-review/classic.png)

![Modell in der Variante Compact](../assets/screenshots/v2-review/compact.png)

![Modell in der Variante Garden](../assets/screenshots/v2-review/garden.png)

Die Aufnahmen zeigen die Fusion-Grafikansicht des erneut geöffneten Beispielmodells.
