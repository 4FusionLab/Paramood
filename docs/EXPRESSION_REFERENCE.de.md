# Referenz für Fusion-Ausdrücke

[English](EXPRESSION_REFERENCE.md) · [Русский](EXPRESSION_REFERENCE.ru.md) · **Deutsch** · [Français](EXPRESSION_REFERENCE.fr.md) · [简体中文](EXPRESSION_REFERENCE.zh.md)

Paramood verwendet die Ausdruckssprache von Autodesk Fusion, bei der Groß- und Kleinschreibung eine Rolle spielen. Diese Referenz und der Editor verwenden dieselben Metadaten aus `Paramood/core/expression_catalog.json`.

Dezimalzahlen in einem numerischen Ausdruck dürfen mit einem Punkt beginnen. Fusion speichert `.2 mm` als `0.2 mm` und `-.2 mm` als `-0.2 mm`.

## Funktionen

Trennen Sie Argumente mit Semikolons. Die Funktionsvervollständigung verwendet vorhandene Klammern und setzt den Cursor dazwischen. Fusion prüft numerische Ausdrücke und berechnet ihre Ergebnisse.

### `sin(angle)`

Gibt den Sinus eines Winkels zurück.

Trigonometrie. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `angle` | Winkel | Auszuwertender Winkel. |

Beispiel: `sin(30 deg)`.

Geben Sie die Einheit deg oder rad an. Argumente ohne Einheit verwenden die Winkeleinstellungen von Fusion.

### `cos(angle)`

Gibt den Kosinus eines Winkels zurück.

Trigonometrie. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `angle` | Winkel | Auszuwertender Winkel. |

Beispiel: `cos(30 deg)`.

Geben Sie die Einheit deg oder rad an. Argumente ohne Einheit verwenden die Winkeleinstellungen von Fusion.

### `tan(angle)`

Gibt den Tangens eines Winkels zurück.

Trigonometrie. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `angle` | Winkel | Auszuwertender Winkel. |

Beispiel: `tan(30 deg)`.

Geben Sie die Einheit deg oder rad an. Argumente ohne Einheit verwenden die Winkeleinstellungen von Fusion.

### `sinh(angle)`

Gibt den hyperbolischen Sinus eines Winkels zurück.

Trigonometrie. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `angle` | Winkel | Auszuwertender Winkel. |

Beispiel: `sinh(30 deg)`.

Geben Sie die Einheit deg oder rad an. Argumente ohne Einheit verwenden die Winkeleinstellungen von Fusion.

### `cosh(angle)`

Gibt den hyperbolischen Kosinus eines Winkels zurück.

Trigonometrie. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `angle` | Winkel | Auszuwertender Winkel. |

Beispiel: `cosh(30 deg)`.

Geben Sie die Einheit deg oder rad an. Argumente ohne Einheit verwenden die Winkeleinstellungen von Fusion.

### `tanh(angle)`

Gibt den hyperbolischen Tangens eines Winkels zurück.

Trigonometrie. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `angle` | Winkel | Auszuwertender Winkel. |

Beispiel: `tanh(30 deg)`.

Geben Sie die Einheit deg oder rad an. Argumente ohne Einheit verwenden die Winkeleinstellungen von Fusion.

### `asin(value)`

Gibt den Arkussinus als Winkel zurück.

Trigonometrie. Rückgabewert: Winkel.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Einheitenloser Eingabewert. |

Beispiel: `asin(0.5)`.

−1 ≤ Wert ≤ 1.

### `acos(value)`

Gibt den Arkuskosinus als Winkel zurück.

Trigonometrie. Rückgabewert: Winkel.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Einheitenloser Eingabewert. |

Beispiel: `acos(0.5)`.

−1 ≤ Wert ≤ 1.

### `atan(value)`

Gibt den Arkustangens als Winkel zurück.

Trigonometrie. Rückgabewert: Winkel.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Einheitenloser Eingabewert. |

