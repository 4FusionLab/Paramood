# Guide utilisateur de Paramood

[English](USER_GUIDE.md) · [Русский](USER_GUIDE.ru.md) · [Deutsch](USER_GUIDE.de.md) · **Français** · [简体中文](USER_GUIDE.zh.md)

[Présentation et installation](../README.fr.md)

Ce guide décrit la version actuelle du code source. Pour connaître les fonctionnalités disponibles dans la version installée, consultez ses notes de version.

## Utiliser la palette

Ouvrez la palette Paramood dans la conception Fusion active. **Combinée** est la vue par défaut. Parcourez l’arborescence des paramètres et utilisez le champ fixe en bas de la palette pour saisir vos calculs ou vos affectations. Les résultats, l’historique et les aperçus apparaissent au-dessus de la liste. Fermez ce panneau pour retrouver la liste. Les boutons **Calculatrice** et **Liste des paramètres** changent la vue et conservent le texte du champ partagé.

À partir de 640 px, les vues **Calculatrice** et **Liste des paramètres** regroupent la saisie et les résultats dans la colonne de gauche. À droite, l’arborescence commence à la même hauteur et défile indépendamment. Dans la vue **Combinée**, la saisie reste sous l’arborescence.

Ouvrez les **Préférences** à l’aide de la roue dentée, sous le champ d’expression ou dans la barre d’outils de la **Liste des paramètres**. **Fond de la palette** propose cinq préréglages, d’**Opaque** à **Transparence maximale**. La valeur par défaut est **Transparence élevée**. En transparence maximale, le modèle reste visible dans la zone libre tandis que les commandes restent lisibles. **Teinte de la palette** colore les zones translucides. **Réinitialiser** rétablit la teinte neutre du thème.

**Langue** propose l’anglais, le russe, l’allemand, le français et le chinois simplifié. **Thème** propose **Clair** et **Sombre**. Les deux réglages sont définis par défaut sur **Selon le système** et suivent les préférences du système d’exploitation. Si aucune des langues préférées n’est disponible, Paramood utilise l’anglais. Les changements s’appliquent immédiatement aux palettes principale et de nettoyage. Les choix sont enregistrés localement pour les sessions suivantes.

**Vue par défaut** règle la vue au prochain démarrage. Choisissez **Dernière vue utilisée** pour retrouver la dernière vue. **Densité des lignes** et **Barre d’état** s’appliquent immédiatement. **Selon le système** laisse la place à la barre Fusion, **Paramood** affiche la sélection et un bouton de copie et **Aucune** libère la zone réservée. Paramood conserve ces choix et le tri des paramètres nommés sur cet appareil.

Un clic droit sur un paramètre ou un champ modifiable ouvre le menu Paramood. **Maj + clic droit** ouvre le menu système de la vue Web. Les raccourcis d’édition, dont le collage, restent disponibles.

Saisissez `2+3` pour faire un calcul sans écrire dans le modèle. Saisissez `width=30mm; height=width/2` pour afficher l’aperçu d’un lot. Vérifiez les noms, les expressions, les unités et les valeurs calculées, puis sélectionnez **Appliquer les paramètres**. L’expression qui référence `width` conserve cette dépendance dans Fusion.
Pendant la modification d’une définition, l’aperçu précédent reste visible jusqu’à la vérification de l’expression en cours. L’application est désactivée tant que l’aperçu est obsolète. La recherche se déploie et se replie avec une courte animation qui respecte les réglages de réduction des animations.

Un point-virgule final est accepté dans un lot, par exemple `width=30mm; height=width/2;`.

Les traits de soulignement forment des groupes virtuels. `box_wall_thickness` s’affiche sous la forme `box.wall.thickness`. Les deux écritures sont acceptées à la saisie. Les **Paramètres du modèle** sont organisés par composant et par opération de la timeline quand Fusion indique leur propriétaire. Cliquez sur une valeur modifiable, puis appuyez sur **Entrée** pour vérifier et appliquer ou **Échap** pour annuler. Les cotes d’esquisse pilotées sont en lecture seule. Le renommage d’un paramètre actualise ses références et préserve le texte correspondant entre guillemets.

