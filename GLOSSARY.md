# onmyo — glossaire

Les mots du jeu, pour que le code, les issues et le design disent la même chose.
Le code les écrit en anglais (entre parenthèses).

## Créatures

**Espèce** (`species`) :
Une sorte de créature : son nom inventé, son type, ses statistiques et ses attaques.
_À éviter_ : race, monstre, pokémon

**Créature** (`creature`) :
Un individu d'une espèce, avec ses propres PV.
_À éviter_ : monstre, bête

**Shiki** (`shiki`) :
La créature liée au joueur depuis le départ, le jeune d'un gardien ; il le suit sur la carte et combat pour lui. Le rival a aussi le sien.
_À éviter_ : familier, starter, compagnon, pet

**Gardien** (`guardian`) :
La créature adulte d'une confrérie, pilier du sceau, qui confie son jeune au joueur à la cérémonie. Même espèce que ce jeune.
_À éviter_ : boss, maître, légendaire

**Espèce de confrérie** (`house species`) :
L'une des 3 espèces dont un gardien est l'adulte et un shiki le jeune ; jamais sauvage.
_À éviter_ : starter, espèce de départ

**Rang** (`rank`) :
Le niveau de danger d'une espèce sauvage, de 1 à 7 ; en année N, on approche les créatures de rang N ou moins. Une espèce de confrérie n'a pas de rang.
_À éviter_ : niveau, tier, classe

**Yōkai égaré** (`lost yokai`) :
La créature sauvage de rang 5, une nue, qui menace l'école à la fin de l'année 1 ; trop dangereuse pour être capturée cette année-là.
_À éviter_ : boss, monstre final

**Légendaire** (`legendary`) :
La seule grande créature de la lune, hors rang, enchaînée sous l'académie.
_À éviter_ : boss, dieu, kami

**Créature sauvage** (`wild creature`) :
Une créature qui n'appartient à personne, qu'on affronte sur la carte.
_À éviter_ : ennemi, mob

**Type** (`type`) :
L'un des 8 éléments d'une espèce ou d'une attaque (Feu, Eau, Forêt…), affiché en badge coloré.
_À éviter_ : élément, affinité

## Combat

**Attaque** (`attack`) :
Une capacité naturelle d'une espèce, avec un type, une puissance et un geste.
_À éviter_ : capacité, compétence, skill

**Geste** (`gesture`) :
Le mini-défi au clavier qui suit le choix d'une attaque : appui au bon moment, maintenir-relâcher ou séquence.
_À éviter_ : QTE, combo

**Amplifiée** (`amplified`) :
Une attaque dont le geste est réussi ; elle frappe plus fort.
_À éviter_ : critique, boostée

**Parade** (`parry`) :
L'appui bien timé pendant l'attaque adverse, qui réduit les dégâts reçus.
_À éviter_ : blocage, esquive, garde

**Adversaire** (`foe`) :
La créature d'en face en combat : une créature sauvage, ou celle de l'équipe d'un duel qui combat en ce moment.
_À éviter_ : ennemi, cible (pour la créature elle-même)

**Duel** (`duel`) :
Un combat contre une personne, le rival d'abord, qui défie le joueur puis engage son équipe, une créature après l'autre. Rien ne s'y capture. Gagné une fois, il est gardé par la sauvegarde.
_À éviter_ : match, combat de dresseur, « X veut se battre »

**Climax** (`climax`) :
La rencontre scénarisée qui clôt l'histoire d'une année : un vrai combat contre une créature d'un rang trop haut, hors capture et hors règle des rangs. Elle ne descend pas sous 1 PV ; seul un sort conclut, Apprivoiser l'**apaise** (`soothed`), Lier la **refoule** (`repelled`). Une fois par an, la sauvegarde garde la fin. Dans le code, le combat lui-même est une rencontre d'histoire (`story`).
_À éviter_ : boss, combat de boss, capture (pour le climax)

**Efficacité** (`effectiveness`) :
Le multiplicateur d'un type d'attaque contre le type d'une créature : efficace ou peu efficace, sinon sans effet sur les dégâts.
_À éviter_ : très efficace, super efficace, faiblesse, résistance (pour le multiplicateur lui-même)

**Cercle de la nature** (`nature circle`) :
Les 5 types Feu, Eau, Forêt, Vent et Roche, liés en pentagramme : chaque paire a un vainqueur.
_À éviter_ : éléments, cercle élémentaire

**Cercle de l'âme** (`soul circle`) :
Les 3 types Esprit, Lumière et Ténèbres, liés en cycle ; neutres face au cercle de la nature.
_À éviter_ : types spéciaux, types magiques

## Magie

**Sort** (`spell`) :
Une magie que le sorcier écrit au pinceau sur un ofuda puis lance ; il s'apprend en cours. Soit de soutien, soit d'exploration.
_À éviter_ : sortilège (pour le sort lui-même), formule, magie, pouvoir

**Sort de soutien** (`support spell`) :
Un sort lancé en combat à la place d'une attaque : capture, soin, protection.
_À éviter_ : objet, item, sort de combat

**Sort de capture** (`capture spell`) :
L'un des deux sorts de soutien qui capturent : Apprivoiser (lumière) ou Lier (ténèbres).
_À éviter_ : pokéball, sort de piège

**Sort d'exploration** (`exploration spell`) :
Un sort lancé sur la carte, qui ouvre un lieu ou un passage.
_À éviter_ : CS, sort de baguette, sort de terrain

**Incantation** (`incantation`) :
Le mot japonais court dit et affiché au lancement d'un sort, le même dans toutes les langues.
_À éviter_ : formule, mot magique, nom du sort

**Parchemin** (`scroll`) :
Un objet qui apprend une attaque à une créature ; ce n'est pas un sort.
_À éviter_ : CT, TM, manuel