Beispiel: `atan(1)`.

### `asinh(value)`

Gibt den inversen hyperbolischen Sinus als Winkel zurück.

Trigonometrie. Rückgabewert: Winkel.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Einheitenloser Eingabewert. |

Beispiel: `asinh(1)`.

### `acosh(value)`

Gibt den inversen hyperbolischen Kosinus als Winkel zurück.

Trigonometrie. Rückgabewert: Winkel.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Einheitenloser Eingabewert. |

Beispiel: `acosh(2)`.

Wert ≥ 1.

### `atanh(value)`

Gibt den inversen hyperbolischen Tangens als Winkel zurück.

Trigonometrie. Rückgabewert: Winkel.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Einheitenloser Eingabewert. |

Beispiel: `atanh(0.5)`.

−1 < Wert < 1.

### `sqrt(value)`

Gibt die Quadratwurzel zurück.

Mathematik. Rückgabewert: Quadratwurzel der Eingabedimension.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | numerisch | Auszuwertender Wert. |

Beispiel: `sqrt(4)`.

Die Eingabe muss nichtnegativ sein. Die Dimensionsexponenten müssen eine Quadratwurzel zulassen.

### `abs(value)`

Gibt den Absolutwert zurück.

Mathematik. Rückgabewert: wie bei der Eingabe.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | numerisch | Auszuwertender Wert. |

Beispiel: `abs(-5 mm)`.

### `floor(value)`

Rundet auf die nächstkleinere ganze Zahl ab.

Mathematik. Rückgabewert: wie bei der Eingabe.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | numerisch | Auszuwertender Wert. |

Beispiel: `floor(-1.5)`.

### `ceil(value)`

Rundet auf die nächstgrößere ganze Zahl auf.

Mathematik. Rückgabewert: wie bei der Eingabe.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | numerisch | Auszuwertender Wert. |

Beispiel: `ceil(1.5)`.

### `round(value)`

Rundet auf die nächste ganze Zahl.

Mathematik. Rückgabewert: wie bei der Eingabe.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | numerisch | Auszuwertender Wert. |

Beispiel: `round(-1.5)`.

Werte genau in der Mitte werden von null weg gerundet.

### `sign(value)`

Gibt bei positiver Eingabe 1 zurück, sonst 0.

Mathematik. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | numerisch | Auszuwertender Wert. |

Beispiel: `sign(-2)`.

Die Fusion-Funktion sign gibt nur 0 oder 1 zurück.

### `exp(value)`

Gibt e hoch Eingabewert zurück.

Mathematik. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Auszuwertender Wert. |

Beispiel: `exp(2)`.

Das Ergebnis muss endlich sein.

### `ln(value)`

Gibt den natürlichen Logarithmus zurück.

Mathematik. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Auszuwertender Wert. |

Beispiel: `ln(E)`.

Wert > 0.

### `log(value)`

Gibt den Zehnerlogarithmus zurück.

Mathematik. Rückgabewert: einheitenlos.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `value` | einheitenlos | Auszuwertender Wert. |

Beispiel: `log(100)`.

Wert > 0.

### `min(first; second)`

Gibt den kleineren von zwei Werten zurück.

Mathematik. Rückgabewert: wie bei der Eingabe.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `first` | numerisch | Erster Wert. |
| `second` | wie beim ersten Wert | Zweiter Wert mit derselben Dimension. |

Beispiel: `min(2 mm; 3 mm)`.

Genau zwei Argumente mit derselben Dimension.

### `max(first; second)`

Gibt den größeren von zwei Werten zurück.

Mathematik. Rückgabewert: wie bei der Eingabe.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `first` | numerisch | Erster Wert. |
| `second` | wie beim ersten Wert | Zweiter Wert mit derselben Dimension. |

Beispiel: `max(2 mm; 3 mm)`.

Genau zwei Argumente mit derselben Dimension.

### `pow(base; exponent)`