Dans **Paramètres nommés**, survolez un paramètre utilisateur ou un groupe virtuel, ou sélectionnez sa ligne au clavier, pour faire apparaître **+**. Saisissez par exemple `width=4 mm` sous `box` pour créer `box_width`. Les définitions d’un même lot peuvent utiliser leurs noms locaux pour se référencer. Appuyez sur **Entrée** pour vérifier et créer, **Tab** pour accepter une suggestion ou **Échap** pour fermer. L’éditeur protège les paramètres existants contre l’écrasement. Dans **Paramètres du modèle**, vous pouvez modifier les valeurs modifiables dans Fusion.

Dans une conception en modélisation directe, le bandeau **Modélisation directe** propose **Passer à la modélisation paramétrique**. Cette commande change le mode de la conception et rend accessibles les opérations qui nécessitent un historique.

Pour déplacer un paramètre modifiable, faites glisser son nom sur un groupe virtuel existant. L’aperçu du déplacement affiche le nom natif qui en résultera. Déplacer `box_width` dans `tray.inner` le renomme en `tray_inner_width`. Déposez-le sur **Paramètres nommés** pour le ramener à la racine (`width`). Seul le paramètre déplacé est renommé. Un conflit de noms bloque le déplacement. Appuyer sur **Échap** ou relâcher en dehors d’un groupe annule le déplacement. Un clic sur le nom ouvre toujours le champ de renommage manuel.

Cliquez sur le nom d’un groupe pour renommer sa branche. Modifiez le nom du niveau affiché. Ainsi, remplacer `inner` par `inside` dans `box.inner` laisse le groupe sous `box` et lui donne le préfixe natif `box_inside`. Appuyez sur **Entrée** pour enregistrer ou **Échap** pour annuler. Le renommage s’applique au paramètre du groupe, s’il existe, et aux paramètres imbriqués. Les formules des variantes enregistrées et les noms de colonnes sont mis à jour. Un conflit de noms, un membre en lecture seule ou une modification du groupe bloque l’opération.

Faites glisser un groupe par son nom sur un autre groupe pour déplacer toute sa branche, y compris les groupes et paramètres imbriqués. Par exemple, déplacer `box` sur `tray` change `box_inner_depth` en `tray_box_inner_depth`. Déposez le groupe sur **Paramètres nommés** pour le ramener à la racine. Sa propre valeur le suit, si elle existe. L’aperçu affiche le nouveau préfixe. L’opération est refusée si le nom ou le groupe de destination est déjà utilisé, ou si le dépôt a lieu dans la branche d’origine. **Échap** annule le déplacement.

Cliquez avec le bouton droit sur un paramètre et choisissez **Copier la référence du paramètre** pour copier son nom natif complet, par exemple `box_wall_thickness`, dans un champ d’expression Fusion.

IntelliSense propose les cotes du modèle telles que `d1` uniquement lorsque le fragment en cours est exactement `d` ou `D`, de part et d’autre d’une affectation. Saisir `de`, `d1` ou un nombre masque ces suggestions. Les noms de cotes existants restent valides dans les expressions.

Les suggestions d’unités apparaissent dès les premiers caractères d’une unité après une valeur, par exemple `25m` ou `25 m`. Un nombre seul ou suivi d’une espace n’ouvre pas la liste des unités.

Lors de la modification sur place d’une valeur numérique, utilisez `+=5`, `-=5`, `*=2` ou `/=2` pour modifier l’expression existante. Avec un nombre sans unité explicite, l’addition et la soustraction utilisent l’unité du paramètre. La multiplication et la division utilisent un nombre sans dimension. Les dépendances de la formule sont conservées.

Le sélecteur d’unités à côté du nom de la conception change les unités d’affichage de la conception en `mm`, `cm`, `m`, `in` ou `ft`. Les dimensions physiques restent identiques. Dans une modification numérique sur place ou une cellule du tableau des variantes, un nombre sans unité explicite adopte l’unité du paramètre. L’indication de l’unité facilite le partage des exemples.

