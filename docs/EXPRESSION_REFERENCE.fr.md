# Référence des expressions Fusion

[English](EXPRESSION_REFERENCE.md) · [Русский](EXPRESSION_REFERENCE.ru.md) · [Deutsch](EXPRESSION_REFERENCE.de.md) · **Français** · [简体中文](EXPRESSION_REFERENCE.zh.md)

Paramood utilise le langage d’expressions d’Autodesk Fusion, sensible à la casse. Cette référence et l’éditeur partagent les métadonnées de `Paramood/core/expression_catalog.json`.

Dans une expression numérique, un nombre décimal peut commencer par un point. Fusion enregistre `.2 mm` sous la forme `0.2 mm` et `-.2 mm` sous la forme `-0.2 mm`.

## Fonctions

Séparez les arguments par des points-virgules. La saisie automatique réutilise les parenthèses existantes et y place le curseur. Fusion vérifie et calcule les expressions numériques.

### `sin(angle)`

Renvoie le sinus d’un angle.

Trigonométrie. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `angle` | angle | Angle à évaluer. |

Exemple: `sin(30 deg)`.

Indiquez les unités deg ou rad. Les arguments sans unité suivent les préférences d’angle de Fusion.

### `cos(angle)`

Renvoie le cosinus d’un angle.

Trigonométrie. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `angle` | angle | Angle à évaluer. |

Exemple: `cos(30 deg)`.

Indiquez les unités deg ou rad. Les arguments sans unité suivent les préférences d’angle de Fusion.

### `tan(angle)`

Renvoie la tangente d’un angle.

Trigonométrie. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `angle` | angle | Angle à évaluer. |

Exemple: `tan(30 deg)`.

Indiquez les unités deg ou rad. Les arguments sans unité suivent les préférences d’angle de Fusion.

### `sinh(angle)`

Renvoie le sinus hyperbolique d’un angle.

Trigonométrie. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `angle` | angle | Angle à évaluer. |

Exemple: `sinh(30 deg)`.

Indiquez les unités deg ou rad. Les arguments sans unité suivent les préférences d’angle de Fusion.

### `cosh(angle)`

Renvoie le cosinus hyperbolique d’un angle.

Trigonométrie. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `angle` | angle | Angle à évaluer. |

Exemple: `cosh(30 deg)`.

Indiquez les unités deg ou rad. Les arguments sans unité suivent les préférences d’angle de Fusion.

### `tanh(angle)`

Renvoie la tangente hyperbolique d’un angle.

Trigonométrie. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `angle` | angle | Angle à évaluer. |

Exemple: `tanh(30 deg)`.

Indiquez les unités deg ou rad. Les arguments sans unité suivent les préférences d’angle de Fusion.

### `asin(value)`

Renvoie l’arcsinus sous forme d’angle.

Trigonométrie. Résultat de type angle.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur d’entrée sans unité. |

Exemple: `asin(0.5)`.

−1 ≤ valeur ≤ 1.

### `acos(value)`

Renvoie l’arccosinus sous forme d’angle.

Trigonométrie. Résultat de type angle.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur d’entrée sans unité. |

Exemple: `acos(0.5)`.

−1 ≤ valeur ≤ 1.

### `atan(value)`

Renvoie l’arctangente sous forme d’angle.

Trigonométrie. Résultat de type angle.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur d’entrée sans unité. |

Exemple: `atan(1)`.

### `asinh(value)`

Renvoie le sinus hyperbolique inverse sous forme d’angle.

Trigonométrie. Résultat de type angle.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur d’entrée sans unité. |

Exemple: `asinh(1)`.

### `acosh(value)`

Renvoie le cosinus hyperbolique inverse sous forme d’angle.

Trigonométrie. Résultat de type angle.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur d’entrée sans unité. |

Exemple: `acosh(2)`.

Valeur ≥ 1.

### `atanh(value)`

Renvoie la tangente hyperbolique inverse sous forme d’angle.

Trigonométrie. Résultat de type angle.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur d’entrée sans unité. |

Exemple: `atanh(0.5)`.

−1 < valeur < 1.

### `sqrt(value)`

Renvoie la racine carrée.

Mathématiques. Résultat de type racine carrée de la dimension de l’entrée.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | numérique | Valeur à évaluer. |

Exemple: `sqrt(4)`.