Potenziert die Basis mit dem angegebenen Exponenten.

Mathematik. Rückgabewert: Dimension der Basis hoch Exponent.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `base` | numerisch | Basiswert. |
| `exponent` | einheitenlos | Exponent. |

Beispiel: `pow(2; 3)`.

Fusion rundet Dezimalexponenten auf acht Nachkommastellen. Das Ergebnis muss reell und endlich sein.

### `random()`

Gibt einen nichtdeterministischen Zufallswert ohne Einheit zurück.

Mathematik. Rückgabewert: einheitenlos.

Beispiel: `random()`.

Die Vorschau zeigt einen Beispielwert. Beim Anwenden oder Neuberechnen wertet Fusion den ursprünglichen Ausdruck erneut aus. Der Wert kann sich ändern.

### `if(condition; whenTrue; whenFalse)`

Gibt je nach logischer Bedingung einen von zwei Ausdrücken zurück.

Logik. Rückgabewert: wie bei den Zweigen.

| Argument | Typ oder Dimension | Beschreibung |
| --- | --- | --- |
| `condition` | boolesch | Logische Prüfung mit Vergleichen und den Operatoren and, or oder not. |
| `whenTrue` | beliebig | Wert bei wahrer Bedingung. |
| `whenFalse` | wie bei whenTrue | Wert bei falscher Bedingung mit derselben Dimension und demselben Typ. |

Beispiel: `if(2 mm < 3 mm; 10 mm; 20 mm)`.

Fusion wertet nur den gewählten Zweig aus. Einheitenlose numerische Zweige können die Dimension des anderen Zweigs übernehmen.

## Konstanten

Groß- und Kleinschreibung ist relevant. Konstanten werden als Werte verwendet. Im Editor unterscheidet sie eine eigene Farbe von Parametern und Funktionen.

| Name | Wert | Einheit oder Dimension | Beispiel |
| --- | --- | --- | --- |
| `PI` | 3.141592653589793 | einheitenlos | `2 * PI * 5 mm` |
| `E` | 2.718281828459045 | einheitenlos | `ln(E)` |
| `Gravity` | 980.665 | cm/s^2 | `Gravity / (1 mm / s^2)` |
| `SpeedOfLight` | 29979245800 | cm/s | `SpeedOfLight / (1 mm / s)` |

## Operatoren

Arithmetische Operatoren sind `+`, `-`, `*`, `/`, `%` und `^`. Potenzierung ist rechtsassoziativ und hat Vorrang vor dem unären Minus. `-2^2` ergibt `-4`, `2^3^2` ergibt `512`. Der Modulo übernimmt das Vorzeichen des Dividenden. `-7 % 3` ergibt `-1`.

In `if`-Bedingungen stehen `>`, `<`, `>=`, `<=`, `==`, `<>`, `and`, `or` und `not` zur Verfügung. Logische Ausdrücke lassen sich mit Klammern gruppieren. Fusion unterstützt die Python-Operatoren `!=` und `**` nicht.

## Einheiten und Dimensionen

Der Editor erkennt die folgenden Kürzel aus der Autodesk-Einheitenreferenz.

`rad`, `deg`, `grad`, `rpm`, `acre`, `circular_mil`, `farad`, `coulomb`, `S`, `mho`, `dol`, `A`, `J`, `erg`, `calorie`, `Btu`, `V`, `ccs`, `cis`, `cfm`, `cmh`, `gpm`, `lph`, `N`, `dyne`, `lbforce`, `ounceforce`, `tonforce`, `Hz`, `lx`, `H`, `mm`, `cm`, `m`, `hm`, `micron`, `in`, `ft`, `yd`, `mi`, `nauticalMile`, `mil`, `cd`, `EV`, `lm`, `Wb`, `maxwell`, `T`, `gamma`, `gauss`, `oersted`, `g`, `kg`, `slug`, `lbmass`, `ouncemass`, `tonmass`, `pcs`, `W`, `hp`, `Pa`, `psi`, `psf`, `ksi`, `bar`, `atm`, `inH2O`, `ftH2O`, `mH2O`, `mmHg`, `inHg`, `ohm`, `sr`, `mps`, `fps`, `mph`, `knots`, `mmpm`, `mpm`, `inpm`, `ftpm`, `mole`, `K`, `C`, `F`, `R`, `s`, `min`, `hr`, `poise`, `l`, `gal`, `qt`, `pt`, `cup`, `fl_oz`.