Utilisez l’icône de copie à côté d’un résultat pour copier sa valeur avec son unité. **Copier l’expression** copie l’expression saisie. Une notification de réussite disparaît après 3,5 secondes. Les erreurs restent affichées jusqu’à leur fermeture.

Si une commande native telle que **Circle** est active, Paramood vérifie les modifications demandées avant de terminer cette commande. Il applique ensuite les modifications dans une transaction séparée et garde l’esquisse ouverte. Cela concerne l’application de paramètres, le renommage, le renommage de groupes, les favoris, la suppression, les opérations sur les variantes et les unités d’affichage du document. La géométrie d’aperçu non confirmée est abandonnée, et la commande native s’arrête. La géométrie déjà créée est conservée. La demande est contrôlée de nouveau après la fermeture de l’aperçu. Toute modification du paramètre, des opérations prévues ou de l’instantané bloque l’écriture et exige une actualisation. Une demande invalide laisse la commande en cours. Vous choisissez quand terminer l’esquisse avec **Finish Sketch**.

La recherche est repliée par défaut. Cliquez sur la loupe à côté de **Paramètres nommés** pour ouvrir **Rechercher des paramètres** et filtrer par nom, nom natif complet (`box_inner_width`), chemin virtuel (`box.inner.width`), expression ou commentaire. La recherche ignore la casse et prend en charge les caractères cyrilliques. Les lignes correspondantes restent dans leur groupe, qui s’ouvre automatiquement. **Fermer la recherche** ou **Échap** ferme le champ et rétablit l’état des groupes et la position de défilement précédents. Dans les résultats, vous pouvez toujours modifier un paramètre, gérer les favoris et déplacer des groupes.

**Paramètres favoris** affiche les favoris de Fusion. La croix de suppression apparaît au survol de la ligne ou lorsqu’elle reçoit le focus clavier. Sa place est réservée dans la ligne. Les restrictions de suppression de Fusion s’appliquent.

## Tableau des variantes 2.0

Ouvrez le tableau commun avec **Créer une variante** ou **Modifier les variantes** dans l’en-tête du menu des variantes. **Configurer** sélectionne un ensemble de paramètres et de fonctions pris en charge commun à toutes les variantes du modèle. Cliquez sur une cellule pour modifier l’expression de la variante. Une case cochée indique une fonction activée. Une case décochée indique une fonction supprimée. Faites glisser les poignées pour réorganiser les lignes ou les colonnes. Les gestes à la souris et la conservation de l’ordre après enregistrement et rechargement ont été vérifiés dans Fusion sous macOS.
Quelle que soit la largeur, les variantes occupent les lignes et les paramètres et fonctions les colonnes. Les noms passent à la ligne entre les mots. Le défilement commence uniquement lorsque les colonnes de valeurs ne tiennent plus dans la largeur disponible tout en restant lisibles.

Le tableau reste un brouillon jusqu’à **Enregistrer**. Si vous annulez ou fermez le tableau, vous pouvez confirmer l’abandon des modifications sans changer le modèle. L’enregistrement valide chaque ligne, applique les modifications de la seule variante active et enregistre le tableau. En mode **Sans variante**, il enregistre uniquement les valeurs. Les paramètres hors de la configuration restent globaux et leur ajout se fait manuellement. Une icône de tableau dans la liste commune signale les paramètres configurés.

La version 2.0 utilise un format de stockage distinct. La lecture et la migration des anciennes variantes 1.x sont indisponibles.
Voir [Variantes 2.0](VARIANTS_V2.fr.md).

## Enregistrer et partager un fichier F3D

Les variantes sont stockées dans les attributs de la conception Fusion. Utilisez l’enregistrement habituel de Fusion ou l’export F3D pour les conserver. L’enregistrement dans le cloud se lance depuis Fusion. Partagez le fichier F3D, puis ouvrez-le dans Fusion avec Paramood actif pour consulter ses variantes.

