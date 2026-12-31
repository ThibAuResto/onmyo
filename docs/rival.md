# Le rival

> Décidé le 2026-11-20 (#18). Le résumé fait foi dans [GAME_DESIGN.md §3.6](../GAME_DESIGN.md#36-le-rival). Ce document donne le détail.
> Nom **provisoire**. Son apparence est fixée (#233) : cheveux noirs en épis, manteau indigo, écharpe rouge.

## En une phrase
Un enfant de l'île qui rêve de devenir gardien de sa confrérie. La faute des fondateurs lui prend son gardien, et il finit par choisir **l'autre fin** que le joueur.

## Son rôle dans l'histoire

Le rival et le prof de capture ne jouent pas le même rôle.

| | Ce qu'il veut | Rôle |
|---|---|---|
| **Le prof de capture** | Lier **toutes** les créatures, pour toujours | L'ennemi commun, l'excès de la voie ténèbres. Aucune des deux fins ne lui donne raison. |
| **Le rival** | Lier **seulement** la légendaire et devenir gardien, ou la libérer | **L'autre fin**, en chair et en os. Un enjeu personnel, pas une menace pour l'île. |

Le rival ne s'allie **jamais** au prof.

## Qui il est

- **Enfant de l'île** : le joueur arrive d'ailleurs, le rival est né à Tsukikage-jima. Il connaît les légendes et les créatures, et il le montre.
- **Sérieux, bosseur, un peu raide, humour sec.** Pas noble, pas riche, pas méprisant (§2).
- **Son rêve** : devenir un jour le gardien de sa confrérie. C'est pour ça que la mort de son gardien, en année 5, le brise.
- **Pourquoi il se mesure au joueur** : le joueur progresse vite. Le rival veut le dépasser, il ne le méprise pas.
- **Genre fixe**, un seul personnage, un seul jeu de sprites.

## Sa confrérie et son shiki

- **Il prend la confrérie du type que le shiki du joueur bat** (triangle Feu > Forêt > Eau > Feu, §5.2) :

  | Confrérie du joueur | Confrérie du rival |
  |---|---|
  | Ardemont (Feu) | Sylvegarde (Forêt) |
  | Sylvegarde (Forêt) | Sagemer (Eau) |
  | Sagemer (Eau) | Ardemont (Feu) |

  Jamais le type fort contre le shiki du joueur (ce serait Pokémon, §2). Dans le récit, c'est **son** choix, pas un calcul contre le joueur.
- **Le gardien qui s'éteint en année 5** est donc celui du type que le shiki du joueur bat.
- **Son shiki** est le petit de son gardien, comme celui du joueur. Il ressent la mort du pilier, mais **il n'entend pas la légendaire** : ça reste le lien du shiki du joueur.

## Son arc sur les 7 ans

| Temps | Années | Le rival |
|---|---|---|
| **Ki** | 1 – 2 | Rencontre, rivalité, une amitié qui naît. Un duel par an. |
| **Shō** | 3 – 4 | L'amitié grandit, la rivalité reste. De petits signes, neutres, de ce qu'il deviendra. |
| **Ten** | 5 | Son gardien s'éteint. Deuil, colère contre l'école qui savait. Il doute de tout. |
| **Ketsu** | 6 – 7 | Il glisse **à l'inverse de la jauge de morale du joueur**. Le choix de l'année 7 le confirme. |

### La bascule
- **Avant l'année 5**, sa voie n'est pas fixée : rien ne trahit la fin.
- **À partir de l'année 5**, il prend peu à peu la voie inverse de celle du joueur, d'après la jauge de morale (§6). Chaque voie sort de la même blessure :
  - **joueur lumière → rival ténèbres** : « plus jamais rien ne cassera ». Il veut lier la légendaire et devenir lui-même le gardien du sceau, son rêve devenu dur ;
  - **joueur ténèbres → rival lumière** : « on a enchaîné une créature, et mon gardien en est mort ». Il veut la libérer, contre le joueur.
- **On voit la bascule dans son équipe**, pas en redessinant son shiki : plus de créatures liées, dont certaines passées Ténèbres (§5.2), côté ténèbres ; plus de créatures apprivoisées côté lumière. Son shiki garde le même sprite.

## Année 1 (détaillée)

Elle suit [`story.md`](story.md), année 1.

1. **Rencontre au port**, à l'arrivée du joueur sur l'île.
2. **Sa cérémonie de répartition**, juste après celle du joueur, **montrée en accéléré** (format de la cérémonie : [`ceremony.md`](ceremony.md), #20). Son gardien lui confie son shiki.
3. **Première pleine lune** : il enquête avec le joueur et ses amis.
4. **Duel** (#117) : il veut régler l'affaire seul.
5. Le reste de l'année : un rival respecté, pas un ennemi.

### Le duel de l'année 1 (décidé le 2026-11-24, #117)
- **Son équipe** : son shiki, puis une créature de rang 1, jamais d'un type fort contre le shiki du joueur : un Iwabe (Roche) contre Ardemont, un Hayute (Vent) contre Sagemer et Sylvegarde. Ils entrent l'un après l'autre. Le joueur lui oppose son équipe (GAME_DESIGN.md §5.4, #159).
- **Seul le shiki du joueur compte** (décidé le 2026-12-24, #195) : la règle ne regarde pas ses autres créatures. Elle dit qui est Ren, pas la difficulté : il ne prend pas l'avantage sur le compagnon du joueur. L'étendre à toute l'équipe ferait changer celle de Ren à chaque capture, et une équipe variée ne lui laisserait plus aucun type. Le joueur garde sa réponse : changer de créature pendant le duel.
- **Le défi** (revu le 2026-12-23, #220) : à la fin de l'enquête, il barre le torii du sanctuaire et propose le duel. Le joueur peut répondre « pas maintenant », il reste là. Gagné ou perdu, l'année continue. Perdu, le duel se retente les jours suivants, à sa place habituelle.
- **Rien ne se capture** : pas de sorts de capture, pas de morale.
- **Défaite** : il propose de réessayer plus tard. **Victoire** : la sauvegarde la garde, et il ne défie plus, il parle.
- Données : [`data/duels.ts`](../data/duels.ts), textes provisoires.

## Année 2 (détaillée)

Elle suit [`year-2.md`](year-2.md) (#289).

1. **Le duel remis** : il l'avait promis pour le premier jour. Au port, il se dérobe.
2. **La place vide** : au duel, dans les rizières, il n'engage que son shiki. Sa seconde créature est partie pendant l'été, et il l'avait caché. Gagné ou perdu, il l'avoue.
3. **L'enquête à deux** : le joueur révèle les traces, lui sait les lire. Il ne demande pas d'aide, il propose la sienne.
4. **Le climax** : son shiki combat dans l'équipe du joueur, cette nuit-là seulement.
5. **Après** : il retrouve sa créature. Il réagit au choix du joueur sans prendre parti.
6. **Dernière scène** : il demande à son gardien s'il a connu les fondateurs. Pas de réponse. Le gardien met longtemps à lever la tête : un premier signe, neutre, de l'année 5.

## Année 3 (détaillée)

Elle suit [`year-3.md`](year-3.md) (#348).

1. **Sans nouvelles** : son village, Asanagi, est coupé par la brume. Il attend une lettre de sa grand-mère, Toki.
2. **Chez lui** : on voit d'où il vient. Il parlait du joueur dans ses lettres.
3. **Le duel, pour rien** : une fête, aucun enjeu, rien à cacher. Il engage trois créatures : son shiki, celle qu'il a retrouvée, et une nouvelle, du même type que le shiki du joueur (donc neutre).
4. **Le petit signe neutre** : un ancien lui demande s'il reviendra tenir le feu. « Non. Je serai gardien. »
5. **Le climax** : il reste tenir le feu de la côte et laisse le joueur y aller seul. Il réagit au choix sans prendre parti.

## Année 4 (#383)

Elle suit [`year-4.md`](year-4.md).

1. **L'évacuation** : il va chercher les siens avec le joueur.
2. **Le duel** : un spectacle dans la neige pour les enfants réfugiés. Quatre créatures : celles de l'année 3, et une de celles qui ont fui la rizière, jamais d'un type fort contre le shiki du joueur.
3. **Le petit signe neutre** : son gardien n'est pas venu regarder. « Il dort beaucoup, l'hiver. »
4. **Le climax** : il tient la rive du lac. Il réagit au choix sans prendre parti.

## Année 5 (#445)

Elle suit [`year-5.md`](year-5.md).

1. **La place vide** : il n'attend plus au quai, il veille son gardien au sanctuaire.
2. **Le deuil** : le gardien répond enfin à sa question de l'année 2, puis s'éteint.
3. **Le duel, à l'envers** : c'est le joueur qui lui barre le torii. Cinq créatures : celles de l'année 4, et une nouvelle, liée si le joueur penche vers la lumière, apprivoisée s'il penche vers les ténèbres. C'est Madeka, un ofuda sur elle, ou une Oboroga trop jeune, plus faible. Au milieu, on compte pour la lumière. Jamais d'un type fort contre le shiki du joueur.
4. **Le climax sans lui** : il a quitté l'école. Mio prend sa place.
5. **Le premier pas** : au vieux foyer, il lit les mots du fondateur qui a refusé, et en tire la leçon inverse de celle du joueur. Il rentre, mais dort au sanctuaire et ne plaisante plus.

## Année 6

Elle suit [`year-6.md`](year-6.md).

1. **La dette** : le shiki du joueur portait la part du sien depuis la mort de son gardien.
2. **Le duel** : sans raison, comme tous les ans. Cinq créatures : trois liées, dont une passée Ténèbres, si le joueur penche vers la lumière ; toutes apprivoisées s'il penche vers les ténèbres. Il plaisante une dernière fois.
3. **Le climax** : il est là, son shiki dans l'équipe du joueur.
4. **Le choix** : dans la maison du fondateur, il décide de rester à la place des gardiens (joueur lumière) ou de revenir délier la légendaire (joueur ténèbres).

## Année 7 (#542)

Elle suit [`year-7.md`](year-7.md).

1. **Le grand sort** : il l'apprend avec le joueur. Chacun voit quel geste l'autre fait le mieux.
2. **Sensei Hoshi** : ils le battent à deux.
3. **Le dernier duel**, sur les marches de la porte : cinq créatures, son shiki en dernier. Il veut l'autre fin, et surtout il veut sauver son ami de la sienne. Il faut le gagner.
4. **Après** : en fin lumière, il quitte l'île. En fin ténèbres, il revient chaque soir de l'autre côté de la porte.

Le duel de chaque année tombe le plus souvent avant l'examen.

## Après la fin
- **Le rival ne meurt pas.** Il perd le duel de l'année 7, l'accepte et garde son respect pour le joueur.
- **Une fin douce-amère** dans les deux cas : il a perdu son gardien et sa voie, pas son amitié.

## Garde-fous de propriété intellectuelle (§2)
- **Évité** : le rival blond et arrogant d'une maison rivale, l'héritier d'une famille noble (*Harry Potter*). Le rival qui choisit le type fort contre le shiki du joueur, ou qui le vole (*Pokémon*).

## Ce qui reste ouvert
- **Nom et genre** : avec les dialogues (#16). « Ren » est provisoire.
- **L'équipe du rival** aux duels des années 4 à 7 : avec le bestiaire (#19).

Ces textes deviendront des **données** (dialogues, années), jamais du code, traduites en FR et EN.