L’entrée doit être positive ou nulle. Les puissances de la dimension doivent admettre une racine carrée.

### `abs(value)`

Renvoie la valeur absolue.

Mathématiques. Résultat de type identique à celle de l’entrée.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | numérique | Valeur à évaluer. |

Exemple: `abs(-5 mm)`.

### `floor(value)`

Arrondit à l’entier inférieur.

Mathématiques. Résultat de type identique à celle de l’entrée.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | numérique | Valeur à évaluer. |

Exemple: `floor(-1.5)`.

### `ceil(value)`

Arrondit à l’entier supérieur.

Mathématiques. Résultat de type identique à celle de l’entrée.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | numérique | Valeur à évaluer. |

Exemple: `ceil(1.5)`.

### `round(value)`

Arrondit à l’entier le plus proche.

Mathématiques. Résultat de type identique à celle de l’entrée.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | numérique | Valeur à évaluer. |

Exemple: `round(-1.5)`.

Les valeurs à mi-chemin sont arrondies en s’éloignant de zéro.

### `sign(value)`

Renvoie 1 si l’entrée est positive et 0 dans les autres cas.

Mathématiques. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | numérique | Valeur à évaluer. |

Exemple: `sign(-2)`.

La fonction sign de Fusion renvoie uniquement 0 ou 1.

### `exp(value)`

Renvoie e élevé à la puissance indiquée.

Mathématiques. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur à évaluer. |

Exemple: `exp(2)`.

Le résultat doit être fini.

### `ln(value)`

Renvoie le logarithme naturel.

Mathématiques. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur à évaluer. |

Exemple: `ln(E)`.

Valeur > 0.

### `log(value)`

Renvoie le logarithme décimal.

Mathématiques. Résultat de type sans unité.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `value` | sans unité | Valeur à évaluer. |

Exemple: `log(100)`.

Valeur > 0.

### `min(first; second)`

Renvoie la plus petite de deux valeurs.

Mathématiques. Résultat de type identique à celle de l’entrée.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `first` | numérique | Première valeur. |
| `second` | identique à la première valeur | Deuxième valeur, de même dimension. |

Exemple: `min(2 mm; 3 mm)`.

Exactement deux arguments de même dimension.

### `max(first; second)`

Renvoie la plus grande de deux valeurs.

Mathématiques. Résultat de type identique à celle de l’entrée.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `first` | numérique | Première valeur. |
| `second` | identique à la première valeur | Deuxième valeur, de même dimension. |

Exemple: `max(2 mm; 3 mm)`.

Exactement deux arguments de même dimension.

### `pow(base; exponent)`

Élève la base à l’exposant indiqué.

Mathématiques. Résultat de type dimension de la base élevée à l’exposant.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `base` | numérique | Valeur de la base. |
| `exponent` | sans unité | Valeur de l’exposant. |

Exemple: `pow(2; 3)`.

Fusion arrondit les exposants décimaux à huit décimales. Le résultat doit être réel et fini.

### `random()`

Renvoie une valeur aléatoire non déterministe sans unité.

Mathématiques. Résultat de type sans unité.

Exemple: `random()`.

L’aperçu affiche un exemple. Fusion réévalue l’expression d’origine lors de l’application ou du recalcul. Le résultat peut changer.

### `if(condition; whenTrue; whenFalse)`

Renvoie l’une des deux expressions selon une condition logique.

Logique. Résultat de type identique à celle des branches.

| Argument | Type ou dimension | Description |
| --- | --- | --- |
| `condition` | booléen | Test logique utilisant des comparaisons et les opérateurs and, or ou not. |
| `whenTrue` | quelconque | Valeur si le test est vrai. |
| `whenFalse` | identique à whenTrue | Valeur si le test est faux, de mêmes dimension et type. |

Exemple: `if(2 mm < 3 mm; 10 mm; 20 mm)`.

Fusion n’évalue que la branche sélectionnée. Une branche numérique sans unité peut prendre la dimension de l’autre branche.

## Constantes

Les noms sont sensibles à la casse. Les constantes s’utilisent comme des valeurs. Une couleur dédiée les distingue des paramètres et des fonctions dans l’éditeur.