À la réouverture, Paramood compare les valeurs enregistrées avec celles du modèle. Les comparaisons numériques utilisent une tolérance en unités internes Fusion. Les comparaisons textuelles sont exactes et tiennent compte des espaces et des chaînes vides. Une correspondance complète sélectionne la variante. Si plusieurs variantes correspondent, la première dans l’ordre enregistré est sélectionnée. Si aucune ne correspond, l’en-tête affiche **Sans variante**. Une sélection explicite du mode **Sans variante** ne force pas ce mode lors d’une réouverture ultérieure.

L’application d’une expression valide peut tout de même provoquer l’échec d’une fonction dans la timeline Fusion. La variante appliquée reste active en cas d’avertissement ou d’erreur dans la timeline. Vérifiez la géométrie et choisissez une configuration qui fonctionne avant d’enregistrer un modèle destiné à d’autres personnes. Les erreurs d’expression, les demandes obsolètes et les écritures incomplètes sont signalées séparément.

## Paramètres de texte

Une valeur entre guillemets crée automatiquement un paramètre de texte.

```text
caption='Body'
```

`caption="Body"` est également accepté. La liste affiche le texte calculé. Ouvrez l’éditeur pour voir l’expression source. La modification d’une formule conserve les références.

```text
label=caption+' / Compact'
```

Pour un paramètre de longueur existant `width`, voici un exemple d’expression de texte conditionnelle.

```text
label=if(width<20 mm; 'Short'; 'Long')
```

Les expressions de texte prises en charge comprennent les valeurs littérales, les références à des paramètres de texte, la concaténation avec `+` et `if` avec une seule comparaison de valeurs compatibles. Les opérandes numériques et textuels doivent rester séparés. Le type d’un paramètre existant est fixe.

| Saisie | Contenu |
| --- | --- |
| `caption=''` | Texte vide |
| `caption='a=b;c'` | Signe égal et point-virgule dans le texte |
| `caption='Bird\'s feeder'` | Apostrophe dans le texte |
| `caption='Line 1\nLine 2'` | Saut de ligne |
| `caption='C:\\Example'` | Barre oblique inverse dans le texte |

Les deux styles de guillemets sont normalisés selon la syntaxe Fusion à guillemets simples. Les séquences d’échappement prises en charge sont `\'`, `\\`, `\n`, `\r` et `\t`. Une valeur entre guillemets simples peut contenir un guillemet double sans échappement. Les séquences d’échappement inconnues et les valeurs adjacentes telles que `'a''b'` sont rejetées. Utilisez `'a'+'b'` pour concaténer.

Un résultat de type texte est limité à 65 536 caractères. Le total de texte prévu pour un lot est limité à 262 144 caractères. Si une mise à jour dépend d’une expression non prise en charge, elle est rejetée. Les formules de texte sans rapport avec la demande ne bloquent pas à elles seules les modifications numériques. Les vérifications des dépendances portent toujours sur le graphe complet du modèle.

## Nettoyer les paramètres inutilisés

Cliquez sur le balai à côté de la recherche dans l’arborescence. La palette distincte **Paramood-Cleanup** analyse le modèle actif et affiche les noms, expressions et valeurs des paramètres candidats à la suppression. Vous pouvez ouvrir et actualiser l’aperçu sans modifier le modèle.

Les candidats sont sélectionnés initialement. Décochez tout paramètre à conserver. Les entrées nécessaires à sa formule sont conservées également, avec le motif affiché en regard. Les favoris, les paramètres nécessaires aux opérations du modèle, ainsi que les cibles et formules des variantes enregistrées sont protégés. La recherche filtre les lignes affichées et conserve la sélection. **Tout désélectionner** efface l’ensemble de la sélection.

Cliquez sur **Supprimer la sélection…**, vérifiez le nombre d’éléments et confirmez avec **Supprimer les paramètres**. Paramood vérifie de nouveau le document, l’identité des paramètres, le graphe du modèle, les variantes enregistrées et l’aperçu. Il demande ensuite à Fusion l’autorisation de supprimer chaque paramètre. Un refus annule toute la transaction. Utilisez la commande **Undo** de Fusion pour revenir sur un nettoyage réussi. Actualisez l’aperçu après un conflit ou une modification externe du modèle. Une chaîne de suppressions peut encore être refusée si Fusion ne révèle un blocage natif supplémentaire qu’après le retrait des paramètres dépendants. Dans ce cas, la transaction est annulée.

