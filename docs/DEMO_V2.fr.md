# Cedar & Sage — Démonstration de Paramood 2.0

[English](DEMO_V2.md) · [Русский](DEMO_V2.ru.md) · [Deutsch](DEMO_V2.de.md) · **Français** · [简体中文](DEMO_V2.zh.md)

[Utilisation du tableau des variantes](VARIANTS_V2.fr.md)

Le [fichier de démonstration 2.0 exporté](../examples/cedar-sage-v2/Cedar-Sage-Paramood-2-review.f3d) a été rouvert avec la palette chargée depuis les sources dans Fusion 2706.1.17 sous macOS. Les trois variantes ont été appliquées et les 11 colonnes ont été résolues. Le [fichier Cedar & Sage](../examples/cedar-sage/Cedar-Sage-Paramood.f3d) d’origine est un exemple de la version 1.x. Ses variantes enregistrées n’apparaissent pas dans la version 2.0. Utilisez le fichier de démonstration 2.0 pour suivre ce guide.

## Explorer le tableau des variantes

Ouvrez le fichier de démonstration 2.0 vérifié dans Fusion avec Paramood actif. Ouvrez le sélecteur de variante et choisissez **Modifier les variantes** dans son en-tête. Le tableau utilise un ensemble configuré commun au modèle. Chaque variante occupe une ligne, chaque paramètre ou fonction de la timeline sélectionné occupe une colonne. Une case cochée indique une fonction **Activée**. Une case décochée indique une fonction **Supprimée**.

Le modèle d’exemple comporte les expressions et états enregistrés suivants. Le propriétaire a confirmé une largeur de 120 mm pour la variante Compact.

| Variante | Largeur du plateau | Profondeur du plateau | Hauteur du poteau | Pente du toit | Fonctions du perchoir |
| --- | --- | --- | --- | --- | --- |
| Classic | 180 mm | 130 mm | 120 mm | 25 deg | Activées |
| Compact | 120 mm | 100 mm | 100 mm | 30 deg | Supprimées |
| Garden | 220 mm | 160 mm | 150 mm | 20 deg | Activées |

Chaque ligne définit également `caption_variant` avec le nom de sa variante. Les six fonctions configurées du perchoir représentent les deux supports, la barre d’atterrissage et leurs arêtes adoucies. Les autres paramètres du modèle sont globaux. Le paramètre `post=4` est hors de la configuration. Son rôle dans la démonstration reste à décider.

Sélectionnez une autre variante dans l’en-tête pour l’appliquer. Examinez la géométrie, le texte du modèle et la timeline. Pour faire un essai sur votre copie, ouvrez **Modifier les variantes**, cliquez sur une cellule et modifiez son expression. Le tableau reste un brouillon jusqu’à **Enregistrer**. **Annuler** abandonne les modifications après confirmation. L’enregistrement valide toutes les lignes et applique les modifications de la ligne active. Les autres lignes sont enregistrées sans devenir actives. Le mode **Sans variante** conserve l’état actuel du modèle sans appliquer de ligne. Modifier un paramètre hors de la configuration le laisse en dehors du tableau.

L’éditeur de cellule prend en charge IntelliSense, `this`, les modifications relatives et les expressions de création et de liaison prises en charge. Les nouveaux paramètres CAO sont créés uniquement à l’enregistrement. Une icône de tableau signale les paramètres configurés dans la liste principale.

<a name="variant-labels"></a>

## Inscriptions des variantes sur la mangeoire

Dans le navigateur Fusion, ouvrez le dossier **Esquisses** de la conception racine et cliquez sur l’icône de visibilité de **Sketch32**. Le texte de l’esquisse utilise `caption_variant`. Lorsque vous changez de variante, l’inscription près de la paroi arrière intérieure s’actualise. Les captures Fusion montrent le même angle de vue.

![Inscription d’esquisse Classic près de la paroi arrière de Cedar & Sage](../assets/screenshots/2.5.0/classic-caption.jpg)

![Inscription d’esquisse Compact près de la paroi arrière de Cedar & Sage](../assets/screenshots/2.5.0/compact-caption.jpg)

![Inscription d’esquisse Garden près de la paroi arrière de Cedar & Sage](../assets/screenshots/2.5.0/garden-caption.jpg)

L’inscription **Compact** apparaît sur la mangeoire, à côté des valeurs `caption.variant` enregistrées pour **Classic**, **Compact** et **Garden**. Ouvrez l’image pour afficher le tableau en taille réelle.

[![Fusion affiche l’inscription Compact près de la paroi et les trois valeurs de légende dans le tableau des variantes](../assets/screenshots/2.5.0/palette-variant-table-caption.jpg)](../assets/screenshots/2.5.0/palette-variant-table-caption.jpg)

## Partager une copie

Téléchargez le fichier F3D indiqué et ouvrez-le dans Fusion avec Paramood 2.0. Enregistrez une copie personnelle pour vos essais. Même une expression valide peut provoquer un avertissement ou une erreur dans la timeline Fusion. Vérifiez le modèle avant de le partager. Paramood enregistre ses propres données de variantes dans la conception, sans passer par l’API de configuration Autodesk. Cette procédure couvre les variantes de Paramood. La compatibilité avec l’ensemble des fonctionnalités de Fusion Configurations est hors du périmètre.

La somme SHA-256 du fichier d’exemple exporté est `853d7084c86c46380adfdaa9f442d410e5b262df4caea0eb4b75cf79bd37e639`. L’interface du complément installé a fait l’objet d’une vérification ciblée sous macOS. La validation native sous Windows reste à effectuer.

![Modèle Classic](../assets/screenshots/v2-review/classic.png)

![Modèle Compact](../assets/screenshots/v2-review/compact.png)

![Modèle Garden](../assets/screenshots/v2-review/garden.png)

Ces images montrent la zone graphique de Fusion après la réouverture du modèle d’exemple.