| Nom | Valeur | Unité ou dimension | Exemple |
| --- | --- | --- | --- |
| `PI` | 3.141592653589793 | sans unité | `2 * PI * 5 mm` |
| `E` | 2.718281828459045 | sans unité | `ln(E)` |
| `Gravity` | 980.665 | cm/s^2 | `Gravity / (1 mm / s^2)` |
| `SpeedOfLight` | 29979245800 | cm/s | `SpeedOfLight / (1 mm / s)` |

## Opérateurs

Les opérateurs arithmétiques sont `+`, `-`, `*`, `/`, `%` et `^`. L’exponentiation est associative à droite et prioritaire sur le signe moins unaire. `-2^2` donne `-4` et `2^3^2` donne `512`. Le reste prend le signe du dividende. `-7 % 3` donne `-1`.

Dans les conditions `if`, utilisez `>`, `<`, `>=`, `<=`, `==`, `<>`, `and`, `or` et `not`. Regroupez les expressions logiques avec des parenthèses. Fusion ne prend pas en charge les opérateurs Python `!=` et `**`.

## Unités et dimensions

L’éditeur reconnaît les abréviations suivantes issues de la référence Autodesk.

`rad`, `deg`, `grad`, `rpm`, `acre`, `circular_mil`, `farad`, `coulomb`, `S`, `mho`, `dol`, `A`, `J`, `erg`, `calorie`, `Btu`, `V`, `ccs`, `cis`, `cfm`, `cmh`, `gpm`, `lph`, `N`, `dyne`, `lbforce`, `ounceforce`, `tonforce`, `Hz`, `lx`, `H`, `mm`, `cm`, `m`, `hm`, `micron`, `in`, `ft`, `yd`, `mi`, `nauticalMile`, `mil`, `cd`, `EV`, `lm`, `Wb`, `maxwell`, `T`, `gamma`, `gauss`, `oersted`, `g`, `kg`, `slug`, `lbmass`, `ouncemass`, `tonmass`, `pcs`, `W`, `hp`, `Pa`, `psi`, `psf`, `ksi`, `bar`, `atm`, `inH2O`, `ftH2O`, `mH2O`, `mmHg`, `inHg`, `ohm`, `sr`, `mps`, `fps`, `mph`, `knots`, `mmpm`, `mpm`, `inpm`, `ftpm`, `mole`, `K`, `C`, `F`, `R`, `s`, `min`, `hr`, `poise`, `l`, `gal`, `qt`, `pt`, `cup`, `fl_oz`.

L’aperçu, le calcul et l’application prennent en charge ces 96 abréviations, les dimensions composées et les alias natifs. Les métadonnées indiquent les dimensions, facteurs, décalages et alias canoniques vérifiés dans Fusion. Exemples : `area=10 mm*20 mm`, `mass=5 kg`, `force=2 N`, `temperature=-20 C`, `speed=SpeedOfLight` et `root=pow(8 mm^3;1/3)`. Un exposant décimal est accepté si Fusion reconnaît la dimension obtenue. Fusion détermine les dimensions fractionnaires prises en charge et rejette par exemple `sqrt(4 mm)` employé seul.

Les suffixes natifs comme `1"`, `1'`, `2 µ` et `30 °` sont acceptés. Les guillemets employés comme unités laissent intactes les définitions suivantes du lot. Une valeur comme `'1"'` reste du texte. Fusion normalise les alias longs tels que `2 centimeter` avec `formatUnits`.

`n` est un suffixe sans unité propre à Paramood. Il est retiré avant l’envoi à Fusion. La planification utilise le millimètre, tandis que Fusion utilise le centimètre. La conversion des unités dérivées tient compte de l’exposant de longueur. Les autres dimensions de base utilisent les unités internes de Fusion. Les décalages de température sont conservés.

## Aide à la signature et diagnostics

Saisissez `(` pour ouvrir la signature de la fonction. L’argument actif est mis en évidence. `;` passe à l’argument suivant. Les appels imbriqués, les expressions groupées, le déplacement du curseur et la modification des formules actualisent la signature. Fermer un appel imbriqué rétablit la signature extérieure. Les descriptions, dimensions, restrictions, types de retour et exemples tiennent dans une palette étroite avec défilement si nécessaire.