## Limites

- La modification est limitée aux paramètres de la conception active. Les composants liés en externe sont exclus.
- Fusion peut bloquer la modification ou la suppression. Les cotes pilotées restent en lecture seule.
- Une demande valide de modification du modèle termine la commande native active avant d’écrire dans une transaction Paramood distincte. Terminez ou annulez vous-même la commande native au préalable si son aperçu doit être traité. Vous pouvez continuer à travailler dans une esquisse sans commande active. Si l’annulation de l’aperçu change l’instantané des variantes ou des unités du document, actualisez puis réessayez.
- Les sélections ordinaires accessibles via Fusion sont enregistrées avant la transaction Paramood et restaurées après celle-ci. La restauration s’interrompt si le document actif ou la commande change. Elle laisse les objets invalides et les nouvelles sélections sans rapport intacts. La sélection issue d’un aperçu natif terminé est exclue. La création de paramètres est réévaluée après l’annulation de l’aperçu et se poursuit uniquement si les opérations prévues correspondent toujours à l’aperçu d’origine. Les transactions avec la commande Circle, les variantes enregistrées, le texte, la suppression, les unités du document et la restauration de la sélection ont été vérifiés sous macOS dans un modèle temporaire. La validation des autres commandes natives reste partielle. Voir [la validation indépendante répétée](validation/strict-reacceptance-2026-11-12.md).
- Le nettoyage supprime uniquement des paramètres utilisateur après un aperçu et une confirmation explicites. Un graphe natif de dépendances incertain, des variantes enregistrées qui ne peuvent pas être résolues ou un aperçu obsolète bloquent la suppression.
- Les vérifications automatisées et les essais Fusion dans un modèle temporaire couvrent un périmètre distinct de la validation complète de la palette installée. La validation native sous Windows reste à effectuer. Consultez les notes de validation de la version utilisée pour connaître son périmètre de test.

## Explorer le modèle d’exemple

Consultez [l’exemple Cedar & Sage](DEMO_V2.fr.md) pour passer d’une variante à une autre et découvrir les noms de paramètres et de groupes ainsi que les formules de texte dans un modèle de mangeoire.

### Rechercher les références

Survolez une ligne de paramètre pour faire apparaître sa loupe, puis cliquez dessus pour ouvrir **Rechercher les références**. La fenêtre affiche les esquisses propriétaires et les fonctions de la timeline, les expressions qui utilisent le paramètre et les paramètres utilisateur qui en dépendent. Les références **Directes** citent le paramètre dans leur expression. Les références **Indirectes** affichent le chemin des paramètres intermédiaires. Les usages multiples au sein d’une même fonction sont regroupés.

Cliquez sur un paramètre dépendant pour lancer la recherche de ses références. Utilisez le fil d’Ariane pour revenir à une recherche précédente. Cliquez sur une fonction ou une esquisse pour la sélectionner dans Fusion. Terminez la commande active ou la modification d’esquisse avant de sélectionner un résultat. La sélection vérifie de nouveau le document actif, l’identité du paramètre et la présence de l’élément dans les références actuelles. Le repère de la timeline et les expressions restent intacts.

Un soulignement en pointillés signale un paramètre utilisateur dont on a vérifié qu’il n’a aucun dépendant et qu’il n’est utilisé dans aucune colonne ou formule de variante enregistrée. Les paramètres du modèle appartiennent déjà à des objets du modèle. Des données de dépendance inconnues ou incohérentes empêchent le marquage comme inutilisé. Si le propriétaire d’un élément de la timeline est introuvable, le résultat affiche un avertissement et laisse la question des usages ouverte. Les références externes ou privées que l’API de paramètres de Fusion ne rend pas accessibles ne peuvent pas être listées.
