# Cérémonie de répartition

> Décidée le 2026-11-20 (#20). Le résumé fait foi dans [GAME_DESIGN.md §4.1](../GAME_DESIGN.md#41-répartition-et-confréries). Ce document donne le détail, pour la cérémonie jouable (#110).
> Les noms (le prêtre, le petit esprit, l'élève) et les textes sont **provisoires**. Le vrai texte FR/EN s'écrit en données dans #110.

## En une phrase
La nuit de l'arrivée, le joueur traverse le sanctuaire de l'école. Trois petits actes en chemin, un omikuji qui dit ce que ses actes ont montré, puis il va vers le gardien de son choix.

## Le cadre

| Point | Décision |
|---|---|
| **Lieu** | Le sanctuaire de l'école, en plein air : torii, lanternes, cordes shimenawa, ofuda. Pas d'étoile de Seimei dans le décor (réservée à la magie, [art-direction.md](art-direction.md)). |
| **Moment** | La nuit de l'arrivée, sous une lune montante. **Pas une pleine lune** : la première pleine lune reste l'événement 4 de l'année 1 ([story.md](story.md)). |
| **Durée** | Courte : 3 à 5 minutes, 3 actes. Le joueur doit avoir son shiki vite. |
| **Guide** | Le **prêtre du sanctuaire**, un humain de l'école. Il accueille en deux lignes, puis se tait jusqu'au papier. Pas d'esprit qui juge, pas d'objet qui parle. |
| **Les gardiens** | Les 3 gardiens de confrérie sont là, visibles, au bout du chemin. Ils observent sans parler pendant les actes. Ce sont les piliers du sceau (story.md) : on les montre dès la première scène, sans rien expliquer. |
| **Morale** | La cérémonie **ne touche pas** la jauge de morale (§6). Elle recommande une confrérie, rien d'autre. La morale commence au premier cours (#60). |

## Déroulé

1. **Le discours** (#336). Avant tout, le **directeur** parle aux nouveaux élèves, sur le chemin du sanctuaire, entre les deux premiers torii : l'île et ses créatures, les deux façons de s'en faire une alliée, les sept ans et leurs examens, la porte scellée sous l'école, les gardiens et le shiki. Il pose le jeu sans rien trahir du secret, et ne dit pas laquelle des deux façons est la bonne. Le discours se passe d'une touche (`cancel`), rappelée en haut à droite. Il n'est là que cette nuit.
   **Accueil.** Puis le prêtre ouvre le chemin. Il dit que le chemin mène aux gardiens. Il ne dit **pas** que les actes comptent.
2. **Trois actes** sur le chemin (ci-dessous). À chaque acte, 3 réponses. Chaque réponse donne 1 point à une confrérie. Le joueur ne voit aucun score.
3. **L'omikuji.** Au bout du chemin, le joueur tire un papier. Ce n'est **pas du hasard** : le papier écrit le résultat des actes.
4. **La phrase du prêtre**, la même pour tous, avant le choix : « Le papier conseille, le pas décide. »
5. **Le choix.** Le joueur marche vers le gardien qu'il veut. Il l'approche, un message demande de confirmer. Il peut suivre le papier ou non, sans pénalité ni réplique de reproche.
6. **La remise du shiki.** Le gardien choisi s'avance. Un jeune sort de derrière lui et suit le joueur (§4.2). Scène courte.
7. **Le rival, en accéléré.** Il passe **après** le joueur : un montage de 3 ou 4 secondes vu depuis les marches. Il traverse vite, tire son papier et va droit vers un gardien. C'est la confrérie du **type que le shiki du joueur bat** ([rival.md](rival.md), #18), donc forcément une autre. Son gardien lui confie son shiki. Pas de réplique ici : elles viennent avec ses dialogues.
8. **Coupe** au dortoir, au matin. Pas de banquet au Jalon 1.

**Après la cérémonie** (#191), le petit esprit, l'élève et les gardiens ne sont plus au sanctuaire. Le prêtre y reste et a une réplique pour le reste de l'année (`afterwards` dans `data/ceremony.ts`).

## Les trois actes (squelette)

Chaque acte : une situation, 3 réponses, la confrérie de chaque réponse. Les réponses sont des **actes**, pas des traits (« es-tu courageux ? » est interdit). L'ordre d'affichage change d'un acte à l'autre, pour qu'aucune place ne trahisse une confrérie.

| Valeur (§4.1) | Ce que montre la réponse |
|---|---|
| **Ardemont** : courage, volonté | Agir tout de suite, aller devant |
| **Sagemer** : intelligence, écoute | Comprendre d'abord, écouter |
| **Sylvegarde** : loyauté, protection | Protéger ce qui est là, rester avec |

### Acte 1 — Les lanternes
Au premier torii, un coup de vent éteint les lanternes du chemin.
- Les rallumer tout de suite, une par une, malgré le vent → **Ardemont**
- Chercher d'où vient le vent, attendre l'accalmie → **Sagemer**
- Faire écran de son corps pour les lanternes encore allumées → **Sylvegarde**

### Acte 2 — Le petit esprit
Sur l'escalier, un petit esprit apeuré bloque les marches. Il n'est pas dangereux, il ne peut pas être capturé. Il ne réagit pas plus au joueur qu'aux autres élèves : le joueur reste un élève ordinaire (story.md).
- Avancer doucement vers lui, pour montrer qu'il n'y a rien à craindre → **Ardemont**
- S'asseoir sur une marche et attendre qu'il montre ce qu'il veut → **Sagemer**
- Le prendre dans ses mains et le poser à l'abri, hors des marches → **Sylvegarde**

### Acte 3 — L'élève qui a peur
À la dernière porte, un autre nouvel élève reste figé (pas le rival, qui passe après).
- Passer le premier, pour lui montrer que c'est sûr → **Ardemont**
- Lui demander ce qui lui fait peur → **Sagemer**
- Rester à côté de lui, on passera quand il sera prêt → **Sylvegarde**

## Le papier

### Calcul
- Chaque acte donne 1 point à la confrérie de la réponse choisie.
- La confrérie qui a le plus de points est recommandée (2 ou 3 points).
- **Égalité 1-1-1** : la confrérie de l'**acte 3** est recommandée, et le papier prend le texte « chemin partagé ».

### Ce qu'il porte
- Le **nom de la confrérie** recommandée.
- Un **vers court** qui rappelle un acte du joueur (« tu as rallumé la lanterne… »). Règle provisoire : le vers vient du **dernier acte** qui a donné un point à la confrérie recommandée. Soit 9 vers, un par réponse.
- En cas d'égalité, la mention **« chemin partagé »**, avec un texte qui pousse le joueur à choisir lui-même.
- **Pas de rang de chance** (大吉, 凶…) : un « 凶 » ferait croire à un mauvais sort.
- Le kanji de chaque confrérie : hors de #20.

## Pour #110 (cérémonie jouable)
- Les actes, les réponses, les vers du papier et les répliques du prêtre sont des **données** (FR et EN), pas du code.
- Le calcul du papier est de la **logique pure**, testée (Vitest) : 27 combinaisons de réponses, égalité comprise.
- La sauvegarde garde **la confrérie choisie et le shiki**, rien d'autre. Le résultat du papier n'est pas gardé, et suivre le papier ou non n'a aucune suite.

## Garde-fous de propriété intellectuelle (§2)
- **Évité** (*Harry Potter*) : un chapeau ou un objet qui parle, un juge qui lit dans la tête, un choix murmuré au juge, une répartition devant toute l'école dans la grande salle, des couleurs ou des blasons de maison.
- **Comment on s'en écarte** : le joueur agit et ne répond à aucune question sur lui-même. Un papier d'omikuji dit le résultat. Le choix final se fait ouvertement, en marchant vers un gardien. Personne ne le commente.
- **Évité** (*Pokémon*) : un professeur qui tend trois balles sur une table.
