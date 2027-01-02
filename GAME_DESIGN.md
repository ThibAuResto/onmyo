# `onmyo` — Document de game design

> Nom de code : **onmyo** (陰陽, *on'myō* — l'équilibre ombre/lumière, l'art des sorciers japonais qui lient des esprits, les shiki).
> Titre **validé** (#16, 2026-12-24) : ***Le Sceau de Tsukikage***, en anglais ***The Seal of Tsukikage***. `onmyo` reste le nom de code, le nom du dépôt et celui des sauvegardes.
> Pourquoi : le sceau est le cœur de l'histoire (§3), l'île lui donne un nom propre, et la formule se traduit mot pour mot. `onmyo` seul est trop proche d'*Onmyoji* (NetEase), un RPG au tour par tour avec des shikigami.
> Statut : décisions de conception validées le 2026-11-16. Prochaine étape : **Jalon 0**.

Ce document est la référence de toutes les sessions de travail. Une décision qui change ici change partout.

---

## 1. Concept

Un RPG 2D en vue de dessus 3/4, **jouable dans le navigateur**, dans l'esthétique des jeux Pokémon sur DS mais en version moderne : éclairage dynamique, animations fluides, confort de jeu.

Le joueur est un élève de l'**Académie Tsukikage**, une école de sorcellerie sur l'île de **Tsukikage-jima** (月影島, « l'île du clair de lune »), inspirée du Japon. C'est une école de magie complète, réputée pour son enseignement des **créatures fantastiques**. Le joueur y capture des créatures, les élève et les fait combattre au tour par tour, pendant ses 7 années de scolarité.

**Ton** : du merveilleux qui s'assombrit au fil des années. Deux fins, **lumière** et **ténèbres**.

**Cadre du projet** : projet personnel solo, développé avec Claude Code. Peut-être publié un jour (itch.io). Solo, pas de multijoueur.

---

## 2. Garde-fous de propriété intellectuelle

L'univers s'inspire de l'ambiance « école de sorcellerie » sans rien reprendre de la licence Harry Potter, ni de Pokémon.

| ✅ Autorisé (tropes génériques, folklore) | ❌ Interdit (propre aux licences) |
|---|---|
| École de magie, internat, baguettes, potions, confréries | Poudlard, Gryffondor & co, Moldu, Quidditch, Choixpeau |
| Créatures du folklore et de la mythologie (kitsune, tengu, kappa, dragons, griffons, phénix…) | Créatures inventées par Rowling (Niffleur, Botruc, Demiguise…) |
| Système de rangs de danger inventé | La classification XXXXX du Ministère |
| Incantations d'inspiration japonaise | Formules HP (Lumos, Expelliarmus…) |
| Mécaniques de collection et de combat au tour par tour | Noms, sprites, sons et designs Pokémon |

---

## 3. Structure du jeu

### 3.1 Sept années = sept chapitres
- Chaque **année scolaire est un chapitre** (l'équivalent des arènes Pokémon).
- Chaque année se termine par un **examen** (l'équivalent d'un badge), suivi d'un **saut dans le temps** jusqu'à l'année suivante. Pas de saisons à gérer.
- Chaque année, le joueur a le droit d'approcher des créatures **plus dangereuses**, et **de nouvelles zones** de l'île s'ouvrent.
- **7e année** : la **créature légendaire**, qu'on dénoue ou à qui l'on se lie, et **fin lumière ou ténèbres**.
- Bestiaire total : **28 espèces** sur les 7 années, tout compris (révisé le 2026-11-20, #19 ; avant : 40 à 50). L'année 1 en montre 6, dont **2 sauvages** à capturer (§5.5).

### 3.2 Rangs de danger
- **7 rangs**, alignés sur les années : en année N, on peut approcher les créatures de rang ≤ N.
- Une **rencontre scénarisée** n'est pas une approche : le yōkai égaré de l'année 1 (rang 5) s'affronte sans être capturé (§6, #176).
- La légendaire est **hors classe**.
- Les rangs figurent dans le bestiaire et dans le règlement de l'école (créatures interdites, zones réservées).

### 3.3 Vie à l'école
- L'académie est le **hub** : amis, rival, professeurs.
- Les **cours sont de courts événements scénarisés** qui **débloquent des mécaniques** : soins aux créatures → apprivoisement, potions → objets, sortilèges → sort d'exploration (dès l'année 2, §8).
- **Pas d'emploi du temps ni de calendrier à gérer.**

### 3.4 Ambition et découpage
- **Vision** : les 7 années.
- **Premier jeu complet** : **l'année 1**, avec sa propre mini-conclusion, publiable seule comme un « épisode 1 ».
- **Architecture** : données (cartes, créatures, dialogues, années) séparées du moteur, pour ajouter des années (et peut-être d'autres régions, à choisir à la création de partie) sans réécrire le code.

### 3.5 Histoire
Décidée le 2026-11-20 (#17). Détail, année 1 et pistes des années suivantes : [`docs/story.md`](docs/story.md). Noms provisoires.

- **Le cœur** : les fondateurs ont bâti l'académie en **liant de force une grande créature de la lune**, la légendaire. L'école cache cette faute. Le sceau craque, et les créatures de l'île se **révoltent**, de plus en plus chaque année.
- **La mécanique rejoue l'histoire** : lier, c'est refaire le geste des fondateurs ; apprivoiser, c'est remplacer le sceau par la confiance (§6).
- **L'antagoniste** : le **prof de capture**, sympathique dès l'année 1, qui veut tout lier pour « sauver » l'île. Révélé en année 5.
- **Le joueur** est un élève ordinaire, sans prophétie. **Son shiki entend la légendaire.**
- **Les 3 gardiens de confrérie** sont les piliers du sceau. Celui du rival s'éteint en année 5.
- **Forme** : kishōtenketsu. Début (années 1–2), développement (3–4), retournement (5), fin (6–7). Chaque année suit la même boucle, apporte une vraie nouveauté et livre un fragment du secret.
- **Une seule légendaire**, Machiyoi, créature originale aux racines lunaires (#542).
- **Les deux fins** sauvent l'île, chacune avec son prix. **Lumière** : on gagne sa confiance et on la libère. **Ténèbres** : on la lie et on devient le gardien du sceau. La scène varie un peu selon la confrérie.
- **L'année 1** est une histoire fermée : pleines lunes scénarisées, un yōkai égaré qu'on apaise ou qu'on refoule, la porte scellée visible toute l'année, et un appel en dernière scène.
- **L'année 2** (validée le 2026-12-24, #289, détail : [`docs/year-2.md`](docs/year-2.md)) : à l'automne, les créatures des élèves quittent l'école la nuit. Une enquête avec le rival, un loup qu'on croit voleur et qui les raccompagne, et trois fondateurs là où l'école n'en cite qu'un.
- **L'année 3** (validée le 2026-12-25, #348, détail : [`docs/year-3.md`](docs/year-3.md)) : en été, une brume coupe l'école du village de Ren et montre l'île d'autrefois. Une palourde géante la souffle. L'académie a été bâtie sur la porte, pour la cacher.
- **L'année 4** (#383, détail : [`docs/year-4.md`](docs/year-4.md)) : en hiver, la terre tremble et Asanagi se réfugie à l'école. En rêve, on joue le shiki. Les fondateurs ont lié la légendaire parce qu'elle leur faisait confiance.
- **L'année 5** (#445, détail : [`docs/year-5.md`](docs/year-5.md)) : au printemps, le gardien de Ren s'éteint. Tenir le sceau use les gardiens, et le conseil le savait. Le prof de capture veut répartir le sceau entre toutes les créatures. L'école se divise.
- **L'année 6** (#492, détail : [`docs/year-6.md`](docs/year-6.md)) : en été, la lune ne se lève plus. Un siège qui avance d'un pas par nuit, le dernier gardien qui se lève, les deux moyens de lier ou de délier la légendaire, et l'école qui ferme.
- **L'année 7** (#542, détail : [`docs/year-7.md`](docs/year-7.md)) : un automne sans lune. La porte est ouverte et la légendaire attend toujours, parce qu'on lui a dit « demain ». Le dernier cours, Sensei Hoshi, le dernier duel, et la réponse qu'on lui doit.

### 3.6 Le rival
Décidé le 2026-11-20 (#18). Détail et arc année par année : [`docs/rival.md`](docs/rival.md). Nom et apparence provisoires.

- **Son rôle** : il incarne **l'autre fin**. Le prof de capture reste l'ennemi commun et l'excès (tout lier) ; le rival veut seulement lier la légendaire ou la libérer. Il ne s'allie jamais au prof.
- **Qui il est** : un enfant de l'île, sérieux, bosseur, un peu raide, humour sec. Il rêve de devenir gardien de sa confrérie. Pas noble, pas méprisant. Genre fixe.
- **Sa confrérie** : celle du **type que le shiki du joueur bat** (jamais le type fort contre lui). Son shiki est le petit de son gardien, mais n'entend pas la légendaire.
- **Son arc** : un duel par an, une amitié qui grandit. En année 5, son gardien s'éteint. Ensuite, il glisse **à l'inverse de la jauge de morale du joueur**, et le choix de l'année 7 le confirme. Sa bascule se voit dans son équipe (liées ou apprivoisées).
- **Année 7** : le joueur et le rival battent le prof ensemble, puis leurs voies se séparent : duel contre le rival, puis la légendaire.
- **Il ne meurt pas.** Fin douce-amère dans les deux cas.
- **Année 1** : rencontre au port, sa répartition montrée en accéléré, l'enquête, puis le duel (#117).

---

## 4. Le joueur

- **Avatar créé par le joueur** : nom, et apparence parmi quelques choix (2 ou 3 morphologies, plus des couleurs). En place depuis #220 : un nom de 10 lettres au plus, 3 allures, 3 tenues, choisis après l'écran-titre (`data/player.ts`).
- Personnage plutôt muet, mais avec des **choix de réponses dans les dialogues clés**, qui pèsent sur la morale.

### 4.1 Répartition et confréries
- À l'arrivée, une **cérémonie de répartition propre à l'univers** **recommande** une confrérie selon les actes du joueur. Décidée le 2026-11-20 (#20), détail : [`docs/ceremony.md`](docs/ceremony.md).
  - La nuit de l'arrivée, au sanctuaire de l'école, le joueur fait **trois petits actes** en chemin, sans savoir qu'ils comptent. Un **omikuji** (pas du hasard) écrit la confrérie que ses actes ont montrée. Puis il **marche vers le gardien de son choix**, devant les 3 gardiens. La cérémonie ne touche pas la morale.
- **Le joueur garde le dernier mot** et peut choisir une autre confrérie.
- **La confrérie détermine le shiki** : sa créature gardienne confie un jeune au joueur.

| Confrérie | Construction | Valeur | Type du shiki |
|---|---|---|---|
| **Ardemont** | *ardent* + *mont* | Courage, volonté | 🔥 Feu |
| **Sagemer** | *sage* + *mer* | Intelligence, écoute | 💧 Eau |
| **Sylvegarde** | *sylve* + *garde* | Loyauté, protection | 🌲 Forêt |

Les noms sont validés « pour l'instant » et pourront évoluer. **Le rival** est d'une autre confrérie.

### 4.2 Le shiki
- **Le shiki est la créature liée** au joueur : le jeune d'un gardien.
- Il **suit le joueur sur la carte**.
- On ne peut **ni le relâcher ni le corrompre**.
- Il évolue avec l'histoire et **réagit aux choix moraux**.

---

## 5. Créatures

### 5.1 Origine
- Inspirées du **folklore du monde entier**, avec une dominante japonaise, plus des **créatures originales**.
- **Aucune créature de la licence HP.**
- Chaque créature a **un seul nom inventé**, identique en FR et en EN, sans traduction.

### 5.2 Types
**8 types.** En jeu, chacun s'affiche comme un **badge « sceau + nom »** (décidé le 2026-11-19, #130) : un carré à la teinte du type avec le kanji en Shippori Mincho, collé à une étiquette blanc washi avec le nom. Liseré d'encre, coins droits. **Cotes exactes** (#23) : §9.1, « Badges de type : rendu exact ». Teintes et règles d'affichage : §9.1, « Interface : les écrans ».

| Kanji | FR | EN | Rôle |
|---|---|---|---|
| 火 | Feu | Fire | Triangle des espèces de confrérie |
| 水 | Eau | Water | Triangle des espèces de confrérie |
| 森 | Forêt | Forest | Triangle des espèces de confrérie |
| 風 | Vent | Wind | |
| 岩 | Roche | Rock | |
| 霊 | Esprit | Spirit | Yōkai, fantômes, kami |
| 光 | Lumière | Light | Lié à la morale |
| 闇 | Ténèbres | Darkness | Lié à la morale. Une créature liée par sortilège peut basculer en Ténèbres. |

**Table des forces et faiblesses** (décidée le 2026-11-20, #21). Détail, table complète et moyens de retenir : [`docs/types.md`](docs/types.md).
- **Deux cercles, neutres entre eux.** La **nature** (Feu, Eau, Forêt, Vent, Roche) se dessine en pentagramme, le sceau de l'onmyōdō : chaque type en bat 2 et perd contre 2. L'**âme** (Esprit, Lumière, Ténèbres) tourne en cycle, d'après le mythe d'Iwato : Ténèbres > Lumière > Esprit > Ténèbres.
- **Nature** : Feu > Forêt > Eau > Feu (le triangle), Roche > Eau, Roche > Forêt, Feu > Roche, Vent > Feu, Vent > Roche, Forêt > Vent, Eau > Vent.
- **Efficace ×1,5, peu efficace ×⅔**, neutre ×1. Pas d'immunité, pas de résistance au même type.
- **Équité** : aucun type de shiki n'a d'avantage sur un autre face aux sauvages de l'année 1 ni face au yōkai égaré.

### 5.3 Rencontres
- **Les créatures sauvages sont visibles sur la carte** (décidé au #15). On les voit, on les approche, et le combat se lance au contact : face à la créature, le joueur appuie sur Confirmer (précisé le 2026-11-20, #114). Pas de rencontres aléatoires dans les herbes.

### 5.4 Équipe
- **4 créatures actives** maximum, shiki compris.
- **L'équipe** (#159) : le shiki, puis les créatures liées dans l'ordre de capture, jusqu'à 4. Les suivantes attendent au jardin clos (#24). Une créature capturée pendant un combat n'y entre pas.
- **Le jardin clos** garde les autres créatures (décidé le 2026-12-23, #24). C'est le jardin muré de l'académie, au sud de la route.
  - **On les y voit** : les créatures hors équipe s'y promènent, 8 à l'écran au plus. Une créature apprivoisée vient vers le joueur et se promène autour de lui, une créature liée se promène à l'écart. Le choix de capture reste visible, sans chiffre.
  - **Changer d'équipe** se fait là, auprès du gardien du jardin : un écran avec l'équipe d'un côté et le jardin de l'autre, on échange deux créatures. Pas à distance : on prépare son équipe avant de partir.
  - **Le shiki ne quitte jamais l'équipe.** Les 3 autres places sont libres et peuvent rester vides.
  - **Pas de limite de place, pas de perte, pas de relâche.** Une créature ne revient pas sur la carte (#174) : relâcher serait une perte sans retour.
  - **Une nouvelle capture** entre dans l'équipe s'il reste une place, sinon elle va au jardin, et un message le dit.
  - **Sauvegarde** : les liens gardent leur ordre, et on ajoute qui est dans l'équipe. Pour une ancienne partie, l'équipe est celle d'aujourd'hui : le shiki et les 3 premières.

### 5.5 Bestiaire
Décidé le 2026-11-20 (#19). Détail et fiches de dessin : [`docs/bestiary.md`](docs/bestiary.md). Stats et attaques de l'année 1 : table du bestiaire (#114).

- **28 espèces** sur les 7 ans, tout compris : 3 espèces de confrérie, le yōkai égaré, la légendaire et 23 sauvages (2 en année 1, puis 3 ou 4 par an).
- **Espèces de confrérie** : le gardien et son jeune sont la même espèce (jeune 32×32, gardien 64×64). Jamais sauvages. **Aobi** (Feu, Ardemont, renard au feu follet bleu), **Kawaro** (Eau, Sagemer, kappa), **Takoro** (Forêt, Sylvegarde, esprit du bambou).
- **Pas d'évolution de forme** : le shiki (glossaire) gagne des attaques, pas un nouveau sprite. Les sauvages n'évoluent pas.
- **Année 1** : **Hayute** (Vent, rang 1, d'après le kamaitachi) et **Iwabe** (Roche, rang 1, d'après la légende du nurikabe). Le **yōkai égaré** est une nue, Ténèbres, rang 5.
- **La légendaire**, Machiyoi, est Lumière, hors classe. Elle n'entre jamais dans l'équipe (#542).
- **Garde-fous** : folklore d'avant 1900, noms inventés, rien de calqué sur Pokémon (ni renard de feu à queue en flamme, ni tortue d'eau, ni dino-plante).

---

## 6. Capture et morale

Le système de morale est **branché sur la mécanique centrale**, la capture :

| Méthode | Alignement | Déroulé | Conséquence |
|---|---|---|---|
| **Apprivoiser** | Lumière | Gagner la confiance de la créature (nourriture, mini-défi, quête) | Plus lent, créature **plus loyale** |
| **Lier par sortilège** | Ténèbres | La soumettre après l'avoir affaiblie | Rapide, créature **susceptible de désobéir**, et qui peut basculer en type Ténèbres |

- **On affaiblit une créature sauvage pour la capturer, on ne la tue jamais** (décidé au #15). À **0 PV, elle s'enfuit** : le combat se termine sans capture. Elle réapparaît ailleurs dans la même zone, avec un indice visible (traces, buisson qui bouge). Elle garde ses PV bas et récupère lentement avec le temps. On ne peut pas la perdre pour de bon. Réglages (#115, provisoires, `data/combat/wild.ts`) : elle fuit avec un dixième de ses PV et en regagne 2 par minute de jeu. Elle se cache sur l'un de ses points du calque Tiled `hideouts` ou à sa place habituelle, jamais là où elle était. Tant qu'elle est blessée, elle tremble de temps en temps et laisse des traces autour d'elle. La sauvegarde retient ses PV et sa cachette. Guérie, elle retrouve sa place habituelle la prochaine fois qu'on entre dans la zone.
- **Une créature capturée laisse sa place vide pour de bon** (décidé le 2026-11-26, #174). Aucune autre ne revient à sa place, même plus tard. On ne peut donc pas capturer la même créature en boucle pour faire bouger la morale. La sauvegarde retient chaque créature capturée par sa zone et son nom sur la carte. Pour les parties sauvegardées avant #174, la sauvegarde déduit ces créatures des liens : une espèce sauvage liée compte comme capturée. L'examen ne demande qu'une capture par espèce ([`docs/story.md`](docs/story.md)), donc une seule place suffit.
- Les captures et quelques **décisions narratives clés** remplissent une **jauge de morale cachée**.
- C'est cette jauge qui détermine **la fin** (lumière ou ténèbres) en 7e année.
- **La capture s'apprend au premier cours** de l'année 1, qui enseigne les deux sorts à la fois. Avant ce cours, on peut seulement combattre. Au Jalon 0, qui n'avait pas de cours, les deux sorts étaient disponibles d'office : les parties sauvegardées avant #60 les gardent. Le cours (#60, `data/lessons.ts`) est donné pour l'instant par Sensei Hoshi, sur la carte extérieure, une fois le shiki reçu ; la sauvegarde retient les sorts connus.

**En combat (réglages dans `data/combat/capture.ts`, #10, #58 puis #183)** : le sorcier lance l'un des deux sorts à la place d'une attaque.
- *Apprivoiser* (« Nagomi ») fait monter une **jauge de confiance visible**. Elle monte plus vite si la créature est encore en forme, donc c'est le choix de ne pas la blesser. La créature est capturée quand la jauge est pleine, en plusieurs tours. Son geste est **maintenir puis relâcher**, le calme du lien : réussi, la confiance gagnée monte de moitié (×1,5) ; raté, le gain reste normal.
- *Lier* (« Fuin ») ne tient que sur une créature tombée à **40 % de ses PV** : la capture se fait en un tour, sinon le tour est perdu. Son geste est un **appui au bon moment**, le sceau qui claque : réussi, le lien tient jusqu'à la **moitié des PV** ; raté, la limite reste à 40 %.
- *Équilibre* (#183) : sur une créature en forme, Apprivoiser demande **3 tours, 2 avec des gestes réussis**. Avant, il en fallait toujours 2, geste ou non, et Lier faisait fuir la créature plus souvent qu'il ne la prenait. Un shiki au type fort peut encore la faire fuir d'un seul coup amplifié : elle revient avec un dixième de ses PV, donc prête à être liée.
- Le geste se joue avant l'effet du sort (#58). Il varie comme celui des attaques (§7) : chaque sort règle sa part d'aléa, et la vitesse suit l'espèce visée.
- Une créature de **rang supérieur à l'année en cours** ne peut pas être capturée (§3.2, #153) : le sort est refusé avec un message du règlement, et on revient au menu sans perdre le tour.
- **Le yōkai égaré ne se capture pas, il s'affronte** (décidé le 2026-11-25, #176, détail : [`docs/story.md`](docs/story.md)). Au climax de l'année 1, c'est une **rencontre scénarisée** : un vrai combat, hors de la capture, donc hors de la règle des rangs. Pas d'Apprivoiser ni de Lier : on l'attaque jusqu'à 25 % de ses PV, il cède, puis le joueur choisit de le laisser libre (**apaisé**) ou de le renvoyer sous le sceau (**refoulé**). Aucun lien : il n'entre pas dans l'équipe. Le choix est une **décision clé** : il pèse plus qu'une capture sur la morale.
- La capture déplace la morale (lumière +, ténèbres −) et marque la créature : loyauté, et risque de bascule en Ténèbres pour une créature liée. La bascule arrive en année 6, une seule fois : à la cloche de la deuxième veillée, la première créature que le joueur a liée prend le type Ténèbres, s'assombrit, reste dans l'équipe et ne désobéit plus (#57).
- **Désobéissance** (#57) : une créature liée refuse parfois d'attaquer, environ une fois sur sept. Le tour est perdu et l'adversaire frappe, avec la parade comme d'habitude. Le shiki et les créatures apprivoisées obéissent toujours. Rien ne l'annonce au premier cours : Sensei Hoshi vante Lier comme « l'outil sûr ». Réglage provisoire (`disobey`, `data/combat/creatures.ts`).

---

## 7. Combat

**Tour par tour moderne.**

- **Les créatures combattent.** Leurs attaques sont leurs capacités naturelles.
- **En attaque**, chaque capacité a un **mini-geste au clavier** une fois choisie : appui au bon moment, courte séquence de touches, ou maintenir puis relâcher. Réussi, il **amplifie** l'attaque.
- **Les gestes varient** : la position de la zone à viser et la vitesse de la barre changent selon la créature et l'attaque, avec une part d'aléa (bilan du Jalon 0, #116). Au Jalon 0, elles sont fixes.
  - Chaque attaque règle sa part d'aléa, et chaque espèce sa vitesse. La parade varie aussi, selon l'attaque et l'espèce d'en face.
  - Une barre plus rapide ne rend pas le geste plus dur : la marge reste la même en millisecondes, seule la sensation change.
- **En défense**, un appui bien timé **réduit les dégâts**.
- **L'équipe combat** (décidé le 2026-11-27, #159), une créature à la fois, dans tous les combats. Changer de créature **coûte le tour** : l'adversaire frappe celle qui entre. Une créature à **0 PV** est K.O. : le joueur choisit la suivante sans perdre de tour, ou elle entre seule s'il n'en reste qu'une. Le combat est perdu quand toute l'équipe est K.O. Chaque combat repart à PV pleins.
- **Contre une créature sauvage, le but est la capture, pas le KO** : à 0 PV, elle fuit (§6).
- **Le sorcier** peut utiliser son tour pour lancer un **sort de soutien** au lieu d'une attaque, comme un objet dans Pokémon :
  - apprivoiser ou lier (la capture) ;
  - soigner ou protéger une créature ;
  - plus tard, des sorts tactiques (révéler une faiblesse, ralentir…).
- **Les combos** (deux créatures qui enchaînent des types compatibles) viendront dans une **V2**.
- Les gestes passent par la **couche d'input abstraite** (§10.2), donc ils fonctionneront aussi à la manette.

---

## 8. Magie du sorcier

Décidée le 2026-11-20 (#22). Détail, règles des incantations et pistes des années suivantes : [`docs/spells.md`](docs/spells.md).

- **L'outil** : le sorcier **écrit le sort au pinceau sur un ofuda**, puis le lance. Pas de baguette (permise au §2, mais pas retenue).

| Équivalent Pokémon | Dans onmyo | Rôle |
|---|---|---|
| **CS** | **Sorts d'exploration** | Sur la carte : ouvrir un lieu (révéler des traces, lumière dans une grotte, dissiper une barrière). Appris en cours. |
| **CT** | **Parchemins** | Pas un sort : apprendre une attaque à une créature |
| Objets de combat | **Sorts de soutien** | En combat, à la place d'une attaque : capture, soin, protection, sorts tactiques (§7) |

- **Coût** : aucun, le prix est le tour perdu. Chaque sort de soutien a un **geste**, qui le renforce s'il est réussi (capture : §6).
- **Incantations** : chaque sort a un **nom descriptif en FR/EN** dans les menus et une **incantation**, prononcée et affichée au lancement, identique dans toutes les langues. C'est un vrai mot japonais court, en romaji ASCII, qui dit l'effet (« *Akari !* »), vérifié contre Pokémon, Harry Potter, Yo-kai Watch et Naruto.
- **Année 1** : seulement **Apprivoiser** (*Nagomi*) et **Lier** (*Fuin*), appris au premier cours. Pas de sort de soin (l'infirmerie soigne) ni d'exploration. Au climax, ces deux sorts ne servent pas : on se bat, puis on choisit.
- **Année 2** (validée, #289) : **Révéler** (*Arawa*) et **Soin** (*Itawari*), appris dans un même cours.
- **Année 3** (validée, #348) : **Lumière** (*Akari*), qui s'allume et s'éteint : allumé pour marcher dans la brume, éteint pour voir ses mirages.
- **Pistes** : Protection en année 4, sorts tactiques ensuite. En année 7, une cérémonie enseigne **le grand sort du sceau**, à deux gestes : **sceller** la légendaire (ténèbres) ou le **dénouer** (lumière).

---

## 9. Direction artistique et audio

### 9.1 Visuel
- **Pixel art HD sur une grille de 32×32** (décidé le 2026-11-17, #74 ; le 16×16 faisait trop old school). Sols, murs et petites créatures font 32×32. Les **gros éléments font 64×64 ou plus** (bâtiments, arbres, grosses créatures) et se posent sur la grille de 32. Les **personnages** ont un cadre de 64×64 (2026-12-24, #233) : ils occupent une case au sol et dépassent d'une demi-case en hauteur. Leur **marche** a huit images par cycle de deux pas, pour deux cases : passage de jambe, balancement des bras et du corps, cheveux, manches et écharpe qui suivent avec un léger retard. À l'arrêt, ils respirent et clignent des yeux, chacun à son rythme (#329). Les créatures gardent leur marche à quatre images. À l'arrêt, elles respirent, clignent des yeux et bougent sur place, chacune à sa façon : flammes, queue, feuilles, gorge ou ventre (#333). Tenir **Maj** fait **courir** (#332) : 7 cases par seconde au lieu de 4, sans endurance, partout sauf pendant les scènes jouées. La course a son propre dessin de huit images (corps penché, bras pliés, un temps en l'air) ; qui suit le joueur court avec lui. Pixels nets : zoom entier, `pixelArt: true`, nearest-neighbor, pas de demi-pixels. Le moteur et les cartes sont passés à la grille de 32 (#75, ADR 0010). Les tuiles du pack, du 16 px agrandi ×2, sont remplacées lot par lot (§9.2).
- **Une base DS lisible et colorée** (contours nets, couleurs franches, dans l'esprit de Pokémon HG/SS et Noir/Blanc), plus une **ambiance atmosphérique par l'éclairage** : jour/nuit, torches, lanternes, brume, effets de magie.
- **L'assombrissement narratif passe par la lumière et la palette**, pas par des graphismes différents.
- **Toute lumière a une source visible.** La nuit assombrit tout. Seul un objet qui éclaire (feu, lanterne, sort…) porte une lumière dynamique, posée sur lui. Une fenêtre éclairée s'allume elle-même, avec un reflet de quelques pixels, sans halo sur le mur.
- Le côté « moderne » recherché : éclairage dynamique, ombres, particules, météo, animations fluides, transitions, effets de caméra.

#### Direction artistique (décidée le 2026-11-19, #131)
Planche de référence : [`docs/art-direction.md`](docs/art-direction.md).

- **Ambiance** : un **merveilleux chaud**, façon Ghibli, en année 1. Le sombre arrive avec les années (§1). Le crépuscule et la nuit ont une lumière d'estampe : bleus profonds, lanternes chaudes.
- **Références** (ce qu'on prend de chacune) :
  - *Le Voyage de Chihiro* : les esprits, les lanternes, un merveilleux qui peut inquiéter.
  - *Ōkami* : les motifs à l'encre, la magie au pinceau.
  - Les estampes de **Kawase Hasui** (shin-hanga) : nuits bleues, neige, lanternes. Elles donnent la palette de nuit.
  - *Sea of Stars* : pixel art moderne, éclairage dynamique, interface propre.
  - *Harry Potter*, **comme trope seulement** (§2) : la vie d'internat, la grande salle chaleureuse, les confréries. On ne prend rien de visuel : ni château, ni blason, ni couleurs de maison.
  - Pokémon HG/SS reste la référence de lisibilité (contours, couleurs franches), sans rien d'autre.
- **Motifs** :
  - **Identité** : la **lune** (Tsukikage) et le **papier** (ofuda, shikigami en papier). On les trouve dans le décor, l'interface et les effets.
  - **Pouvoir** : l'**étoile de Seimei** (pentagramme) et le yin-yang, **réservés à la magie** : cercles de sort, effets de capture.
- **Palette maîtresse** : une base de **32 couleurs**, proposée dans la planche, puis complétée au fil des dessins (`data/palette.ts`, §9.2). Quatre couleurs fortes : **indigo nuit**, **vermillon** (torii, lanternes), **crème washi**, **or de lune**. Autour : verts mousse, gris pierre, bois, eau.
  - **Jour/nuit** : par la lumière seulement, pas de seconde palette.
  - **Les années** : un **filtre de couleur global par année** (shader), sans rien redessiner. Année 1 chaude et vive, année 7 froide et éteinte, et le vermillon tire vers le sang. Le choix technique du filtre (LUT ou autre) fera l'objet d'un ADR quand on le codera.
- **Effets de magie** : **encre et papier**. Traits de pinceau façon *Ōkami*, ofuda qui volent, étoile de Seimei tracée pour les sorts et la capture. Une lueur légère accompagne l'effet, et elle compte comme une source de lumière.
  - L'étoile se dresse derrière la créature : au sol, la créature et la fiche de PV la cachaient. **Apprivoiser** la trace en or ; geste réussi, un cercle la ferme et de la lumière monte. **Lier** lance un ofuda, trois si le geste réussit : s'ils tiennent, l'étoile se referme en vermillon, sinon ils se déchirent (#182, `data/combat/spellEffects.ts`).
  - **Chaque attaque a son effet sur sa cible** (#326, `data/effects.ts`) : mains de boue pour la Supplique boueuse, feuilles d'érable pour le Vent en mesure, tentacules d'ombre pour Un pas derrière… Il part après le geste et touche quand la cible tremble : le rythme du combat ne change pas. Un geste réussi ou une parade ajoute son éclat. Un combat fini par un sort se termine en lumière et en papier (apprivoisé, apaisé) ou aspiré par le sceau (lié, refoulé).
- **L'air vit** (#326, `data/air.ts`) : pétales de cerisier en année 1, feuilles d'érable et de ginkgo en automne, quelques lucioles les nuits de l'année 1, jamais une nuit de l'histoire. Les feux brûlent vraiment.
- **Typographie** : **vectorielle** (ADR 0005 le permet), on quitte la police pixel m5x7.
  - Titres : **Shippori Mincho**, une serif japonaise au pinceau fin.
  - Texte et chiffres : **Zen Maru Gothic**, arrondie et douce, avec des chiffres à largeur fixe.
  - Les deux sont sous licence OFL (Google Fonts) et couvrent le FR et l'EN. On ne charge que le sous-ensemble latin, plus les kanji affichés par l'interface (ceux des types), pour le budget de poids (§10.3). Voir ADR 0009.
- **Interface** : du **papier washi posé sur le monde**. Fond crème, liseré d'encre, ombre courte et douce, coins droits marqués d'un **petit sceau vermillon**. La boîte de dialogue est une **bande d'ofuda**.
  - L'interface **ne s'assombrit pas** avec les années, pour rester lisible. Seul l'**accent** (sceau, liseré) change : vermillon en année 1, rouge sombre en année 7.
  - Aux fins, l'accent passe à l'**or de lune** pour la lumière, à l'**indigo noir** pour les ténèbres.
  - Le détail de chaque écran est ci-dessous.

#### Interface : les écrans (décidés le 2026-11-19, #130)
Le monde reste en pixel art, l'interface est en rendu net. Les tailles sont en **pixels d'interface**, dans le repère 640×360 (ADR 0005).

**Règles communes**
- **Panneau de papier** : fond crème `#f4ead5`, liseré d'encre `#121018` de 1 px, filet intérieur d'encre à 28 % à 3 px du bord, ombre courte vers le bas à droite (2 × 3 px, encre à 40 %). Coins droits. Ni flou ni transparence : le monde reste net autour.
- **Sceau** : petit carré à l'accent de l'année, dans le coin haut droit du panneau, avec un **croissant de lune** crème. Sur les petites fiches de combat, le sceau (11 px) reste uni, sans lune. Sur l'or de lune (fin lumière), la lune passe à l'encre. Jamais d'étoile de Seimei ni de yin-yang, réservés à la magie.
- **Curseur** : un losange à l'accent, liseré d'encre, à gauche du choix. Le choix courant passe sur un fond blanc washi `#fbf8f0`.
- **Texte** : Zen Maru Gothic 500 en 12 px pour les phrases, en 700 pour les choix et les chiffres (largeur fixe). Titres et noms en Shippori Mincho 700, de 11 à 16 px. Encre `#121018` ; texte secondaire en gris pierre `#4a4a52`.
- **Lisibilité** (Xbox Accessibility Guidelines 101) : aucun texte sous **8 px d'interface** (24 px en 1080p, au-dessus du minimum de 18 px pour PC), interligne d'au moins 1,5 pour tout texte de plus d'une ligne.
- **Rien ne déborde** : aucun texte ne sort de sa case ni n'est coupé. Chaque zone de texte a une largeur et un nombre de lignes maximum, vérifiés par un test avec la plus longue chaîne FR et EN qu'elle peut recevoir (noms d'attaque, de créature, messages). Si un texte ne tient pas, on change la mise en page ou le texte, jamais la taille de police.
- **Une idée par ligne** (#616) : dans la case des dialogues et des combats, chaque phrase a sa ligne tant que la case a la place ; une phrase trop longue se coupe de préférence à une virgule ou à un deux-points.
- **Ce qui change avec les années** : l'accent seulement (sceau, colonne de l'ofuda, curseur, zone de geste). Le papier, l'encre et les teintes de type ne bougent pas.

**Dialogue : bande d'ofuda**
- Une bande en bas de l'écran, sur toute la largeur : à 20 px des côtés et 16 px du bas, haute de 84 px.
- À gauche, une colonne de 28 px à l'accent, avec la lune en haut.
- L'**objectif en cours** (#220) : un petit papier en haut à gauche de la carte, trois lignes au plus. Il disparaît pendant les dialogues, les combats et les menus.
- Le **portrait** de l'orateur (#42), carré de 38 px dans un cadre de papier, est posé sur le coin gauche de la bande ; l'onglet du nom se place à sa droite. Un personnage sans portrait garde l'onglet seul. Ceux du pack sont provisoires.
- Le nom de l'orateur est dans un onglet de papier qui déborde au-dessus de la bande, en Shippori Mincho.
- Un petit triangle à l'accent « respire » en bas à droite quand la ligne est entière.

**Combat**
- **Fiches** : la créature sauvage en haut à gauche, le shiki à droite au-dessus de la bande. Nom en Shippori Mincho, badge de type, barre de PV verte `#4f8a4b` avec une traînée vermillon quand elle descend. Les chiffres (« PV 24/40 ») ne s'affichent que pour le shiki. Un **repère doré** sur la barre de la créature sauvage dit où Lier peut tenir, geste réussi (la moitié, sauf pour une créature déjà rencontrée) ; rien tant que le sort n'est pas appris, ni sur une créature de rang interdit (#588). Pas d'étiquette « Sauvage » : tous les combats sont contre une créature sauvage, elle n'apprendrait rien (#134).
- **Créatures** : placées autour des fiches pour que rien ne les cache. La sauvage se tient juste au-dessus de la fiche du shiki. Le shiki, vu de dos, se tient sous la fiche de la sauvage, et la bande peut cacher le bas de son sprite : 10 % quand il y a la place, 25 % au plus sur l'interface la plus étroite (480 px).
- **Confiance** : sous les PV de la créature sauvage, dès que l'apprivoisement a commencé. Le mot « Confiance », trois cases remplies en or de lune `#e0b04a`, puis « 1/3 ». La première case se remplit dès le premier sort, la dernière seulement à la capture.
- **Bande du bas** (décidée le 2026-11-19, #134), une bande d'ofuda comme celle du dialogue, haute de 84 px, à 12 px du bas (124 px dans le menu avant #602). En haut, une ligne de message ; dessous, sur toute la largeur, les attaques, puis les familles de sorts (#604). La maquette mettait le message à gauche et le menu à droite, sur 108 px : à 480 px de large, il ne restait que 46 px au message. Pour choisir une créature de l'équipe ou répondre à une question, elle monte à 108 px, en 120 ms, sans bouger les fiches ni les créatures. Le message (3 lignes au plus) et la consigne du geste (2 lignes, puis la barre) prennent toute la largeur.
  - Les **attaques** côte à côte : **deux au plus par créature** (#602 ; la grille en prévoyait quatre, qu'aucune créature n'a jamais eues). Une attaque seule prend toute la largeur : jamais de case vide. Chaque case montre le nom, le badge et le geste (« Appuyer », « Maintenir »). La grille de 2 × 2 ne sert plus qu'à « Changer », pour montrer l'équipe.
  - **Efficacité visible avant de choisir**, selon le type de la créature en face, rien quand c'est neutre :
    - dans la case, une **icône** carrée de 11 px à droite du nom : triangle vers le haut en encre sur or de lune (efficace), vers le bas en gris pierre (peu efficace). Pas de texte dans la case : il ne tiendrait pas à côté d'un nom long ;
    - le texte complet remplace la question sur la ligne du message, pour l'attaque sous le curseur (« Jet d'eau : peu efficace contre Takoro. »). Sur une attaque neutre, la question revient. Sur un **sort**, la ligne dit ce qu'il fait, ou pourquoi il ne peut pas être lancé (#588).
  - Après un coup, le message dit « L'attaque porte bien ! » ou « L'attaque porte mal. » (EN « A telling blow! », « A glancing blow. »), des formules à nous (§2).
  - **Les familles** (#604), à droite des attaques, derrière un trait pointillé : Capture (Apprivoiser, Lier), Soutien (Soin, Protection, Ralentir), Équipe (Ordre, Changer), chacune son dessin sur son nom ; pour l'équipe, la miniature de la créature qui peut entrer (#606). Choisie, une famille met ce qu'elle contient à la place des attaques ; elle reste marquée, son nom sur la couleur de l'année et une flèche vers ses sorts. Retour, la croix pour qui pointe, ou la même famille encore, revient aux attaques. Une famille qui ne contient qu'une chose est cette chose : rien à ouvrir. Un sort est une case comme celles de l'équipe : son dessin, son nom, son geste ; il se grise quand il ne sert à rien maintenant, et la ligne du haut dit pourquoi. Les curseurs restent sur le dernier choix : relancer le même sort demande deux appuis. Sans sort ni équipe, pas de famille. Chaque case est assez grande pour qu'un doigt la trouve (#539). À la plus grande taille de texte, tout va l'un sous l'autre : les attaques ou les sorts à gauche, les familles à droite.
  - **L'équipe** (« Changer ») se choisit 2 × 2 : chaque créature a sa miniature à gauche de son nom (#606), entière pour les petites, un gros plan sur la tête pour les grandes, grisée si elle ne peut pas sortir. À la plus grande taille de texte, le type n'est que son kanji.
- **Geste et parade** : la bande montre la consigne et une barre de timing. Rail crème, zone à l'accent bordée d'encre, curseur d'encre.
  - **Geste réussi** : la zone éclate en or de lune un court instant, en plus du texte « Amplifié ! » (attaque), « Renforcé ! » (sort de capture, #58) ou « Paré ! ». Un geste raté ne clignote pas.

**Aide aux touches** (#50)
- Sur la carte, une **bulle de papier** au-dessus de la tête de qui l'on regarde, sans jamais cacher son visage : coins à peine adoucis (2 à 3 px, #328 : le reste de l'interface est carré), liseré sable, pointe vers la cible, apparition en fondu (#245). La touche dans une pastille aux mêmes coins, puis ce qu'elle fait (`(Espace) Parler`). Au lancement, les touches pour marcher et ouvrir le menu, jusqu'au premier pas. De même la touche de Révéler (`(R) Arawa : révéler les traces`), aux moments de l'histoire qui en ont besoin (#296).
- **Le nom du lieu** (#338) s'affiche quand on y entre, sur un petit papier sous l'objectif, puis s'efface seul au bout de 3 s environ. Une partie de carte peut avoir son nom (le jardin clos). Rien pendant les scènes jouées.
- **Le sort de la carte** (#335), une fois appris, reste affiché en haut à droite : `(R) Révéler`. Pendant que l'encre sèche (7 s environ), la touche pâlit et un trait d'encre se remplit ; un appui trop tôt secoue la bulle. S'il n'y a aucune trace cachée autour, l'encre montre les premiers pas vers ce que demande l'objectif, ou vers la sortie qui y mène (#592) ; sans rien à montrer, la bulle dit « Rien ici ». Demandé en marchant, le sort part à la fin du pas.
- En combat, une explication d'une ou deux phrases avant le premier menu, la première créature sauvage qu'on peut garder (à 0 PV, elle s'enfuit, #588), le premier geste de chaque sorte et la première parade, une fois par appareil. La consigne d'un geste nomme toujours la touche.
- On nomme la première touche de chaque action (Espace pour confirmer ; Entrée et Z marchent aussi), toujours une touche au même endroit et au même nom en QWERTY et en AZERTY.

**Badges de type : rendu exact** (décidé le 2026-12-24, #23 ; c'est le rendu déjà en jeu)

| En pixels d'interface | Fiche de combat | Case d'attaque |
|---|---|---|
| Hauteur, liseré compris | 15 | 12 |
| Carré du kanji, liseré compris | 15 × 15 | 12 × 12 |
| Kanji, Shippori Mincho 700 | 9,5 | 8 |
| Nom, Zen Maru Gothic 700, à l'encre | 8 | 8 |
| Blanc de chaque côté du nom | 5 | 4 |

- **Couleurs** : carré à la teinte du type, étiquette blanc washi `#fbf8f0`, liseré d'encre de 1 px autour du badge.

| Type | Teinte | Kanji | Contraste |
|---|---|---|---|
| 火 Feu | `#c23b22` | blanc washi | 5,0 |
| 水 Eau | `#2d6f8e` | blanc washi | 5,2 |
| 森 Forêt | `#2f5a3a` | blanc washi | 7,5 |
| 風 Vent | `#5fa8c8` | encre | 7,1 |
| 岩 Roche | `#6b4226` | blanc washi | 8,1 |
| 霊 Esprit | `#3d4a8a` | blanc washi | 7,8 |
| 光 Lumière | `#e0b04a` | encre | 9,4 |
| 闇 Ténèbres | `#1b1f3b` | blanc washi | 15,2 |

- Un test garde le contraste du kanji à 4,5 au moins. Une nouvelle teinte doit le passer.
- **Jamais la couleur seule** : le kanji et le nom sont toujours là, pour les joueurs daltoniens. Pas de version sans nom.
- **Deux tailles, pas plus.** Un nouvel écran prend celle de la fiche s'il montre une créature, celle de la case s'il montre une attaque.
- La largeur suit le nom, dans la langue affichée. Les teintes ne changent pas avec les années.
- Le Feu partage sa teinte avec l'accent de l'année 1 : le badge garde toujours son liseré d'encre et son nom, la confusion n'est pas possible.

**Menu en jeu** (#584, remplace le menu de sauvegarde)
- Tab ou Échap tire le **carnet** de la partie par la droite, du haut en bas de l'écran : sa tranche aux couleurs de la maison, puis une page. L'île reste visible à gauche. Un second appui, la croix ou un clic sur l'île le referme.
- En haut, le personnage, son nom, l'année et la maison. Dessous, l'objectif en cours, puis pourquoi. En bas, Reprendre, Équipe, Histoire, Touches, Réglages et Écran d'accueil, chacun avec un onglet de sa couleur.
- **Le carnet ouvert en grand** (#586) a trois pages : Équipe, Histoire et Touches. Leurs onglets dépassent à droite, gauche et droite tournent les pages, haut et bas choisissent dessus.
- **Équipe** : à gauche, tout le monde devant l'école, puis la créature choisie et ses attaques ; à droite, chaque créature avec son type et sa façon d'être venue (ton shiki, apprivoisée, liée). Ni PV ni niveau. On ne change rien ici : c'est au jardin clos.
- **Histoire** : à gauche, l'objectif en cours et pourquoi, puis les sept années, celles à venir en « ... » ; à droite, l'année choisie racontée jusqu'où la partie en est, jamais plus loin (`data/recap.ts`).
- **Touches** : à gauche ce que fait chaque touche sur l'île, avec son vrai nom (ou le bouton à l'écran, au doigt) ; à droite les gestes du combat, apprivoiser, lier, et qu'une créature sauvage mise à terre s'enfuit. Un sort n'y est qu'une fois appris.
- **Une partie qui n'est pas sauvegardée** se lit à la place de l'objectif, en rouge sombre `#8c1c13`, et deux choix s'ajoutent : « Exporter la partie », et « Jouer ici » si un autre onglet l'a prise (valider deux fois).
- **Écran d'accueil** (#341) sauvegarde d'abord, puis revient à l'écran titre. Si la partie n'est pas sauvegardée, le menu demande avant de la quitter.
- Les parties elles-mêmes se rangent dans « Mes sauvegardes », sur l'écran d'accueil.
- En mise en page compacte, le portrait disparaît, et le carnet ouvert devient une simple feuille, ses onglets en haut : la liste de l'équipe puis les attaques de la créature choisie, une seule année à la fois, l'île puis le combat.

**Écran d'accueil** (#582)
- L'image suit l'histoire : le bateau qui arrive tant qu'il n'y a aucune partie, puis la cour de l'école, la nuit ; sans lune quand l'histoire l'a prise, et une image pour chaque fin. Le personnage et son équipe y attendent, et respirent.
- Le titre en haut à gauche, les choix dessous en Shippori Mincho, sans cadre, un losange à l'accent devant celui du curseur. En bas à gauche, la partie que « Continuer » reprend : nom, année, maison, lieu. Si la dernière partie jouée est illisible, c'est dit là.

**Mes sauvegardes** (#582)
- Un **carnet relié** par emplacement, posé sur une table, dessiné en code : couverture aux couleurs et au motif de la maison, portrait du personnage dans un cadre doré, étiquette avec le nom, l'année et la maison. Un emplacement vide est un carnet neuf, fermé par un cordon ; un carnet illisible est gris.
- Le carnet choisi se soulève, les autres s'assombrissent. Gauche et droite changent de carnet, valider l'ouvre ; bas mène à la barre du dessous : Continuer, Exporter, Supprimer, Importer, Retour. À la souris et au doigt, un clic choisit, un second ouvre.
- **Supprimer** agit tout de suite ; pendant **10 secondes**, la barre commence par « Annuler (10) », et Échap annule aussi. Passé ce délai, ou l'écran quitté, c'est définitif. Importer par-dessus une partie demande de valider encore.
- En mise en page compacte, l'étiquette ne porte que le nom ; la ligne de message dit le reste.

**Les deux cercles** (#149)
- Le tableau noir de la salle de classe montre la table des types : le **pentagramme** de la nature et la **ronde** de l'âme ([`docs/types.md`](docs/types.md)). La professeure Kiku l'ouvre à la fin de son cours ; on peut aussi regarder le tableau.
- Les flèches choisissent un type, celui du shiki d'abord. Ce qu'il bat part en flèches à l'accent, ce qui le bat arrive en flèches d'encre, et une phrase le dit en bas. En mise en page compacte, un cercle à la fois.
- Ce cours est libre : l'examen ne le demande pas.

**Réglages** (#40)
- Un panneau centré de 320 px de large, dans le même style, ouvert par « Réglages » dans le menu.
- Une ligne par réglage : le nom à gauche, la valeur entre deux flèches à droite. Haut et bas changent de ligne, gauche et droite changent la valeur, tout de suite.
- **Taille du texte** (#137) : trois tailles, qui agrandissent toute l'interface à un zoom entier. « Grande » garde la même mise en page (133 % en 1080p). « Très grande » double la taille normale (200 % en 1080p) et passe à une **mise en page compacte** pour 320 × 180 px d'interface : les textes gardent leur taille en pixels d'interface, le papier autour se resserre, et ce qui ne tient plus côte à côte se montre une partie à la fois, avec une petite flèche d'accent vers l'autre (attaques ou sorts en combat, équipe ou jardin). Une réplique trop longue se lit en plusieurs pages, avec `confirm`. Rien n'est retiré, et rien ne défile dans deux directions. La ligne ne propose que les tailles qui changent quelque chose dans la fenêtre ; s'il n'y en a qu'une, elle indique « Déjà au maximum ».
- **Musique** (#78) : de 0 à 100 % par pas de 10, valider la coupe ou la remet. 100 % est le volume du mixage.
- **Images par seconde** (#89) : 120, 60, 30, sans limite ou automatique (§10.3).
- Les réglages sont retenus sur l'appareil, à part des sauvegardes (§10.4).

### 9.2 Production des graphismes
- **Tout l'art est dessiné en code par Claude** (décidé le 2026-12-24, remplace le graphiste et les packs de #74 ; [ADR 0011](docs/decisions/0011-art-drawn-in-code.md)). Il n'y a pas de graphiste et on n'achète pas de pack.
  - Chaque dessin part d'une **description** (fiches du bestiaire, histoire, planche) et de la **palette maîtresse** : jamais d'un sprite existant.
  - Un script écrit les PNG, commités ; un test échoue s'ils ne correspondent plus au code.
  - **Personnages et portraits** : `data/people.ts` décrit chacun (carrure, coiffure, tenue, accessoires), `bun run people:gen` les dessine.
  - **Créatures et portraits** : `bun run creatures:gen`. **Sols, arbres, bâtiments et objets** : `bun run scenery:gen` (ADR 0012). **Écran titre et fonds de combat** : `bun run backdrops:gen`. **Effets** : `bun run effects:gen` (ADR 0014). Le fond d'un combat est le lieu où il éclate (#49) : la cour de l'académie, les bois ou le sanctuaire, de jour ou de nuit.
- **Transition faite** (#75) : personnages (#233), créatures (#234), extérieurs (#235), intérieurs (#236), écran titre et combats (#243). Plus aucun fichier de Ninja Adventure dans le jeu.
- **Pipeline IA abandonné** (#74) : le spike (#12, `docs/spikes/12-ai-art.md`) réduisait des images générées, et les tuiles ne tenaient pas. Dessiner en code ne passe par aucune image générée.
- **Règle de licence** : une IA **ne voit jamais les sprites d'un pack**, seulement notre palette et des descriptions de style.
- **Licence du dépôt** : MIT. L'art dessiné en code en fait partie.

#### Packs repérés (historique : aucun n'est retenu)
Repérage fait pour le 16×16 : la plupart sont à remplacer par leur équivalent 32×32 ou par d'autres packs.

| Pack | Auteur | Prix | Points forts | Réserves |
|---|---|---|---|---|
| Ninja Adventure | Pixel-boy & AAA | Gratuit, CC0 | Tiles, 50+ personnages, monstres, UI, sons, musiques | Style chibi, moins « DS » |
| Time Fantasy – Japan | finalbossblues | ~8 $ | Torii, lanternes, bambous, **châteaux**, intérieurs traditionnels | Ni salle de classe ni bibliothèque. Licence confirmée seulement dans des commentaires. |
| Traditional Japanese Buildings + biomes | VectoRaith | 3–12 $ | Famille la plus cohérente | **Usage pour l'IA interdit** |
| Japan School 16×16 | Kohari | 5 $ | Seul pack de salle de classe japonaise en 16×16 trouvé | Aucune licence affichée |
| Tilefantasy | ArMM1998 | 5 $, CC-BY | Look le plus proche des jeux GBA/DS | Pas japonais |

Aucun pack ne propose l'**extérieur de l'académie**. Il sera à assembler et créer.

### 9.3 Audio
- **Style** : japonisant (koto, shakuhachi, taiko) mêlé à des sonorités chiptune.
- **Sources** : banques de sons libres de droits (CC0) et packs à licence commerciale. Ninja Adventure inclut déjà des sons et des musiques CC0.
- **Musique : générée par Gemini** (décision du spike #13, [docs/spikes/13-chiptune-theme.md](docs/spikes/13-chiptune-theme.md)). Elle a battu à l'écoute un thème composé en code. Thème actuel : _Path of the Hidden Shrine_, joué en boucle avec un fondu enchaîné.
  - **Usage commercial permis** par les conditions de Gemini, vérifiées par l'utilisateur. Revers : la musique n'est pas protégeable par droit d'auteur.
  - Chaque morceau est chargé à la demande, avec ses points de boucle en données.
  - **Confirmé au bilan du Jalon 0** (#15) : Gemini reste la source pour l'instant, y compris pour les morceaux du Jalon 1 (#77). Une autre source pourra la remplacer plus tard.
- **Un morceau par zone ou situation** (#77, 2026-12-24), en données dans `data/music/tracks.ts`, avec un fondu de 0,9 s au changement :
  - _Path of the Hidden Shrine_ : écran-titre, académie et port, fête de fin d'année ;
  - intérieurs ; forêt ; nuit dehors, de 20 h à 5 h 30 ; combats ; climax de l'année.
  - Une zone reprend son morceau là où il s'était arrêté. Un combat commence toujours au début du sien.
  - **Provisoire** : les cinq nouveaux morceaux sont **écrits en code** (koto, shakuhachi, taiko, synthé maison), pour que l'année 1 ait ses ambiances sans attendre. Gemini reste la source prévue : chacun se remplace en changeant son fichier et ses points de boucle.
- **Bruitages** (#253, ADR 0013) : fabriqués en code à partir de **matières** (bois, papier, peau de taiko, corde de koto, clochette, herbe, gravier), et non plus en style console rétro. Réglages dans `data/audio/sfx.ts`.
  - Les **pas** changent avec le sol : herbe, terre, pierre, gravier, bois, tatami.
  - **Apprivoiser** monte en cordes claires et clochettes ; **Lier** fait voler le papier, tombe comme un sceau et finit sur une cloche grave. Un sceau qui ne tient pas se déchire.
  - Le combat reste au-dessus des menus, et les pas tout en bas.

---

## 10. Technique

### 10.1 Pile technique
- **Moteur** : Phaser (version à vérifier au moment de l'installation), en **TypeScript**, avec **Vite**.
- **Cartes** : **Tiled**, export JSON.
- **Hébergement** : **Cloudflare Pages**, une URL par environnement (`intg`, `qlt`, prod), déployé par GitHub Actions après une CI verte (ADR 0003), par tag pour `qlt` et la prod (ADR 0018). Plus tard, itch.io pour une publication.

### 10.2 Input
- **Couche d'input abstraite dès le départ.** Le code ne lit que des **actions** (`confirm`, `cancel`, `up`, `down`, `left`, `right`, `menu`, etc.).
- **Échap ouvre le menu** sur la carte (#582), comme Tab, et le referme ; pendant une scène, il passe toujours la scène. Le bouton B tactile, tenu pour courir, ne l'ouvre pas.
- **Clavier** pour le Jalon 0. **Manette** ensuite, sans toucher à la logique.
- **Tactile** (#486, ADR 0017) : quatre boutons fléchés à gauche, un peu au-dessus du bord, entre lesquels le pouce glisse (on avance de case en case : pas de joystick). À droite A (confirmer), B (retour, et **courir** tant qu'on le tient en marchant), Menu, et les deux sorts de la carte une fois appris. Ces boutons ne viennent que sur un écran tactile et partent dès qu'on touche un clavier ; l'aide nomme alors les boutons au lieu des touches. On peut aussi toucher un choix dans un menu, une réponse, ou la bande de texte pour continuer ; jamais un geste de combat, qui reste au bouton A. Un emplacement de sauvegarde ou un fragment se choisit au premier toucher et se confirme au second. Le jeu se joue en paysage. Sur téléphone, le texte est en « grand » par défaut.
- **Souris** (#534) : tous les menus se jouent aussi à la souris. Le curseur du menu suit la souris quand elle bouge, un clic choisit, le clic droit annule, la molette fait défiler le jardin clos. Tant qu'on tient la souris, ou qu'on joue au doigt (#539), la lune au coin des panneaux devient une croix qui ferme, et l'aide dit « clique » ou « touche » au lieu des touches. À la souris, un bouton « Menu » s'ajoute dans le coin de la carte, sauf si l'aide du bas le propose déjà ; la première touche du clavier les remplace. Un clic sur l'aide des touches (Parler, Révéler, Passer…) vaut la touche. Jamais un geste de combat ou de rituel, ni la marche.
- **Moins d'animations** (#539) : si l'appareil demande de réduire les animations, rien ne tremble (sol, coups reçus) et la main des postes ne bouge pas.
- **Postes de la veillée** (#533) : on fait glisser une créature sur un poste, à la souris ou au doigt, ou on touche l'une puis l'autre ; la personne de l'école qu'elle remplace attend à sa place en bas, et la remettre à son poste se fait pareil (#537). Une main montre le geste à l'ouverture. Au clavier : un poste, puis une créature.

### 10.3 Performance (budget mesuré dès le Jalon 0)
- **60 fps garantis** sur un portable avec GPU intégré. C'est le plancher.
- **Objectif 120 fps** sur un PC récent (GPU intégré récent compris), **sans garantie**. Le travail d'optimisation vient après celui du canvas natif (#83).
- Réglage de limite : **120 / 60 / 30 / sans limite**, **120 par défaut** (#85), dans les réglages du jeu depuis #89.
  - La limite est un **plafond**, pas une promesse : sur un écran 60 Hz, le défaut donne 60 ; sur un écran 144 Hz, il donne 120.
  - « Sans limite » suit la fréquence de l'écran (144, 165 Hz…), jamais au-delà.
  - **Pas de bascule automatique par défaut** vers 60 si la machine ne tient pas 120 : le joueur choisit 60 s'il préfère une image régulière. Il peut aussi choisir **Automatique** (#89) : le jeu vise 120 et passe à 60 si l'image reste irrégulière pendant 4 secondes. Le réglage affiche la limite tenue.
- **Logique de jeu indépendante du framerate** (pas de temps fixe ou delta time) : **même résultat de jeu à 30, 60 et 120 fps**, gestes de timing compris (#55).
- **Premier chargement de moins de 10 Mo**. Zones et musiques chargées à la demande.
- Textures regroupées en **atlas**, et **nombre de lumières dynamiques à l'écran limité**.
- **Cible mobile** (hors Jalon 0, §11) :
  - **30 fps minimum** sur un mobile milieu de gamme ;
  - **60 fps** sur un mobile haut de gamme (iPhone 15 Pro) ;
  - **120 fps en bonus** là où le navigateur le permet (Chrome sur Android), sans promesse. Sur iPhone, Safari plafonne les pages à 60 fps par défaut (réglage « Prefer Page Rendering Updates near 60fps ») et à 30 en mode économie d'énergie : le jeu n'y peut rien, la cible iPhone est donc 60.

### 10.4 Langues
- **Français et anglais.** **Tous les textes sont sortis du code** dès le départ (i18n), avec bascule de langue en cours de partie. La langue choisie est retenue sur l'appareil (`localStorage`), à part des sauvegardes (#41).
- Les dialogues sont entièrement traduits, avec quelques mots japonais pour la saveur (sensei, -kun…).

### 10.5 Sauvegarde
- **Sauvegarde auto** à chaque changement de zone, après chaque combat et aux moments de l'histoire. Une fois l'écriture réussie, un **petit rouleau** en bas à droite s'écrit, reçoit son tampon, puis s'efface ; pas plus d'une fois toutes les 2 minutes (#341, #481). La première fois d'une partie, « Partie sauvegardée » s'affiche à côté ; ensuite, il vient seul. Pas de sauvegarde à la main : exporter puis importer un fichier donne déjà un point où revenir.
- **3 emplacements**, stockés dans **IndexedDB**.
- **Écran d'accueil** (#271) : « Continuer » s'il existe une partie, « Nouvelle partie », « Mes sauvegardes », « Réglages » (#582).
  - Continuer reprend la dernière partie jouée ; si son emplacement est vide, la plus récente des autres.
  - Nouvelle partie prend un emplacement vide. Si les trois sont pris, le jeu ouvre les carnets et demande d'en supprimer un (#582). Rien n'est écrit avant « Partir pour l'île ».
  - **Mes sauvegardes** (#582) : les trois parties, pour en reprendre une, l'exporter, la supprimer, en importer une ou en commencer une.
- **Export et import d'un fichier** de sauvegarde (sécurité, changement d'appareil). Sur un emplacement illisible, l'export donne son contenu brut, à garder pour une version plus récente du jeu (#179).
- **Une sauvegarde impossible est refusée** comme un fichier abîmé (#590) : un lieu, une créature ou un moment d'une année pas encore atteinte, ou aucune confrérie après la 1re année. Le jeu ne cherche pas à empêcher la triche : il joue seul, sans serveur.
- **Suppression** d'un emplacement sans confirmation, avec 10 secondes pour annuler (#246). Si c'est celui en cours, une nouvelle partie y démarre, par la cérémonie.
- **Une sauvegarde qui échoue se dit** (#172) : le menu s'ouvre de lui-même, une fois par problème, dès que le joueur est libre.
- **Deux onglets sur la même partie** (#162) : le dernier ouvert la garde. L'autre n'écrit plus rien, le dit, et peut la reprendre depuis le menu.
- Pas de compte ni de cloud.

---

## 11. Jalons

### Jalon 0 — Tranche technique
**But** : éliminer les risques techniques avant d'investir dans l'art et le contenu. **Terminé quand**, sur l'URL de prod (Cloudflare Pages) :

1. **Carte** : un extérieur dessiné dans Tiled, le shiki qui suit le joueur, l'entrée dans un bâtiment (transition de scène).
2. **Dialogue** : un PNJ qui parle, avec bascule **FR/EN** en direct.
3. **Éclairage** : un cycle jour/nuit et 5 à 10 lumières (lanternes), **mesuré à 60 fps** sur un GPU intégré.
4. **Combat** : le shiki contre une créature sauvage, **2 attaques avec geste de timing**, **un timing en défense**, et **les deux méthodes de capture**, qui font bouger la jauge de morale.
5. **Sauvegarde** : auto, recharger la page et retrouver sa partie, export du fichier.
6. **Input** : tout passe par la couche d'actions, au clavier.
7. **Tests de production** : une créature générée par le pipeline IA et intégrée en jeu, un essai de tileset en IA (fait au spike #12 : échec, remplacé par les tiles en code ; pipeline IA ensuite abandonné au #74), et le test musique (code contre Gemini).

**Hors périmètre** : les vrais graphismes (Ninja Adventure en provisoire), l'histoire, les menus complets, la manette et le mobile.

**En sortie** : la décision sur la source de la musique. L'art est déjà tranché (§9.2, #74).

#### Bilan du Jalon 0 (#15, 2026-11-18)
- **Fps** : mesurés sur la machine de dev seulement (RTX 5070) : environ 1 ms par image pour un budget de 8,3 ms à 120 fps, soit une marge d'environ ×10 (ADR 0005, #88). **Le critère 3 (60 fps sur GPU intégré) n'est pas mesuré** : aucune machine disponible. Reporté au Jalon 1 (#119).
- **Premier chargement** : build de prod de **3,2 Mo** (dont 1,5 Mo de musique), sous la limite de 10 Mo.
- **Combat** : la boucle tient (attaques, gestes, défense, deux captures, morale). Les gestes manquent de variété : zone et vitesse toujours identiques (#116). Bug ouvert : un appui sur deux raté (#107). Décisions prises au bilan : créatures visibles sur la carte (§5.3), et une créature à 0 PV fuit au lieu de mourir (§6).
- **Pipeline IA** : la créature générée est réussie et reste en jeu. Le tileset IA a échoué et a été remplacé par les tiles en code. Le pipeline est ensuite abandonné (#74), puis tout l'art est dessiné en code (§9.2, ADR 0011).
- **Musique** : Gemini a battu le thème en code (#13). Gardé pour l'instant (§9.3).
- **Reste avant le Jalon 1** : revue de code des PR d'avant #39 (#120).
- **Jalon 1 découpé en issues** : #110 à #119, en plus des issues déjà ouvertes (design #16 à #24, assets #75…).

### Jalon 1 — Année 1
- Arrivée sur l'île, cérémonie de répartition, choix de la confrérie et du shiki.
- L'académie (extérieur, plus 3 ou 4 intérieurs) et une zone extérieure.
- **2 créatures sauvages de rang 1**, les 3 espèces de confrérie et le yōkai égaré (§5.5).
- Apprivoiser et lier par sortilège, jauge de morale.
- Au moins un cours, qui débloque une mécanique. Le premier enseigne la capture (§6).
- Pas de sort d'exploration : il arrive en année 2 (§8, #22).
- Le duel contre le rival.
- L'examen de fin d'année et la mini-conclusion, puis le saut vers une arrivée provisoire de l'année 2 (décidés le 2026-11-25, #118, [`docs/story.md`](docs/story.md)).

### Jalon 2 — Année 2
Décidé le 2026-12-24. L'histoire : [`docs/year-2.md`](docs/year-2.md). Sept lots, dans l'ordre de l'histoire, chacun jouable : la rentrée, les rizières, le cours, la fête de la lune, l'enquête, le loup, la fin (#291 à #306).
- L'année 2 s'enchaîne après l'année 1, sur la même sauvegarde.
- Promotions vers `qlt` : après la fête de la lune, puis à la fin.
- **Terminé quand** les deux années se jouent d'une traite, avec les trois confréries et les deux voies.

#### Bilan du Jalon 2 (#348, 2026-12-25)
- **Terminé** : un robot a joué les deux années au clavier, avec les trois confréries et les deux voies, sans erreur console (#306). L'année 2 est sur `qlt`, pas encore sur `main`.
- **Histoire** : les 12 étapes de [`docs/year-2.md`](docs/year-2.md) sont en jeu. Depuis, la piste se suit dans l'ordre (#340).
- **Poids** : `dist/` à **9,03 Mo** (#325), pour une limite de 10 en CI. À régler avant d'ajouter des cartes (#349).
- **Fps** : environ 0,3 ms de calcul par image dans les zones de l'année 2. La mesure sur GPU intégré manque toujours (#119).
- **Moteur** : à préparer avant d'écrire l'année 3 en code (#324).

### Jalon 3 — Année 3
Décidé le 2026-12-25 (#348). L'histoire : [`docs/year-3.md`](docs/year-3.md). Sept lots, dans l'ordre : préparer (moteur et poids), la rentrée, la lumière, la côte, le village, la grève, la fin (#324, #45, #349 à #363).
- L'année 3 s'enchaîne après l'année 2, sur la même sauvegarde.
- **Terminé quand** les trois années se jouent d'une traite, avec les trois confréries et les deux voies.

#### Bilan du Jalon 3 (2026-12-25)
- **Terminé** : un robot a joué les trois années au clavier, avec les trois confréries et les deux voies, sans erreur console (#363).
- **Poids** : premier chargement de **4,19 Mo** sur 10 ; les fichiers d'une année se chargent à la demande (#349).
- **Fps** : 0,7 à 1,5 ms de calcul par image dans les zones de l'année 3. La mesure sur GPU intégré manque toujours (#119).
- **À faire à la main** : noms des créatures sur les wikis, écoute de la musique de la côte.

### Jalon 4 — Année 4
Ouvert le 2026-12-25 (#383). L'histoire : [`docs/year-4.md`](docs/year-4.md). Sept lots, dans l'ordre : préparer, la rentrée et le premier rêve, la protection, l'évacuation, la grande salle, la montagne, le lac et la fin.
- L'année 4 s'enchaîne après l'année 3, sur la même sauvegarde.
- **Terminé quand** les quatre années se jouent d'une traite, avec les trois confréries et les deux voies.

#### Bilan du Jalon 4 (2026-12-29)
- **Terminé** : un robot a joué les quatre années au clavier, avec les trois confréries et les deux voies, sans erreur console. Rejoué après les nouveaux examens, les boss à combattre et leur difficulté (#423, #438, #440).
- **Poids** : premier chargement de **4,37 Mo** sur 10.
- **Fps** : 0,8 à 2,3 ms de calcul par image dans quatre zones de l'année 4, mesuré le 2026-12-26 (#398). La mesure sur GPU intégré manque toujours (#119).
- **À faire à la main** : noms des créatures sur les wikis, écoute des musiques et des sons de l'année 4.

### Jalon 5 — Année 5
Ouvert le 2026-12-29 (#445). L'histoire : [`docs/year-5.md`](docs/year-5.md). Dix-sept issues, dans l'ordre : les musiques et le moteur, la rentrée et la vallée, le registre et les fragments, l'aveu et la confrontation, la Parade, le petit de Tsuzumo, l'examen et la porte (#447 à #463).
- L'année 5 s'enchaîne après l'année 4, sur la même sauvegarde.
- **Terminé quand** les cinq années se jouent d'une traite, avec les trois confréries et les deux voies.

#### Bilan du Jalon 5 (2026-12-29)
- **Terminé** : un robot a joué les cinq années au clavier, avec les trois confréries et les deux voies, sans erreur console (#463). Des parties enregistrées pendant l'année 2 et à la fin des années 2, 3 et 4 vont jusqu'au bout.
- **Poids** : premier chargement de **4,55 Mo** sur 10.
- **Fps** : 0,3 à 1,4 ms de calcul par image dans l'année 5, Parade comprise (150 créatures à l'écran). La mesure sur GPU intégré manque toujours (#119).
- **À faire à la main** : combattre Miagero au clavier, écouter les musiques en jouant, revérifier les noms d'attaques sur les wikis.

### Jalon 6 — Année 6
Ouvert le 2026-12-31 (#492). L'histoire : [`docs/year-6.md`](docs/year-6.md). Dix-huit issues, dans l'ordre : les musiques, une nuit de veillée à l'essai, la rentrée et le fond de la mer, les veillées, le dernier gardien, l'examen et la réponse (#494 à #511).
- L'année 6 s'enchaîne après l'année 5, sur la même sauvegarde.
- **Terminé quand** les six années se jouent d'une traite, avec les trois confréries et les deux voies.

#### Bilan du Jalon 6 (2026-12-31)
- **Terminé** : un robot a joué les six années au clavier, avec les trois confréries et les deux voies, sans erreur console (#511). Des parties enregistrées pendant l'année 2 et à la fin des années 2, 4 et 5 vont jusqu'au bout. L'année 6 a aussi été rechargée à chacune de ses étapes jouables, et jouée une fois avec une équipe entièrement liée.
- **Poids** : premier chargement de **5,33 Mo** sur 10.
- **Fps** : 0,2 à 1,4 ms de calcul par image dans l'année 6, rangs compris (107 créatures à l'écran). La mesure sur GPU intégré manque toujours (#119).
- **À faire à la main** : jouer les veillées et le dernier gardien pour juger leur difficulté, écouter les musiques en jouant, essayer sur un vrai téléphone (#486).
- **L'année 7** s'ouvre à Asanagi et s'arrête là : c'est le Jalon 7.

### Jalon 7 — Année 7
Ouvert le 2026-12-31 (#542). L'histoire : [`docs/year-7.md`](docs/year-7.md). Dix-neuf issues, dans l'ordre : les musiques, Machiyoi à l'essai, Asanagi et l'école vide, la veille, Sensei Hoshi et Ren, les deux fins (#544 à #562).
- L'année 7 s'enchaîne après l'année 6, sur la même sauvegarde.
- **Terminé quand** les sept années se jouent d'une traite, jusqu'aux deux fins, avec les trois confréries.

#### Bilan du Jalon 7 (2027-01-01)
- **Terminé** : un robot a joué les sept années au clavier, avec les trois confréries et les deux fins, sans erreur console (#562). Des parties enregistrées pendant les années 1 et 2, et à la fin des années 3 et 6, vont jusqu'à une fin.
- **Après la fin** : le bilan des sept ans, un écran-titre qui change selon la fin, puis la partie reprend la veille, à Asanagi. Rien n'est effacé. L'autre fin demande de faire pencher la jauge de morale de l'autre côté.
- **Poids** : premier chargement de **4,94 Mo** sur 10.
- **Fps** : 0,1 à 0,8 ms de calcul par image dans les lieux de l'année 7. La mesure sur GPU intégré manque toujours (#119).
- **À faire à la main** : juger la difficulté de Sensei Hoshi, de Ren et de Machiyoi, écouter les musiques en jouant, essayer sur un vrai téléphone (#486).
- **L'histoire des sept ans est complète.** La suite reste à décider.

---

## 12. Questions ouvertes (reportées volontairement)

À traiter lors de la préparation du Jalon 1 :