Les erreurs confirmées sont soulignées par un trait ondulé. Une explication dans la langue de l’interface apparaît au survol. Cela couvre les appels et les références de paramètres complètes inconnus, les unités inconnues, le nombre d’arguments incorrect, les dimensions manifestement incompatibles, les virgules, les opérateurs invalides, les parenthèses fermantes en trop et l’appel d’une constante. Les arguments finaux manquants, parenthèses ouvertes, chaînes ouvertes et préfixes d’identifiants sont traités comme des saisies en cours. Les diagnostics locaux de dimension couvrent les types déterminables dans l’éditeur. L’aperçu et l’application assurent la validation complète. L’aperçu signale aussi une parenthèse ouvrante restée sans paire.

## Évaluation native et expressions aléatoires

Le pont transmet les expressions numériques d’origine à `FusionUnitsManager.isValidExpression` et `evaluateExpression` sur le thread principal de Fusion. La couche symbolique déduit des indications d’unité et substitue les valeurs prévues des paramètres à créer ou à modifier. Les références inchangées et les formules source sont conservées. Un résultat natif valide prévaut sur une approximation numérique locale. L’aperçu fonctionne sans créer de paramètre temporaire dans le modèle.

`random()` fonctionne dans la calculatrice, l’aperçu, l’application, la modification en ligne, les dépendances et les variantes enregistrées. L’aperçu marque les échantillons par `≈` et les explique. L’application écrit la formule d’origine avec `random()`, puis la liste affiche les valeurs obtenues dans Fusion. L’adaptateur contrôle l’expression, le type et le caractère fini du résultat. Le nouvel échantillon peut différer du précédent. Le marquage se propage aux dépendances.

Les instantanés d’aperçu conservent l’identité du document et de la variante, les expressions, les unités et les valeurs déterministes. Une fluctuation aléatoire laisse l’aperçu valide. La modification d’une formule, d’une unité, du document ou d’une valeur déterministe impose un nouvel aperçu. Après recalcul et réouverture, les variantes contenant des valeurs aléatoires sont reconnues par leurs expressions.

Fusion définit la sémantique des branches paresseuses de `if`, des unités numériques implicites, de `floor`/`ceil`/`round` avec dimension et de `sign` avec une entrée dimensionnée. Par exemple, `if(1<2;2;1/0)` est accepté, car Fusion évalue uniquement la branche sélectionnée. Les erreurs de Fusion sont transmises sous forme structurée par le pont. Avant l’écriture, les cycles, l’identité du document, la compatibilité des types et la fraîcheur des données déterministes sont vérifiés.

L’évaluateur hors ligne sert aux tests indépendants de Fusion et à l’algèbre des unités. Les valeurs dépendant de Fusion, dont les échantillons aléatoires et les réglages d’angle, nécessitent un appel natif. Les limites de taille des entrées et des données continuent de protéger le pont de la palette.

## Raccourcis clavier

| Touche | Action |
| --- | --- |
| Ctrl+Space | Ouvrir les suggestions |
| Flèche haut / bas | Sélectionner une suggestion |
| Tab / Enter | Valider la suggestion sélectionnée |
| Escape | Fermer les suggestions ou annuler la modification si la liste est fermée |
| Entrée sans suggestion ouverte | Calculer l’expression ou ouvrir l’aperçu |
| Shift+Enter | Insérer un saut de ligne dans un éditeur multiligne |

## Sources et vérification

- [Référence des paramètres Autodesk](https://help.autodesk.com/cloudhelp/ENU/Fusion-Model/files/GUID-76272551-3275-46C4-AE4D-10D58B408C20.htm)
- [Types d’unités Autodesk](https://help.autodesk.com/cloudhelp/ENU/Fusion-Model/files/DSN-REF-PARAMETERS-UNITS.htm)
- [FusionUnitsManager](https://autodeskfusion360.github.io/FusionAPIReference/Fusion_API_Documentation/files/FusionUnitsManager.htm)
- [API des infobulles CodeMirror](https://codemirror.net/docs/ref/#view.showTooltip)

La référence Autodesk décrit les types de `sign` et `exp` de manière générale. Paramood documente leur comportement numérique observé. `sign(-2)=0`, `sign(0)=0`, l’arrondi des valeurs à mi-chemin en s’éloignant de zéro, les deux arguments de `min` et `max` et le retour d’un angle par les fonctions hyperboliques inverses ont été vérifiés dans Fusion 2706.1.17 sur macOS. Voir [les résultats des vérifications natives](EXPRESSION_ACCEPTANCE.md).
