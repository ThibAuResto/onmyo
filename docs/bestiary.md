
Kuromoya a été réglé à nouveau dans #188 (90 / 16 / 14 avant) : contre ces chiffres, le climax de l'année 1 ne se gagnait pas.
# Bestiaire

> Décidé le 2026-11-20 (#19). Le résumé fait foi dans [GAME_DESIGN.md §5.5](../GAME_DESIGN.md#55-bestiaire). Ce document donne le détail.
> Les **stats et les attaques** sont dans les données (`data/combat/creatures.ts`, #114), résumées plus bas. La **table des types** est dans [`types.md`](types.md) (#21). Les **dessins** sont faits en code (§9.2) : les fiches ci-dessous sont des brèves en texte, pas des designs.

## En une phrase
28 espèces sur les 7 ans, tout compris. Trois espèces de confrérie, dont le joueur et le rival reçoivent un jeune. Peu de captures par an, donc chaque créature compte et l'histoire porte le jeu.

## Le compte

| Groupe | Nombre | Détail |
|---|---|---|
| Espèces de confrérie | 3 | Aobi, Kawaro, Takoro. Un jeune pour le joueur, un pour le rival. Non capturables. |
| Yōkai égaré | 1 | Le climax de l'année 1. Non capturable en année 1. |
| Légendaire | 1 | Hors classe, année 7. |
| Sauvages | 23 | 2 en année 1, puis 21 sur les années 2 à 7 (3 ou 4 par an). |
| **Total** | **28** | |

- **Une espèce = un nom.** Le gardien et son jeune sont la même espèce : le gardien est un adulte, avec son propre nom de personnage (choisi avec les dialogues). Il ne compte pas en plus.
- **Pas d'évolution de forme.** Aucune espèce ne change de forme avec le niveau. Le shiki grandit en compétences (nouvelles attaques), pas en sprite : un seul sprite au Jalon 1. Un passage du jeune à l'adulte, plus tard dans l'arc, reste possible et sera tranché alors.
- **Les sauvages n'évoluent pas.**
- **Les rangs** (§3.2) : chaque sauvage a un rang de 1 à 7 ; en année N, on approche celles de rang ≤ N.

## Les espèces de confrérie

Le gardien de chaque confrérie (pilier du sceau, [`story.md`](story.md)) confie un jeune au joueur à la cérémonie ([`ceremony.md`](ceremony.md)). Le rival reçoit le jeune d'une autre confrérie ([`rival.md`](rival.md)). On ne croise **jamais** ces espèces à l'état sauvage.

- Le jeune fait **32×32** sur la carte, le gardien **64×64** (§9.1). En combat, chaque espèce a son dessin en **96×96**, de face et de dos (128×128 pour Kuromoya, #234).
- Les mots « starter » et « familier » sont remplacés par **shiki** (glossaire).

### Aobi — 火 Feu — Ardemont
- **Folklore** : le *kitsunebi*, le feu follet des renards ; les renards messagers des sanctuaires d'Inari.
- **Le jeune** : un petit renard entouré de **flammes bleues qui flottent** autour de lui, détachées du corps. Motifs de masque de renard et d'ofuda. Son nom dit sa couleur : *ao* (bleu) et *bi* (feu).
- **Le gardien** : un **renard d'Inari**, comme une statue de sanctuaire devenue vivante, un joyau ou une clé dans la gueule.
- **Interdits** (trop proche de Pokémon) : pas de queue en flamme, pas de flammes orange qui sortent du corps, **jamais 9 queues**, pas de renard à grandes oreilles du désert.
- **Note** : c'est la créature du spike IA (#12), redessinée en code depuis (#220). Elle est passée d'Esprit à Feu (#114).

### Kawaro — 水 Eau — Sagemer
- **Folklore** : le *kappa*, l'esprit des rivières, avec sa coupelle d'eau sur la tête, poli et rusé.
- **Le jeune** : un petit kappa malin, la coupelle d'eau sur la tête.
- **Le gardien** : un vieux kappa, grand et calme, le sage de la rivière.
- **Interdits** : pas d'air de tortue, pas de carapace ronde de tortue, pas de nénuphar sur la tête.

### Takoro — 森 Forêt — Sylvegarde
- **Folklore** : les esprits du bambou ; le *Taketori monogatari* (la princesse née dans une tige de bambou, et repartie vers la lune).
- **Le jeune** : un petit esprit de bambou, tige et feuilles.
- **Le gardien** : un grand esprit de bambou, ancien comme un bosquet. Le lien avec le conte lunaire fait écho à la légendaire.
- **Interdits** : pas de dino-plante, pas de bulbe ni de fleur sur le dos, pas de lézard ou de tortue végétale.

## Année 1 : les sauvages

Deux espèces de rang 1, dans la zone extérieure de l'année 1 (#113, qui place les lieux exacts). Plusieurs individus sur la carte, visibles (§5.3). Des types hors du triangle : aucun shiki ne gagne d'office.

| Espèce | Type | Rang | Folklore | Où |
|---|---|---|---|---|
| **Hayute** | 風 Vent | 1 | *Kamaitachi* (Sekien) : la belette des rafales, qui coupe sans qu'on la voie | Hautes herbes, crête ventée |
| **Iwabe** | 岩 Roche | 1 | *Nurikabe* : légende orale de Kyūshū, recueillie par Yanagita Kunio (*Yōkai meii*, 1938) : un mur invisible barre la route la nuit | Chemin de pierre, vieux mur |

- **Hayute** : nom de *hayate* (la bourrasque). Petite, vive, on la voit filer dans les herbes. 32×32.
  - **Interdits** : Farfuret (Sneasel) vient lui aussi du kamaitachi. Donc pas de corps sombre de chat-belette, pas de plumes rouges sur la tête ou l'oreille, pas de glace, pas de grandes griffes en faucille. Le vent passe par le mouvement (traînée d'herbes, rafale), pas par des lames.
- **Iwabe** : nom de *iwa* (roche) et *kabe* (mur). Lente, têtue, elle bloque le passage. 32×32.
  - **Source** : seulement la légende (un mur qu'on ne voit pas et qui barre la route). Pas de texte d'avant 1900, d'où l'exception à la règle des sources plus bas.
  - **Interdits** : le nurikabe dessiné par Mizuki (un mur gris plat, avec deux petits yeux et de courts bras et jambes) a ses droits. Pas de dalle grise avec des yeux et des membres. Pas de visage-bouclier façon Bastiodon. Partir de la pierre du chemin, mousse et lichen.
- Pas de Lumière ni de Ténèbres natifs en année 1 : Ténèbres vient par la bascule d'une créature liée (§6).

## Le yōkai égaré

- **Folklore** : la **nue**, chimère d'un nuage noir, qui crie la nuit et porte malheur (*Heike monogatari*, Sekien).
- **Type** : 闇 Ténèbres. **Rang** : 5, bien trop haut pour l'année 1 : on ne peut pas le capturer (§3.2).
- **Rôle** : le climax de l'année 1 ([`story.md`](story.md)). On l'apaise (lumière) ou on le refoule sous le sceau (ténèbres). Il pourra revenir plus tard dans l'arc.
- **Taille** : 64×64.
- **Nom** : provisoire, choisi avec les dialogues. Les données l'appellent « Kuromoya » en attendant (de *kuro*, noir, et *moya*, brume). Pas « Nue » : c'est le nom japonais d'un Yo-kai de Yo-kai Watch (Chymera en anglais).

## La légendaire

- **Type** : 光 Lumière. Une créature de la lune, enchaînée dans le noir sous l'académie.
- **Rang** : hors classe.
- **Racines** : le folklore lunaire japonais (lapin de la lune, *Taketori monogatari*, dragons), sans kami réel ([`story.md`](story.md)).
- **Taille** : 64×64 ou plus.
- **Nom** : Machiyoi, de *matsuyoi* (待宵), le soir où l'on attend quelqu'un. **Apparence** : un lièvre de lune à la taille d'une colline, un œil ouvert et un œil éteint ([`year-7.md`](year-7.md)). Elle n'entre jamais dans l'équipe.

## Année 2 : les sauvages (validés, #289)

Trois espèces de rang 2, dans les rizières ([`year-2.md`](year-2.md)). Comme en année 1, aucun type du triangle : aucun shiki ne gagne d'office. Deux d'entre elles font entrer le **cercle de l'âme** sur la carte.

| Espèce | Type | Rang | Origine | Où |
|---|---|---|---|---|
| **Tadoro** | 霊 Esprit | 2 | *Dorotabō* (Sekien, *Konjaku Hyakki Shūi*, 1781) : l'esprit d'un vieux paysan réclame sa rizière à ceux qui l'ont laissée | Terrasses abandonnées, dans la boue |
| **Teruga** | 光 Lumière | 2 | Créature originale, d'après *tagoto no tsuki*, la lune reflétée dans chaque rizière (Hiroshige, 1853) | Rizières inondées, la nuit surtout |
| **Tsuzumo** | 風 Vent | 2 | *Tanuki-bayashi* : la musique de tambour qu'on entend la nuit à Edo sans en trouver la source, l'un des sept mystères de Honjo | Lisière, près des lanternes de moisson |

- **Tadoro** : de *ta* (rizière) et *doro* (boue). Une motte de boue ronde, de jeunes pousses de riz sur la tête. Elle suit quiconque porte un outil et réclame qu'on plante. 32×32.
  - **Interdits** : ni la silhouette humaine à un œil et trois doigts de Sekien (trop sombre pour un rang 2), ni un tas de boue toxique, ni un poisson de vase à branchies.
- **Teruga** : de *teru* (briller). Une petite grenouille des rizières qui garde le reflet de la lune dans la gorge, même quand la lune est couchée. Elle éclaire par éclats, et c'est une vraie source de lumière sur la carte. 32×32.
  - **Interdits** : pas de spirale sur le ventre, pas de têtard, pas de ninja, pas de fleur ni de bulbe. Pas de lapin : il est réservé aux racines de la légendaire.
- **Tsuzumo** : de *tsuzumi* (le tambour). Un tanuki rond qui bat la mesure sur son ventre. On l'entend avant de le voir. 32×32.
  - **Interdits** : pas de masque ni de rayures en zigzag, pas de feuille sur la tête, pas de grelot. Rien des dessins de films ou de mangas.

### Okuro, le loup qui raccompagne
- **Type** : 闇 Ténèbres. **Rang** : 4. Il ne se capture pas en année 2 (§3.2). Il compte parmi les sauvages de l'année 4 : le total de 28 ne bouge pas.
- **Origine** : l'*okuri-ōkami* (*Wakan Sansai Zue*, 1712), le loup qui suit les voyageurs la nuit en montagne.
- **Rôle** : le climax de l'année 2. On lui fait confiance (lumière) ou on le refoule (ténèbres). Il montre que Ténèbres ne veut pas dire méchant.
- **Nom** : provisoire, de *okuri* (raccompagner) et *kuro* (noir). **Taille** : 64×64.
- **Allure** : grand, maigre, la fourrure couleur de nuit, toujours un pas derrière. Les yeux renvoient la lumière des lanternes.
- **Interdits** : pas de loup blanc ni de marques rouges (*Ōkami*), pas d'os ni de cornes sur la tête (Démolosse), pas de crinière de pierre (Lougaroc).
- **Combat** : Esprit bat Ténèbres, donc Tadoro aide face à lui. Teruga y est en danger.

**Noms** : cherchés le 2026-12-24 sur Bulbapedia, Poképédia et le wiki Yo-kai Watch : aucun ne s'y trouve. Leurs attaques non plus, en français et en anglais (Bulbapedia et Poképédia). **Okuro** revérifié le même jour (#301), par recherche web générale puis sur Bulbapedia, Poképédia et le wiki Yo-kai Watch : rien à ce nom ; le plus proche est Okura, un personnage secondaire du dessin animé Pokémon, sans rapport. Ses attaques ne sont pas vérifiées.

## Année 3 : les sauvages (validés, #348)

Trois espèces de rang 3, sur la côte d'Asanagi ([`year-3.md`](year-3.md)), et la créature du climax. Les types du triangle arrivent dans la nature, **un de chaque** : chaque shiki en bat un, craint l'autre et reste neutre face au troisième, donc aucun ne gagne d'office.

| Espèce | Type | Rang | Origine | Où |
|---|---|---|---|---|
| **Isabi** | 火 Feu | 3 | *Shiranui*, les feux inexpliqués vus sur la mer (Sekien, 1779). De *isaribi*, le feu des pêcheurs | Les rochers, la nuit surtout |
| **Tsuyuma** | 水 Eau | 3 | Créature originale, d'après la saison des pluies (*tsuyu*) et l'escargot (*maimai*) | Hortensias, au bord de la route |
| **Hamatsu** | 森 Forêt | 3 | Les vieux pins qui ont une âme. De *hama* (plage) et *matsu* (pin) | Les pins tordus de la côte |
| **Shinro** | 霊 Esprit | 5 | Le *shin*, la palourde géante dont le souffle fait les mirages (Sekien, *Konjaku Hyakki Shūi*, 1781) | La grève. Ne se capture pas cette année |

- **Isabi** : un bernard-l'ermite logé dans une vieille lanterne de pêche. 32×32, vraie source de lumière. **Interdits** : pas de bougie vivante, pas de rocher ni de tranche de roche sur le dos.
- **Tsuyuma** : un escargot rond, une goutte toujours prête à tomber de la coquille. 32×32. **Interdits** : pas de dragon gluant, pas de lave, pas de coquille à pointes.
- **Hamatsu** : un petit pin penché, qui ne bouge que si on ne le regarde pas. 32×32. **Interdits** : pas de faux arbre aux bras en branches, pas de palmier, pas de têtes dans le feuillage.
- **Shinro** : *shin* et *rō* (la tour), et aussi « le cap » d'un bateau. Décor plus que bête : on voit une colline, puis elle respire. 128×128 en combat, 192×192 sur la carte. **Interdits** : pas de perle, pas de visage dans la coquille, pas de langue.
- **Shinro** compte parmi les sauvages des années suivantes, comme Okuro : le total de 28 ne bouge pas.

| | PV | Attaque | Défense | Attaques |
|---|---|---|---|---|
| **Isabi** | 38 | 8 | 5 | « Feu au large » (viser), « Coup de lanterne » (retenir) |
| **Tsuyuma** | 38 | 8 | 5 | « Goutte ronde » (viser), « Averse lente » (retenir) |
| **Hamatsu** | 38 | 8 | 5 | « Un clin d'œil » (viser), « Pigne égarée » (retenir) |
| **Shinro** | 100 | 16 | 11 | « Long souffle » (retenir), « Colline de brume » (viser) |

Même force pour les trois sauvages de la côte : chaque shiki en rencontre un qu'il bat, un qu'il craint et un pareil à lui.

**Noms** : des recherches web générales (2026-12-25) n'ont relié ni les quatre noms ni ces attaques à Pokémon ou à Yo-kai Watch. **Pas vérifié sur les wikis** : Bulbapedia et le wiki Yo-kai Watch refusent la lecture automatique, et la liste des capacités de Poképédia n'a été lue qu'en partie (rien d'identique).

## Année 4 : les sauvages (#383)

Trois espèces de rang 4 au col ([`year-4.md`](year-4.md)), Okuro qu'on retrouve, et la créature du climax, **Yurazu** (Roche, rang 6), sous le lac.

| Espèce | Type | Rang | Origine | Où |
|---|---|---|---|---|
| **Taruhi** | 光 Lumière | 4 | Créature originale : une grue. *Taruhi* (垂氷) est l'ancien nom du glaçon qui pend | Le lac |
| **Obiko** | 霊 Esprit | 4 | *Yamabiko*, l'écho de la montagne (Sekien, *Gazu Hyakki Yagyō*, 1776) | Les pentes |
| **Yudaki** | 岩 Roche | 4 | *Hanzaki*, la salamandre géante des contes de Yubara (Okayama), ville de sources chaudes. De *yu* (eau chaude) et *daki* (tenir contre soi) | Les sources |
| **Okuro** | 闇 Ténèbres | 4 | Le loup de l'année 2, seul | Le col, la nuit |
| **Yurazu** | 岩 Roche | 6 | *Namazu*, le poisson-chat qui fait trembler la terre, tenu par une pierre. *Yurazu* : « sans trembler » | Sous le lac. Ne se capture pas |

- **Taruhi** : grande, blanche, des plumes en glaçons dont la pointe garde la lumière du jour. Vraie source de lumière. 64×64, 128×128 en combat. **Interdits** : pas de crête de glace, pas de longue traîne.
- **Obiko** : une boule de poils, les mains en porte-voix, qui répète tout un temps trop tard. 32×32. **Interdits** : pas de grandes oreilles rondes, pas de bouche en haut-parleur.
- **Yurazu** : une tête large et plate qui crève la glace, le dos derrière comme une colline, un éclat de pierre planté dedans avec un bout de corde sacrée. Il a mal, il n'est pas méchant. 192×192 sur la carte, 128×128 en combat. **Interdits** : ni moustaches jaunes ni bouille de clown, pas de magnitude dans ses attaques.
- **Yudaki** : large, lente, des galets de source empilés sur le dos, chauds seulement là où ils touchent la peau, et de la vapeur. 64×64, 128×128 en combat. **Interdits** : ni branchies roses ni nageoires orange, et ni lave ni volcan sur le dos.

| | PV | Attaque | Défense | Attaques |
|---|---|---|---|---|
| **Taruhi** | 42 | 9 | 6 | « Jour rendu » (retenir), « Carillon de glace » (viser) |
| **Obiko** | 42 | 9 | 6 | « Redite » (viser vite), « Cri en retard » (retenir) |
| **Yudaki** | 56 | 5 | 5 | « Galet brûlant » (viser), « Lourd demi-tour » (retenir) |
| **Okuro** | 46 | 10 | 7 | celles de l'année 2 |
| **Yurazu** | 100 | 16 | 10 | « Dos qui se lève » (retenir), « Vase du fond » (viser) |

- **Équité** : Lumière, Esprit et Ténèbres sont neutres face aux trois shiki. Roche ne l'est pas : Yudaki craint Aobi, et bat Kawaro et Takoro, comme Iwabe en année 1 : elle frappe donc moins fort et tient plus longtemps. Chaque shiki seul peut quand même l'apprivoiser ou la lier (testé).
- **Yurazu** aussi est de Roche : plus rude pour Sagemer et Sylvegarde que pour Ardemont, mais les six cas (trois confréries, deux voies) passent à plus de 9 essais sur 10 avec la moitié des gestes réussis (testé). On retente sans limite.
- **Okuro se souvient** : apaisé en année 2, il fait confiance plus vite mais se laisse mal lier. Refoulé, il faut lui demander plus longtemps, et la trace du premier sceau aide le second. Les deux sorts restent possibles dans les deux cas. Sa force du climax reste celle de cette nuit-là : dans l'équipe, il vaut un shiki.

**Noms** : des recherches web générales (2026-12-25) n'ont relié Taruhi, Obiko ni Yudaki à Pokémon, Yo-kai Watch ou Digimon. Pour les attaques, rien trouvé non plus ; « Pierre chaude » a été écartée, trop proche de « Roche Chaude », un objet de Pokémon. **Pas vérifié** : les wikis eux-mêmes.

## Année 5 : les sauvages (#445)

Trois espèces de rang 5 au val aux cerisiers ([`year-5.md`](year-5.md)), Shinro qu'on retrouve, et la créature du climax, **Miagero** (Ténèbres, rang 7). Origines et interdits sont dans `year-5.md`.

| Espèce | Type | Rang | Où |
|---|---|---|---|
| **Hanobu** | 風 Vent | 5 | Entre les cerisiers |
| **Oboroga** | 光 Lumière | 5 | Les torii, la nuit |
| **Madeka** | 闇 Ténèbres | 5 | Près de la corde |
| **Miagero** | 闇 Ténèbres | 7 | En tête de la parade. Ne se capture pas |
| **Shinro** | 霊 Esprit | 5 | La grève. Facultative |
| **Miagero** | 闇 Ténèbres | 7 | La parade. Ne se capture pas |

- **Hanobu** : plate comme un drap, la peau rose tendue entre les pattes, une petite tête ronde. 32×32, 96×96 en combat.
- **Oboroga** : un papillon de nuit aux ailes de lune voilée, un anneau de lumière usé autour de lui. Vraie source de lumière. 64×64, 128×128 en combat.
- **Madeka** : un long oiseau bleu nuit et prune, le cou tendu, la paupière lourde, le bec qui s'ouvre et se ferme tout le temps. 64×64, 128×128 en combat.
- **Miagero** : une ombre au cou sans fin, d'après le *mikoshi-nyūdō* qui grandit quand on lève les yeux. Toute petite tête penchée, deux lunes à demi fermées, les lanternes de la route en collier. Ni langue pendante, ni crâne rasé, ni robe de moine. 192×192 sur la carte, 128×128 en combat.

| | PV | Attaque | Défense | Attaques |
|---|---|---|---|---|
| **Hanobu** | 66 | 5 | 4 | « Pétale en trop » (viser vite), « Drap qui tombe » (retenir) |
| **Oboroga** | 46 | 10 | 6 | « Lune voilée » (viser), « Halo qui s'ouvre » (retenir) |
| **Madeka** | 46 | 10 | 6 | « Cercles lents » (retenir), « Jusqu'à quand » (viser) |
| **Miagero** | 112 | 21 | 10 | « Encore plus haut » (retenir), « Taille de la peur » (viser) |
| **Shinro** | 50 | 10 | 7 | celles de l'année 3 |

- **Équité** : Hanobu bat Aobi et craint Kawaro et Takoro : elle frappe moins fort et tient plus longtemps. Les autres sont neutres. Chaque shiki seul peut apprivoiser ou lier chacune (testé).
- **Shinro se souvient** : laissée libre en année 3, elle fait confiance plus vite mais se laisse mal lier. Refermée, il faut lui demander plus longtemps. Elle dort sur la grève, que les grandes marées découvrent toute l'année 5. Sa force du climax reste celle de cette nuit-là.

**Noms et folklore, revérifiés un par un** (#453, recherches web générales du 2026-12-29) : rien pour Hanobu, Oboroga, Madeka ni les six attaques chez Pokémon et Yo-kai Watch. Le *nobusuma* est bien chez Sekien (1779), l'*itsumade* aussi, d'après le *Taiheiki*. **À éviter** : l'oiseau qui crie *au-dessus des cadavres* est un ajout moderne (Mizuki) ; Madeka demande seulement « jusqu'à quand ? ». **Pas vérifié** : les wikis eux-mêmes. Miagero de même au #460 : rien trouvé pour le nom, et le *mikoshi-nyūdō* est bien chez Sekien (1776). Ses deux noms d'attaque n'ont pas été cherchés un par un.

## Année 6 : les sauvages (#500)

Trois espèces de rang 6 au fond de la mer ([`year-6.md`](year-6.md)) et Yurazu qu'on retrouve. Origines et interdits sont dans `year-6.md`.

| Espèce | Type | Rang | Où |
|---|---|---|---|
| **Sagibi** | 光 Lumière | 6 | Les mares qui restent |
| **Ikunagi** | 水 Eau | 6 | Entre les épaves |
| **Kiriami** | 闇 Ténèbres | 6 | Les vieux filets |
| **Yurazu** | 岩 Roche | 6 | Le creux le plus profond. Facultatif |

- **Sagibi** : un bihoreau, le cou rentré, une calotte indigo, la poitrine allumée comme une lampe qu'on a oubliée. Des étincelles en montent. Vraie source de lumière. Ni longues plumes, ni flammes sur le dos.
- **Ikunagi** : une anguille posée en boucles sur le sable, la tête large et tranquille. La queue sort toujours du cadre : elle n'a pas fini de passer. Ni crinière, ni crocs, ni anneaux lumineux.
- **Kiriami** : une crevette prune à bec d'oiseau qui flotte à hauteur des filets, une paire de lames au bout de chaque bras, des bouts de corde autour d'elle. Ni pinces rouges, ni étoile, ni ailes.
- 64×64 sur la carte, 128×128 en combat.

| | PV | Attaque | Défense | Attaques |
|---|---|---|---|---|
| **Sagibi** | 52 | 10 | 7 | « Lueur de la mare » (retenir), « Plume qui luit » (viser vite) |
| **Ikunagi** | 66 | 5 | 3 | « Passage sans fin » (retenir), « La queue, enfin » (viser) |
| **Kiriami** | 52 | 10 | 7 | « Nœud coupé » (viser vite), « Vieux filet » (retenir) |
| **Yurazu** | 78 | 6 | 5 | celles de l'année 4 |

- **Équité** : Sagibi et Kiriami sont neutres face aux trois shiki. Ikunagi bat Aobi et craint Takoro ; Yurazu, de Roche, est rude pour deux des trois : ces deux-là frappent moins fort et tiennent plus longtemps. Chaque shiki seul peut apprivoiser ou lier chacun des quatre (testé).
- **Yurazu se souvient** : déclouté en année 4, il fait confiance plus vite mais se laisse mal lier. Recloué, il faut lui demander plus longtemps. Sa force du climax reste celle de cette nuit-là.

**Noms, revérifiés un par un** (#500, recherches web générales du 2026-12-31) : aucun personnage de jeu ou de dessin animé trouvé pour Sagibi, Ikunagi ni Kiriami. Proches : *Aosagibi* et *Amikiri*, les yōkai dont ils viennent. **Pas vérifié** : les wikis Pokémon et Yo-kai Watch eux-mêmes, ni les six noms d'attaque.

## Année 7

Proposées au #542, détail et interdits dans [`year-7.md`](year-7.md). Dessins : `src/core/art/creaturesYear7.ts`, un seul par créature pour la carte et le combat.

| Espèce | Type | Rang | Où |
|---|---|---|---|
| **Shojime** | 霊 Esprit | 7 | Le dortoir et la bibliothèque, dans l'école vide |
| **Usukemu** | 火 Feu | 7 | Devant le fourneau éteint de la cuisine |
| **Miagero** | 闇 Ténèbres | 7 | La cour, la nuit, une fois le registre lu. Facultative |

- **Shojime** : une porte de papier sortie de son rail, qui marche sur les deux bouts de son cadre. Des yeux dans ses carreaux, toujours plusieurs, jamais un œil seul ni une lettre. Deux carreaux déchirés, le noir d'une pièce derrière.
- **Usukemu** : un ruban de fumée qui s'enroule en haut, deux braises à moitié fermées dans le rouleau, un petit tas de cendre au pied. Ni boule, ni crâne, ni visage humain. Elle luit un peu.
- **Miagero** : la même ombre qu'en année 5, mais petite, pour qui ne lève pas les yeux. Une seule lanterne de la route au cou. La grande (`miageroTall`) reste celle de la parade.

| | PV | Attaque | Défense | Attaques |
|---|---|---|---|---|
| **Shojime** | 54 | 10 | 7 | « Regard de papier » (retenir), « Porte qui glisse » (viser vite) |
| **Usukemu** | 67 | 5 | 3 | « Fil de fumée » (retenir), « Cendre encore tiède » (viser) |
| **Miagero** | 54 | 10 | 7 | celles de l'année 5 |

- **Équité** : Shojime et Miagero sont neutres face aux trois shiki. Usukemu bat Takoro et craint Kawaro : elle frappe moins fort et tient plus longtemps. Chaque shiki seul peut apprivoiser ou lier chacune (testé).
- **Miagero se souvient** : calmée en année 5, elle fait confiance plus vite mais se laisse mal lier. Repoussée, il faut lui demander plus longtemps. Sa force du climax reste celle de cette nuit-là.

**Noms, revérifiés un par un** (#550, recherches web générales du 2026-12-31) : aucune créature trouvée pour Shojime ni Usukemu, aucune attaque trouvée pour « Regard de papier », « Fil de fumée » ni « Porte qui glisse » ; « Cendre encore tiède » a été cherchée sous la forme « Vieille cendre ». **Pas vérifié** : les wikis Pokémon et Yo-kai Watch eux-mêmes. Reste la légendaire **Machiyoi** (#558).

## Garde-fous de propriété intellectuelle (§2)

- **Sources** : le folklore d'avant 1900 (Toriyama Sekien, 1776–1784 ; *Ehon Hyaku Monogatari*, 1841 ; contes anciens). Exception : une légende orale recueillie plus tard (le nurikabe, par Yanagita), dont on ne garde que l'idée, jamais un dessin. Jamais les dessins modernes de yōkai (Mizuki, sites d'illustration), qui ont leurs droits.
- **Noms** : inventés, le même en FR et en EN (§5.1). Revérifiés le 2026-11-20 (#114), par recherche web générale puis sur Bulbapedia, Poképédia et le wiki Yo-kai Watch : aucun des noms Aobi, Kawaro, Takoro, Hayute, Iwabe n'existe tel quel. **Point d'attention** : Kawaro est proche de **Kawataro**, un Yo-kai kappa de type Eau (Yo-kai Watch Wibble Wobble). Les noms d'attaque, FR et EN, ne sortent pas sur ces wikis ; le plus proche est « Racines » (Ingrain), à côté de « Prise des racines ». Cette recherche ne vaut pas un avis juridique.
- **Folklore partagé** : Pokémon puise aussi dans les yōkai (kamaitachi → Farfuret, kitsune → Goupix). Pour chaque espèce dont le yōkai a un Pokémon connu, la fiche liste ce qu'on ne reprend pas.
- **Pas de copie Pokémon** : ni nom, ni forme, ni évolution calqués. Pas de chaîne d'évolution en 3 formes. Les espèces de confrérie sont des créatures du folklore, pas un « renard de feu, tortue d'eau, lézard plante ». Les interdits de chaque fiche s'appliquent aux dessins.
- **Une IA ne voit jamais** les sprites d'un pack (§9.2).

## Stats de l'année 1

Fixées dans #114, réglage provisoire. Chaque espèce frappe avec son propre type. Les trois espèces de confrérie restent équitables : mêmes PV, même attaque, même défense, même puissance totale : face à un même adversaire, chaque shiki tient le même nombre de coups (un test le vérifie).

| Espèce | Rang | PV | Attaque | Défense | Attaques |
|---|---|---|---|---|---|
| Aobi | confrérie | 40 | 10 | 10 | Danse des lueurs, Saut de braise |
| Kawaro | confrérie | 40 | 10 | 10 | Jet d'eau, Crue soudaine |
| Takoro | confrérie | 40 | 10 | 10 | Fouet de bambou, Prise des racines |
| Hayute | 1 | 26 | 7 | 7 | Rafale filante |
| Iwabe | 1 | 30 | 6 | 10 | Poussée de roche |
| Kuromoya (provisoire) | 5 | 45 | 12 | 9 | Cri nocturne, Nuage noir |

Kuromoya a été réglé à nouveau dans #188 (90 / 16 / 14 avant) : avec ces chiffres, le climax de l'année 1 ne se gagnait pas.

Sprites dessinés en code (`src/core/art/creatures.ts` sur la carte, `src/core/art/fighters.ts` en combat), sans aucun sprite en entrée.

## Ce qui reste ouvert
- **Noms** des gardiens et du yōkai égaré.
- **Le shiki grandit-il un jour en sprite** (jeune → adulte) ? Tranché plus tard dans l'arc.
