# Spike #13 : thème musical japonisant, en code ou par Gemini

**Question** : est-ce qu'un thème écrit et synthétisé en code (Web Audio) suffit pour la musique du jeu, comparé à un thème généré par Gemini ? (GAME_DESIGN.md §9.3)

**Réponse** : non. Gemini gagne à l'écoute. Le thème retenu est _Path of the Hidden Shrine_, joué en boucle en jeu. Le thème en code est abandonné.

## Le thème en code (abandonné)

Il a été écrit et joué en jeu, puis retiré avant tout commit. Il ne reste que cette description.

- **Partition en données** : gamme _in_ (miyako-bushi) sur ré, 84 bpm, 8 mesures, soit une boucle d'environ 23 s. Trois pistes : koto (accords brisés), shakuhachi (mélodie lente), taiko (_don_ et _ka_).
- **Synthé Web Audio**, sans échantillon :
  - koto : onde carrée pincée ;
  - shakuhachi : onde triangle avec glissé, vibrato et souffle ;
  - taiko : sinus grave qui tombe, ou clic de bruit.
- **Poids** : ~4 Ko gzip. **Licence** : 100 % à nous.
- **Écoute** : moins bon que les morceaux Gemini, selon l'utilisateur.

## Les morceaux Gemini

L'utilisateur en a généré 3, à partir d'une description textuelle seule (aventure fantastique, Japon féodal, sonorités japonaises et chiptune) : _Shrine of the Sun Dappled Path_, _Path of the Hidden Shrine_ et _Mist Over the Mountain Gate_. Les sources sont dans `assets-src/audio/`, hors git.

Mesures faites dans le navigateur (décodage Web Audio) :

| | Code | Gemini (chacun des 3) |
|---|---|---|
| Durée | boucle de 22,9 s | 62,6 à 64,2 s |
| Poids | ~4 Ko gzip | ~1,5 Mo (MP3 stéréo, 192 kbit/s, 44,1 kHz) |
| Bouclage | natif | **non** : fondu final, puis 2 à 2,8 s de silence |
| Volume moyen (RMS) | -22 dBFS | -14 dBFS, crêtes à 0 dBFS |
| Structure | 8 mesures égales | intro calme d'environ 12 s, puis le morceau plein |
| Écoute | moins bon | **préféré** : _Path of the Hidden Shrine_ |
| Usage commercial | libre | **permis**, selon les conditions vérifiées par l'utilisateur. La musique n'est pas protégeable par droit d'auteur : on ne peut pas empêcher d'autres de la réutiliser. |
| Faire varier (zones, combat) | facile : on change les données | une nouvelle génération par variante |

## Intégration de _Path of the Hidden Shrine_

- **Fichier** : `public/assets/music/path-of-the-hidden-shrine.mp3`, le MP3 tel quel (1,5 Mo). Le build passe de 1,7 à 3,2 Mo, loin du budget de 10 Mo. Pas de réencodage pour l'instant, faute d'outil (pas de ffmpeg dans l'environnement).
- **Chargement** : [MusicScene](../../src/scenes/MusicScene.ts) charge le fichier avec son propre loader, une fois le monde créé. Le fichier ne ralentit donc pas la première image. Comme la scène vit à part, un changement de zone ne coupe pas le son. Au chargement, la durée décodée est comparée aux données, et les points de boucle sont vérifiés.
- **Web Audio requis** : le fondu enchaîné a besoin des positions exactes de Web Audio. Sans Web Audio (repli HTML5 ou pas d'audio), le jeu tourne sans musique.
- **Fondu à puissance constante** : les volumes suivent la position audio, pas le temps du jeu. Si le son se met en pause (fenêtre qui perd le focus), le fondu se met en pause avec lui. Les courbes sinus et cosinus évitent le creux d'environ 3 dB d'un fondu linéaire.
- **Déblocage** : Phaser garde le son verrouillé jusqu'à la première touche ou au premier clic, puis lance le morceau.
- **Boucle** : le morceau joue une fois depuis 0, intro comprise. Ensuite il boucle sur [12,11 s ; 53,27 s), avec un fondu enchaîné de 1,5 s entre deux lectures, et on n'entend jamais le fondu final. Les points sont des données ([data/music/tracks.ts](../../data/music/tracks.ts)), vérifiées par [musicLoop.ts](../../src/core/audio/musicLoop.ts) et ses tests.
- **Points de boucle** : mesurés, pas écoutés. Le tempo, estimé par autocorrélation des attaques, est d'environ 80 bpm. La partie pleine démarre à 12,11 s. La fin retenue est celle dont l'enveloppe ressemble le plus au début de la boucle. **À ajuster à l'oreille** si la coupe s'entend.
- **Vérifié dans le navigateur** : la 2ᵉ lecture démarre à 51,8 s depuis 10,61 s, comme prévu, sans erreur console.

## Suites possibles (hors #13)

- Réencoder en OGG ou M4A d'environ 96 kbit/s (~0,5 Mo).
- Plusieurs musiques (village, combat, nuit), chacune chargée par zone.
- Réglage du volume et coupure du son dans les options.
