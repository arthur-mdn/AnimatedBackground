# [AnimatedBackground](https://animatedbackground.privateevents.fr/)

**Des vidéos personnalisées pour habiller vos événements sur grand écran.**

Créez gratuitement un fond animé pour un anniversaire, un mariage, une fête ou un message d’accueil. Choisissez une ambiance, personnalisez les textes et les couleurs, puis téléchargez votre vidéo. Diffusez-la en boucle sur un écran ou un vidéoprojecteur pour accompagner votre événement.

[Créer une vidéo](https://animatedbackground.privateevents.fr/) · [Code source](https://github.com/arthur-mdn/AnimatedBackground)

## Quatorze modèles pour vos événements

| Modèle | Ambiance | Personnalisation |
| --- | --- | --- |
| **Aquarelle** | Encre en mouvement, pépites scintillantes et chiffres dorés en relief. | Prénom, âge, deux lignes de message, huit palettes ou couleur personnalisée, icône décorative et pépites activables. |
| **Nocturne** | Ciel étoilé, notes de musique flottantes et projecteurs oscillants. | Prénom, âge en grand et en transparence, deux lignes de message, six palettes ou couleur personnalisée. |
| **Enfance** | Ballons flottants, guirlande et aquarelle pastel. | Prénom, âge, deux lignes de message et cinq palettes. |
| **Éclats** | Ciel bleu nuit aquarellé, feux d’artifice dorés et âge métallisé. | Prénom, âge, deux lignes de message et quatre palettes. |
| **Tendresse** | Cœurs aquarellés roses flottants, papier pastel et âge nacré. | Prénom, âge, deux lignes de message et quatre palettes. |
| **Jardin** | Feuillage animé, colombe et prénoms qui se dessinent. | Deux prénoms, ordre d’affichage inversable, date, phrase facultative et six palettes claires. |
| **Vœux** | Enveloppe animée et cachet de cire. | Deux prénoms, ordre d’affichage, date, phrase facultative et palettes. |
| **Minuit** | Vœux manuscrits, année métallisée et feux d’artifice. | Année, message facultatif et quatre palettes. |
| **Halloween** | Citrouilles lumineuses et chauves-souris au clair de lune. | Deux lignes de texte et trois palettes. |
| **Pâques** | Œufs décorés dans une prairie fleurie. | Deux lignes de texte et trois palettes. |
| **Noël** | Boules de Noël suspendues et flocons de neige. | Deux lignes de texte et trois palettes. |
| **Bienvenue** | Cadre doré et feuillage animé. | Deux lignes de texte et six palettes. |
| **Félicitations** | Feux d’artifice et étoiles. | Deux lignes de texte et quatre palettes. |
| **Message libre** | Ondulations lumineuses sur fond sombre. | Deux lignes de texte et quatre palettes. |

Le chevron à droite de **Nouvel An** ouvre les six derniers modèles. Saisissez une ou deux lignes de texte. Une ligne seule se centre automatiquement.

L’aperçu animé permet de vérifier votre composition avant l’export. La durée est de **45 secondes par défaut**, ajustable de **30 secondes à 3 minutes**. L’entrée et la sortie sont conçues pour une lecture en boucle.

## Un fichier prêt à projeter

1. Choisissez le type d’événement et son ambiance.
2. Adaptez les textes, les couleurs et les options du modèle.
3. Lancez la génération, suivez sa progression et téléchargez le MP4.
4. Ouvrez la vidéo dans votre lecteur habituel et activez la lecture en boucle.

**MP4 · H.264 · Full HD 1920 × 1080 · 30 images/s · Sans audio**

Votre navigateur crée le MP4 sur votre appareil avec WebCodecs. Il vérifie la disponibilité de l’encodage H.264 avant de proposer l’export. Gardez l’onglet ouvert pendant le calcul et téléchargez la vidéo avant de recharger la page ou de lancer un nouvel export. La durée du calcul dépend de votre appareil.

## Gratuit et libre d’utilisation

Créé initialement pour [Private Events](https://privateevents.fr/), le générateur est accessible gratuitement, sans compte. Vous pouvez diffuser les vidéos lors de vos événements, y compris ceux que vous organisez pour d’autres personnes.

Le formulaire et la vidéo restent sur votre appareil. Les réglages sont mémorisés dans le navigateur. La [page de confidentialité](https://animatedbackground.privateevents.fr/confidentialite/) détaille leur suppression et les données techniques de connexion et de licence.

## Démarrer avec Docker

```bash
docker compose up --build -d
```

Ouvrez [localhost:3000](http://localhost:3000/). Pour arrêter le site, lancez `docker compose down`.

Si le port 3000 est occupé, utilisez `ANIMATEDBACKGROUND_PORT=3002 docker compose up --build -d` et ouvrez [localhost:3002](http://localhost:3002/).

## Déploiement

Docker compile les sources avec Node.js, puis Nginx sert uniquement les fichiers statiques de `dist/`. Le conteneur fonctionne en lecture seule. La production nécessite HTTPS pour que le navigateur puisse utiliser WebCodecs.

La configuration fournie cible [animatedbackground.privateevents.fr](https://animatedbackground.privateevents.fr/). Le domaine doit pointer vers le VPS. Traefik doit pouvoir joindre le conteneur sur le port interne 8080 et disposer de l’entrée `websecure` et du résolveur `myresolver`.

```bash
docker compose -f docker-compose.prod.yml up --build -d
```

Pour un autre hébergement statique, publiez le contenu de `dist/` à la racine du domaine en conservant les sous-dossiers et les fichiers `index.html`.

## Développement

Avec Node.js 26 ou plus récent, installez les dépendances et démarrez Vite.

```bash
npm ci
npm run dev
```

- `npm test` vérifie la validation des formulaires, les animations, les boucles et les adaptations WebKit.
- `npm run build` vérifie les types et produit le site statique. `npm start` permet de tester cette version localement.
- `npm run assets:client` régénère les textures WebP et les images de l’oiseau avec FFmpeg. Ces ressources sont déjà incluses dans le dépôt.

Le lecteur et l’export partagent les mêmes compositions React et Remotion. Le navigateur réutilise les textes fixes en pleine résolution au centre de la boucle et recalcule les mouvements du décor à chaque image.

Pour Aquarelle, WebGL 2 applique les déformations et la diffusion de l’encre sur le processeur graphique. Si ce traitement est indisponible, l’export reprend le rendu SVG dans le navigateur. Les autres modèles dessinent leur décor SVG dans un canvas séparé, sauf sur WebKit qui conserve son traitement adapté à la mémoire disponible. Sur WebKit, certains décors sont calculés à demi-résolution. Le MP4 reste en Full HD à 30 images/s.

## Licences et crédits

L’autorisation d’utiliser le générateur et ses vidéos ne remplace pas les licences des composants du projet. Le moteur vidéo utilise [Remotion](https://www.remotion.dev/docs/license) ; les licences des polices sont fournies dans `public/fonts/`.

Réalisé avec ❤️ par [Arthur Mondon](https://mondon.pro/).