Vorschau, Berechnung und Anwenden unterstützen die 96 aufgeführten Kürzel, zusammengesetzte Dimensionen und native Einheitenaliase. Die Metadaten enthalten in Fusion geprüfte Dimensionen, Faktoren, Offsets und kanonische Aliase. Beispiele sind `area=10 mm*20 mm`, `mass=5 kg`, `force=2 N`, `temperature=-20 C`, `speed=SpeedOfLight` und `root=pow(8 mm^3;1/3)`. Ein Dezimalexponent ist zulässig, wenn Fusion die resultierende Dimension akzeptiert. Fusion entscheidet über gebrochene Dimensionen und lehnt etwa einen alleinstehenden Ausdruck `sqrt(4 mm)` ab.

Native Anführungszeichen und Symbole wie `1"`, `1'`, `2 µ` und `30 °` sind als Suffixe zulässig. Solche Einheitenzeichen öffnen kein Textliteral und erfassen keine folgenden Definitionen. Ein Wert wie `'1"'` bleibt Text. Lange native Aliase wie `2 centimeter` werden mit `formatUnits` von Fusion normalisiert.

`n` ist ein einheitenloses Suffix von Paramood und wird vor der Übergabe an Fusion entfernt. Die Planung verwendet intern Millimeter, Fusion Zentimeter. Umrechnungen abgeleiteter Einheiten beachten den Längenexponenten. Andere Basisdimensionen verwenden die internen Fusion-Einheiten. Temperaturoffsets bleiben erhalten.

## Signaturhilfe und Diagnose

Die Eingabe von `(` öffnet die Funktionssignatur. Das aktuelle Argument ist hervorgehoben. Mit `;` wechseln Sie zum nächsten. Verschachtelte Aufrufe, gruppierte Ausdrücke, Cursorbewegungen und Änderungen vorhandener Formeln aktualisieren die Signatur. Nach einem inneren Aufruf wird die äußere Signatur wieder angezeigt. Beschreibungen, Dimensionen, Beschränkungen, Rückgabetypen und Beispiele passen in schmale Paletten und lassen sich bei Bedarf scrollen.

Bestätigte Fehler sind gewellt unterstrichen. Beim Überfahren wird eine Erklärung in der gewählten Oberflächensprache angezeigt. Geprüft werden unbekannte Aufrufe und abgeschlossene Parameterreferenzen, unbekannte Einheiten, falsche Argumentanzahl, klar unvereinbare Dimensionen, Kommas, ungültige Operatoren, überschüssige schließende Klammern und der Aufruf einer Konstanten. Fehlende letzte Argumente, offene Klammern, offene Zeichenketten und unvollständige Namen gelten als unfertige Eingabe. Die lokale Dimensionsdiagnose erfasst Ausdrücke mit lokal bestimmbarem Typ. Vorschau und Anwenden übernehmen die vollständige Prüfung. Eine nicht geschlossene Klammer wird in der Vorschau gemeldet.

## Native Auswertung und Zufallsausdrücke

Die Bridge übergibt die ursprünglichen numerischen Ausdrücke im Fusion-Hauptthread an `FusionUnitsManager.isValidExpression` und `evaluateExpression`. Die symbolische Schicht leitet Einheitenhinweise ab und ersetzt Parameter, die erst angelegt oder geändert werden, durch ihre geplanten Werte. Unveränderte Referenzen und Quellformeln bleiben erhalten. Gültige native Ergebnisse haben Vorrang vor lokalen numerischen Näherungen. Die Vorschau kommt ohne temporäre Modellparameter aus.

