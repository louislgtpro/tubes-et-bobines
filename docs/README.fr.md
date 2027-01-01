<div align="center">

<p><a href="../README.md">English</a> · <b>Français</b> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português (Brasil)</a> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="README.ru.md">Русский</a> · <a href="README.ar.md">العربية</a> · <a href="README.hi.md">हिन्दी</a> · <a href="README.zh-Hans.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**Le quiz musique, films et séries pour votre salon.**<br>
Un ordinateur diffuse les extraits, chacun répond sur son téléphone.

[![Version](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![Tests](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![Licence : MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS, Linux, Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[Installation](#install) · [Comment jouer](#how-to-play) · [Configuration](#configuration) · [Dépannage](#troubleshooting) · [Développement](#development) · [Mentions légales](#legal)

<img src="round.png" alt="Écran maître pendant une manche : une cassette tourne, une équipe sur trois a répondu" width="840">

</div>

> [!IMPORTANT]
> **Usage privé uniquement.** Jouez à la maison, gratuitement, en famille ou entre amis. Pas en public, ni dans un établissement, lors d'un événement, en diffusion en direct ou dans un but lucratif.
>
> **Deezer pourrait fermer son API publique** en janvier 2027. Les chansons et les musiques de films ne pourraient alors plus être diffusées. Les détails sur ces deux points figurent dans les [Mentions légales](#legal).

<a id="features"></a>

## Fonctionnalités

- **9 867 titres** : 6 221 chansons dans 16 styles depuis 1960, 1 360 musiques de films et de séries, 1 543 images de films et 743 extraits vidéo. Environ un quart des chansons sont françaises.
- **Rien à installer sur les téléphones**, aucun compte : les joueurs scannent un QR code.
- **En équipes ou en joueurs individuels**, jusqu'à 6 équipes ou 12 joueurs.
- **Réponses à écrire**, avec une tolérance pour les fautes d'orthographe, ou **choix multiples**.
- **Cinq niveaux de difficulté**, de « Facile » à « Enfermé à écouter de la musique h24 depuis la naissance ».
- **Vos règles** : période, styles, nombre de manches, durée des extraits et du temps de réponse.
- **Douze langues** : English, Français, Español, Deutsch, Italiano, Português (Brasil), Bahasa Indonesia, Русский, العربية, हिन्दी, 简体中文, 繁體中文. Chaque appareil suit la sienne. Les films et les séries portent leur titre anglais, ou leur titre original dans la langue dans laquelle ils ont été tournés : un film français garde son titre français sur un appareil réglé en français.
- **Les joueurs en 4G / 5G** peuvent rejoindre la partie grâce à une adresse temporaire, qui peut être protégée par un mot de passe.
- **Pilotage depuis une tablette**, parties précédentes, mises à jour proposées au démarrage.

| Préparation | Rejoindre |
| --- | --- |
| <img src="setup.png" alt="Écran de préparation : équipes, styles, période, difficulté"> | <img src="qr-codes.png" alt="Un QR code par équipe"> |
| **Téléphones** | **Podium** |
| <img src="phones.png" alt="Réponses à écrire à gauche, choix multiples à droite"> | <img src="podium.png" alt="Podium final"> |

<a id="install"></a>

## Installation

Il vous faut un ordinateur, une connexion Internet et un réseau Wi-Fi partagé avec les téléphones.

**macOS et Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 et 11**, dans PowerShell

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

Le script annonce ce qu'il va faire et attend votre accord. Il installe :

| | macOS, Linux | Windows |
| --- | --- | --- |
| Le jeu | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| La commande `tubes` | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh), s'il manque : le programme qui fait tourner le jeu | `~/.bun` | `%USERPROFILE%\.bun` |

Vous pouvez d'abord lire les scripts : [install.sh](../install.sh), [install.ps1](../install.ps1).

<a id="optional-programs"></a>

### Programmes facultatifs

Le jeu fonctionne sans eux. Installez-les, puis relancez le jeu.

| | Extraits vidéo de films et de séries | Joueurs en 4G / 5G |
| --- | --- | --- |
| Programme | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS, avec [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian, Ubuntu | `sudo apt install ffmpeg` | voir le lien |

<a id="how-to-play"></a>

## Comment jouer

```bash
tubes
```

1. L'écran maître s'ouvre dans votre navigateur. Mettez-le sur la télé si vous pouvez : c'est de là que vient le son.
2. Choisissez les équipes, les styles et la difficulté, puis **Créer la partie**.
3. Chaque équipe scanne son QR code. Si votre ordinateur demande s'il faut accepter les connexions entrantes, répondez oui : c'est ce qui laisse entrer les téléphones.
4. **Commencer**, écouter, répondre. L'artiste, le titre et l'année valent un point chacun. Égalité pour la première place ? Sur le podium, cliquez sur **Départage** : seuls les joueurs ou équipes à égalité répondent, avec un seul essai par manche, et le premier bon titre envoyé gagne.

Gardez la fenêtre du terminal ouverte pendant la partie : la fermer arrête le jeu.

| Commande | |
| --- | --- |
| `tubes` | Lancer le jeu et ouvrir l'écran maître |
| `tubes update` | Télécharger la dernière version |
| `tubes version` | Afficher la version |
| `tubes help` | Lister les commandes |

<a id="update"></a>

## Mise à jour

Quand une nouvelle version existe, le jeu le signale au démarrage : tapez <kbd>U</kbd> puis <kbd>Entrée</kbd> pour l'installer, ou seulement <kbd>Entrée</kbd> pour jouer. Vos parties précédentes sont conservées. Si le téléchargement échoue, votre version actuelle reste en place.

<a id="uninstall"></a>

## Désinstallation

Supprimez le dossier du jeu et la commande `tubes`. Le dossier contient aussi vos parties précédentes (`history.json`).

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

Sous Windows, dans PowerShell :

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## Configuration

La plupart des réglages se trouvent sur l'écran maître, derrière l'icône en forme d'engrenage : langue, accès en 4G / 5G, QR code du Wi-Fi, pilotage depuis un autre appareil.

Quelques variables d'environnement couvrent le reste :

| Variable | Par défaut | |
| --- | --- | --- |
| `PORT` | `80`, puis `8080` à `8082` | Port du jeu |
| `HOST` | tous les réseaux | Adresse sur laquelle le jeu écoute. `127.0.0.1` laisse les téléphones dehors. |
| `HISTORY` | `history.json`, dans le dossier du jeu | Fichier des parties précédentes |
| `NO_COLOR` | | Pas de couleurs dans le terminal |

```bash
PORT=3000 tubes
```

> [!NOTE]
> L'accès en 4G / 5G ouvre une adresse Internet temporaire via Cloudflare, fermée en même temps que le jeu. Définissez un mot de passe : sans lui, toute personne qui a l'adresse peut rejoindre la partie.

<a id="troubleshooting"></a>

## Dépannage

<details>
<summary><b>Un téléphone n'arrive pas à ouvrir la page</b></summary>

Vérifiez qu'il est sur le même Wi-Fi que l'ordinateur, et pas sur un réseau « invité », qui isole souvent les appareils. Un VPN sur le téléphone ou sur l'ordinateur peut aussi bloquer la connexion. Si l'adresse qui se termine par `.local` ne marche pas, utilisez celle avec des chiffres affichée en dessous.
</details>

<details>
<summary><b>L'adresse se termine par <code>:8080</code></b></summary>

Le port habituel est déjà pris ou réservé. Tout fonctionne pareil, et les QR codes en tiennent compte.
</details>

<details>
<summary><b>Un extrait ne se charge pas</b></summary>

Cliquez sur **Réessayer**. Les extraits arrivent d'Internet pendant la partie, vérifiez donc la connexion. **Passer cette manche** permet de continuer.

Si c'est Deezer qui est en panne, **Jouer sans Deezer** remplace les chansons et les musiques de films par des images de films et des extraits vidéo, à condition que le style **Films et séries** soit sélectionné pour la partie. Voir aussi [la remarque sur Deezer](#legal).
</details>

<details>
<summary><b>Il n'y a pas d'extraits vidéo</b></summary>

Il manque FFmpeg : voir [Programmes facultatifs](#optional-programs).
</details>

<details>
<summary><b><code>tubes</code> : commande introuvable</b></summary>

Ouvrez une nouvelle fenêtre de terminal. Si cela ne suffit pas, ajoutez `~/.local/bin` à votre `PATH`.
</details>

<a id="development"></a>

## Développement

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

Aucune dépendance, rien à compiler. `bun test` joue de vraies parties en une minute environ et a besoin d'Internet.

| | |
| --- | --- |
| `tubes.js` | La commande `tubes` : démarrage et mises à jour |
| `src/` | Le serveur (parties, extraits, téléphones) et les règles (tirage des titres, correction des réponses, choix multiples) |
| `public/` | Les pages de l'écran maître et des téléphones |
| `lang/` | Un fichier par langue |
| `data/` | Le catalogue, un titre par ligne : chansons, musiques de films, images de films, extraits vidéo |
| `data/titles.json` | Titres des films et des séries : anglais, langue originale et autres noms acceptés comme réponses |
| `tests/` | `bun test` |
| `catalogue/` | Les scripts Python qui ont construit le catalogue et leurs listes écrites à la main (`lists/`), inutiles pour jouer |

<a id="contributing"></a>

### Contribuer

- **Une année fausse, un titre dans le mauvais style, une bonne réponse refusée ?** [Ouvrez un ticket](https://github.com/louislgtpro/tubes-et-bobines/issues).
- **Une traduction maladroite ?** Modifiez le fichier dans `lang/`, ou le README de votre langue dans `docs/`. Les traductions n'ont pas encore été relues par des locuteurs natifs, les corrections sont donc les bienvenues.
- **Une nouvelle langue ?** Copiez `lang/en.json`, traduisez-le, ajoutez la langue à `public/i18n.js`, traduisez ce README dans `docs/`, puis lancez `bun test tests/lang.test.js`.
- **Un autre retour ?** Écrivez à llegoutpro@gmail.com.

Les changements de chaque version sont listés dans [CHANGELOG.md](../CHANGELOG.md).

<a id="legal"></a>

## Mentions légales

Ceci est une traduction : en cas de doute, la [version anglaise](../README.md#legal) fait foi.

**Le code** est sous [licence MIT](../LICENSE). Cette licence ne couvre aucune musique, aucun film, aucune série, aucune image ni aucune marque.

**Les œuvres.** Ce dépôt ne contient aucun son, aucune vidéo et aucune image de film. Pendant une partie, l'ordinateur demande des extraits à Deezer et Apple, et des images à TMDB. Ces contenus appartiennent à leurs titulaires de droits. Le projet n'a conclu aucun accord avec ces services et ne cède aucun droit sur leurs contenus.

**Usage privé uniquement.** Avec les musiques, extraits et images qu'il charge, le jeu ne doit être utilisé que dans un cadre privé : à la maison, gratuitement, en famille ou entre amis. Tout usage en public, dans un établissement, lors d'un événement, en diffusion en direct ou dans un but lucratif est interdit sans l'autorisation préalable des titulaires de droits. Les conditions d'utilisation de Deezer, d'Apple et de TMDB s'appliquent à vous, même dans un cadre privé, et il vous appartient de les respecter.

> [!IMPORTANT]
> En décembre 2026, Deezer [a écrit, dans une réponse sur son forum](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699), que l'accès sans identification à son API publique prendrait fin en janvier 2027. Cette réponse a depuis été réécrite : elle indique désormais que [Deezer réexamine le calendrier](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699). Ni la fermeture ni une date ne sont confirmées. Les chansons et les musiques de films, environ les trois quarts du catalogue, viennent de Deezer et peuvent cesser de fonctionner sans préavis. Les images de films et les extraits vidéo n'en dépendent pas. Si Deezer ferme cet accès, une autre source de musique sera recherchée.

**Données personnelles.** Les prénoms, les réponses et les scores restent sur votre ordinateur. Pendant une partie, Deezer, Apple et TMDB reçoivent des requêtes, et donc votre adresse IP. Au démarrage, le jeu demande à GitHub s'il existe une nouvelle version. Si vous ouvrez l'accès 4G / 5G, les échanges des joueurs qui l'utilisent passent par Cloudflare.

**Crédits**

- Images de films : <a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>. <span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- Extraits des chansons et pochettes d'albums : [Deezer](https://www.deezer.com). Extraits de films et de séries : <span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- Titres, dates et génériques : [Wikidata](https://www.wikidata.org) et [MusicBrainz](https://musicbrainz.org), domaine public (CC0). Titres de sortie en Espagne et au Brésil : Wikipédia [en espagnol](https://es.wikipedia.org) et [en portugais](https://pt.wikipedia.org) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
- Police de caractères : [Jost](https://indestructibletype.com/Jost.html), [licence SIL Open Font](../public/jost-OFL.txt).

Tubes & Bobines est un projet indépendant, sans affiliation avec aucune des sociétés citées. Les mentions complètes se trouvent dans le jeu, en bas à gauche de l'écran maître.
