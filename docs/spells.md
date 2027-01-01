# Sorts et incantations

> Décidés le 2026-11-20 (#22). Résumé dans [GAME_DESIGN.md §8](../GAME_DESIGN.md). Les sorts de l'année 1 vivent dans `data/combat/capture.ts` (`SPELLS`). L'année 1 est ferme, l'année 2 (#289) et l'année 3 (#348) sont validées ; l'année 4 (#383) aussi ; l'année 5 (#445) aussi ; l'année 6 est décrite dans [`year-6.md`](year-6.md), l'année 7 dans [`year-7.md`](year-7.md).

## L'outil : le pinceau et l'ofuda

Le sorcier **écrit le sort au pinceau sur un ofuda**, puis le lance. Pas de baguette : le §2 la permet comme trope, mais on ne la prend pas. Le pinceau fait le même travail (on le tient, on trace le sort), il vient de l'onmyōdō et il colle à la direction artistique, encre et papier ([art-direction.md](art-direction.md)).

## Trois familles

| Famille | Où | Rôle | Équivalent Pokémon |
|---|---|---|---|
| **Sort de soutien** | En combat, à la place d'une attaque | Capture (apprivoiser, lier), soin, protection, sorts tactiques | Objets de combat |
| **Sort d'exploration** | Sur la carte | Ouvrir un lieu ou un passage | CS |
| **Parchemin** | Hors combat | Pas un sort : il apprend une attaque à une créature | CT |

- **Coût** : aucun. Le prix d'un sort de soutien, c'est le tour perdu : il remplace une attaque. Le soin pourra être limité (une fois par combat, par exemple), réglage à fixer quand il arrive.
- **Geste** : chaque sort de soutien a un geste, comme une attaque, pris parmi les gestes qui existent (appui, maintenir-relâcher, séquence). Réussi, il **renforce** le sort. Apprivoiser maintient puis relâche, Lier se joue en un appui : effets dans GAME_DESIGN.md §6 (#58).
- **Apprentissage** : un cours par an, qui apporte ses sorts (§3.3). La capture s'apprend au premier cours de l'année 1 (§6, #60).

## Les incantations

Chaque sort a un **nom descriptif en FR/EN** dans les menus et une **incantation**, dite et affichée au lancement, la même dans toutes les langues (§8). Règles :

- un **vrai mot japonais court**, natif de préférence, de 2 à 4 syllabes ;
- écrit en **romaji ASCII**, sans macron ni kanji (sinon il faut relancer `bun run fonts:subset`) ;
- il **dit l'effet** (*akari*, la lumière) ;
- **vérifié** avant d'entrer en jeu contre les noms d'attaques Pokémon (JP et EN), les formules Harry Potter, Yo-kai Watch et Naruto ;
- pas de latin, pas de formule à rallonge.

## Année 1 (ferme)

Deux sorts, et rien d'autre. Ils sont enseignés ensemble au premier cours.

| Sort (FR / EN) | Famille | Incantation | Sens | Effet |
|---|---|---|---|---|
| Apprivoiser / Tame | soutien (capture) | *Nagomi* | 和み, l'apaisement | Fait monter la confiance (§6) |
| Lier / Bind | soutien (capture) | *Fuin* | 封印, le sceau | Capture une créature à 40 % de ses PV (§6) |

- **Le soin** passe par l'infirmerie ou le repos, pas par un sort.
- **Pas de sort d'exploration** : l'enquête de nuit se fait à la lanterne (story.md, étape 5).
- **Le yōkai égaré** et les autres climax : ni Apprivoiser ni Lier. On les affaiblit, puis on choisit de les laisser libres ou de les renvoyer sous le sceau ([`story.md`](story.md)).

## Année 2 (validée, #289)

Deux sorts, enseignés ensemble par la professeure Kiku au jardin clos ([`year-2.md`](year-2.md), étape 3). Une même idée : écouter avant d'agir.

| Sort (FR / EN) | Famille | Incantation | Sens | Effet |
|---|---|---|---|---|
| Révéler / Reveal | exploration | *Arawa* | 露わ, à découvert | Montre un court moment les traces et l'encre cachées autour du joueur, à 7 cases ; s'il n'y en a pas, les premiers pas vers ce que demande l'objectif (#592). Touche R sur la carte, prêt à nouveau au bout de 7 s environ |
| Soin / Heal | soutien | *Itawari* | 労り, prendre soin | Rend des PV à la créature qui combat. Geste : maintenir puis relâcher, comme Apprivoiser. Rend 35 % des PV, une fois et demie plus sur un geste réussi, une fois par combat, duels compris. Coûte le tour. À pleine vie ou déjà lancé, le tour n'est pas perdu |

- **Itawari remplace Iyashi**, que Pokémon JP emploie dans des noms composés.
- **Vérifié** le 2026-12-24 par recherche web générale : aucune attaque Pokémon, technique de Naruto ou de Yo-kai Watch trouvée à ces noms. À revérifier sur Bulbapedia et le wiki Yo-kai Watch avant de coder, comme pour l'année 1 (#114).
- **Revérifiés avant de coder** (#296) : *Itawari* et *Arawa* n'ont aucun résultat sur Bulbapedia ni Poképédia, ni en recherche générale. Les wikis de Yo-kai Watch et de Naruto n'ont pas pu être consultés.
- **Révéler ne sert pas qu'une fois** : l'enquête, le vieux chemin, la pierre du fragment et l'examen. Le reste du temps, il montre le chemin (#592) : vers la personne, le lieu ou la créature la plus proche que demande l'objectif, ou vers la sortie qui y mène. Pas pendant les deux épreuves où il faut chercher soi-même (`y2Seek`, `y6Hidden`).

## Année 3 (validée, #348)

Un sort, enseigné par le prêtre du sanctuaire ([`year-3.md`](year-3.md), étape 3).

| Sort (FR / EN) | Famille | Incantation | Sens | Effet |
|---|---|---|---|---|
| Lumière / Light | exploration | *Akari* | 明かり, la lumière | S'allume et s'éteint. Allumé, un halo suit le joueur et la brume recule de quelques pas. Éteint, on voit les mirages (#45). Touche E, dehors seulement |

- **Vérifié** le 2026-12-25 par recherche web générale : aucune attaque Pokémon trouvée à ce nom. C'est aussi celui de l'héroïne de *Légendes Pokémon : Arceus* : gardé, le mot est courant.
- **Revérifié avant de coder** (#45) par recherche web : sur Bulbapedia, *Akari* ne donne que l'héroïne, pas d'attaque ; rien trouvé pour Yo-kai Watch. Les wikis eux-mêmes n'ont pas pu être fouillés, et Harry Potter n'a pas eu de recherche concluante.

## Année 4 (#383)

Un sort, enseigné par la professeure Kiku ([`year-4.md`](year-4.md), étape 4).

| Sort (FR / EN) | Famille | Incantation | Sens | Effet |
|---|---|---|---|---|
| Protection / Shield | soutien | *Kabai* | 庇い, se mettre devant | En combat, le prochain coup est amorti, bien plus sur un geste réussi. Une fois par combat, duels compris ; coûte le tour. Raté, un coup à moitié ; réussi, deux coups au quart. Geste : appuyer au bon moment. Sur la carte, un cercle protège le groupe pendant l'évacuation |

- *Kabai* remplace *Mamori*, trop proche de *mamoru* (Abri dans Pokémon JP). Recherche web générale le 2026-12-25 : rien trouvé à ce nom.
- **Revérifié avant de coder** (#390) : rien pour Pokémon, Yo-kai Watch, Naruto ni Jujutsu Kaisen en recherche générale. Les wikis eux-mêmes n'ont pas été fouillés.

## Année 5 (#445)

Un sort, enseigné par la professeure Kiku ([`year-5.md`](year-5.md), étape 2).

| Sort (FR / EN) | Famille | Incantation | Sens | Effet |
|---|---|---|---|---|
| Dénouer / Untie | exploration | *Hodoki* | 解き, défaire un nœud | Ouvre une barrière d'ofuda. Touche Confirmer devant la corde, puis quatre boucles à tirer dans l'ordre avec les flèches, sans limite de temps. Raté, le nœud se resserre et on recommence. Ne défait jamais les liens du joueur |

- Il prépare le grand sort du sceau : l'année 7 demandera de sceller ou de **dénouer**.
- Première recherche web générale le 2026-12-29 : seulement un nom de famille rare.
- **Revérifié avant de coder** (#452) : rien pour Pokémon, Yo-kai Watch, Naruto ni Jujutsu Kaisen en recherche générale. Le mot sert en arts martiaux (*te hodoki*, se dégager d'une prise). Les wikis eux-mêmes n'ont pas été fouillés.

## Année 6 ([`year-6.md`](year-6.md))

| Sort | Famille | Incantation | Sens | Ce qu'il fait |
|---|---|---|---|---|
| Ralentir / Slow | soutien et exploration | *Yodomi* | 淀み, l'eau qui stagne | En combat, deux tours de gestes plus lents, une fois par combat. Sur la carte, les créatures en rang tournent la tête moins vite |

## Année 7 ([`year-7.md`](year-7.md), #542)

| Sort (FR / EN) | Famille | Incantation | Sens | Ce qu'il fait |
|---|---|---|---|---|
| **Le grand sort du sceau** / The great seal | à part | *Musubi* | 結び, le nœud, le lien | Un sort, deux gestes, un par fin. **Dénouer** (lumière) : six boucles, et la légendaire est libre. **Nouer** (ténèbres) : le joueur passe la corde à son propre poignet |

- Appris en cérémonie, sur le sable. On apprend les deux gestes ; la **jauge de morale** dit lequel servira (GAME_DESIGN.md §6), et le joueur le fait lui-même.
- Il ne sert qu'une fois, jamais en combat. **Revérifié avant de coder** (#553, 2027-01-01) : aucun sort, aucune technique ni attaque trouvés à ce nom, Pokémon compris. C'est aussi un personnage de *Sekirei* et, bien sûr, une boulette de riz : un mot courant. Les wikis eux-mêmes n'ont pas été fouillés.
- **Dénouer** : les boucles de *Hodoki*. **Nouer** : garder appuyé jusqu'à ce que le nœud soit fait (`data/rings.ts`). Ni l'un ni l'autre ne presse, et rien ne s'y perd.

## Ce qu'on évite (§2)

- Rien de Harry Potter : ni formule latine, ni sort interdit. La baguette, permise comme trope, n'est pas prise non plus.
- Rien de Pokémon : aucun nom d'attaque repris, en japonais comme en anglais.
- Le **kuji** (les neuf signes des mains) vient du Shugendō plus que de l'onmyōdō, et il évoque Naruto : on ne le prend pas. *Fuin* (封印) est un mot courant, mais Naruto l'emploie aussi : à garder en tête en choisissant les incantations suivantes.

## Sources

- L'onmyōdō historique : l'étoile de Seimei, la grille de Dōman, le pas rituel *henbai*, les ofuda ([Onmyōdō](https://en.wikipedia.org/wiki/Onmy%C5%8Dd%C5%8D), [Abe no Seimei](https://en.wikipedia.org/wiki/Abe_no_Seimei)).
- Les sorts à geste : *Arx Fatalis* fait tracer des runes à la souris, mais la reconnaissance du dessin rate en combat. D'où des gestes courts au clavier (§7).