`random()` funktioniert im Rechner, in der Vorschau, beim Anwenden, in der direkten Bearbeitung, in Abhängigkeiten und in gespeicherten Varianten. Die Vorschau kennzeichnet Stichproben mit `≈` und erläutert sie. Beim Anwenden wird die Originalformel mit `random()` gespeichert und die Liste zeigt die tatsächlichen Fusion-Werte. Der Adapter prüft Ausdruck, Typ und Endlichkeit, ohne Abgleich mit der vorherigen Stichprobe. Die Stichprobenmarkierung wird an abhängige Werte weitergegeben.

Vorschaustände speichern die Identität des Dokuments und der Variante, Ausdrücke, Einheiten und deterministische Werte. Eine zufallsbedingte Wertänderung lässt die Vorschau gültig. Änderungen an Formel, Einheit, Dokument oder deterministischem Wert machen sie ungültig. Varianten mit Zufallsausdrücken werden nach Neuberechnung und erneutem Öffnen anhand der Ausdrücke erkannt.

Fusion bestimmt die Semantik der verzögerten `if`-Zweige, impliziter numerischer Einheiten, dimensionsbehafteter `floor`/`ceil`/`round` und von `sign` mit dimensionsbehafteter Eingabe. `if(1<2;2;1/0)` ist zulässig, weil Fusion nur den gewählten Zweig auswertet. Fusion-Fehler werden strukturiert über die Bridge gemeldet. Vor dem Schreiben werden Zyklen, Dokumentidentität, Parametertypen und die Aktualität deterministischer Daten geprüft.

Der reine Offline-Auswerter dient Fusion-unabhängigen Tests und der Einheitenrechnung. Hostabhängige Werte wie Zufallsstichproben und Winkelvorgaben erfordern einen nativen Aufruf. Grenzen für Eingabe- und Nutzlastgrößen schützen weiterhin die Paletten-Bridge.

## Tastenkürzel

| Taste | Aktion |
| --- | --- |
| Ctrl+Space | Vervollständigung öffnen |
| Pfeil nach oben / unten | Vorschlag auswählen |
| Tab / Enter | Ausgewählten Vorschlag übernehmen |
| Escape | Vervollständigung schließen oder bei geschlossener Liste die Bearbeitung abbrechen |
| Enter bei geschlossener Vervollständigung | Ausdruck auswerten oder Vorschau öffnen |
| Shift+Enter | Zeilenumbruch in mehrzeiligen Editoren einfügen |

## Quellen und Überprüfung

- [Autodesk-Referenz zu Parametern](https://help.autodesk.com/cloudhelp/ENU/Fusion-Model/files/GUID-76272551-3275-46C4-AE4D-10D58B408C20.htm)
- [Autodesk-Referenz zu Einheitentypen](https://help.autodesk.com/cloudhelp/ENU/Fusion-Model/files/DSN-REF-PARAMETERS-UNITS.htm)
- [FusionUnitsManager](https://autodeskfusion360.github.io/FusionAPIReference/Fusion_API_Documentation/files/FusionUnitsManager.htm)
- [Tooltip-API von CodeMirror](https://codemirror.net/docs/ref/#view.showTooltip)

Die Autodesk-Referenz beschreibt die Typen von `sign` und `exp` allgemein. Paramood dokumentiert das beobachtete Zahlenverhalten. `sign(-2)=0`, `sign(0)=0`, die Rundung auf halber Strecke von null weg, zwei Argumente für `min`/`max` und Winkel als Ergebnis inverser hyperbolischer Funktionen wurden in Fusion 2706.1.17 auf macOS geprüft. Siehe [native Prüfnachweise](EXPRESSION_ACCEPTANCE.md).
