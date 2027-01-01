<div align="center">

<p><b>English</b> · <a href="docs/README.fr.md">Français</a> · <a href="docs/README.es.md">Español</a> · <a href="docs/README.de.md">Deutsch</a> · <a href="docs/README.it.md">Italiano</a> · <a href="docs/README.pt-BR.md">Português (Brasil)</a> · <a href="docs/README.id.md">Bahasa Indonesia</a> · <a href="docs/README.ru.md">Русский</a> · <a href="docs/README.ar.md">العربية</a> · <a href="docs/README.hi.md">हिन्दी</a> · <a href="docs/README.zh-Hans.md">简体中文</a> · <a href="docs/README.zh-Hant.md">繁體中文</a></p>

<img src="docs/logo.svg" alt="" width="180">

# Tubes & Bobines

**The music, film and TV quiz for your living room.**<br>
One computer plays the clips, everyone answers on their phone.

[![Release](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![Tests](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](LICENSE)
![macOS, Linux, Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[Install](#install) · [How to play](#how-to-play) · [Configuration](#configuration) · [Troubleshooting](#troubleshooting) · [Development](#development) · [Legal](#legal)

<img src="docs/round.png" alt="Main screen during a round: a cassette turns, one team out of three has answered" width="840">

</div>

> [!IMPORTANT]
> **Private use only.** Play at home, free of charge, with family and friends. Not in public, in a venue, at an event, in a stream or for profit.
>
> **Deezer may close its public API** in January 2027. Songs and film music would then stop playing. Details for both are under [Legal](#legal).

## Features

- **9,867 titles**: 6,221 songs in 16 genres since 1960, 1,360 pieces of film and TV music, 1,543 film images and 743 video clips. About a quarter of the songs are French.
- **Nothing to install on the phones**, no account: players scan a QR code.
- **Teams or individual players**, up to 6 teams or 12 players.
- **Typed answers**, with tolerance for spelling mistakes, or **multiple choice**.
- **Five difficulty levels**, from "Easy" to "Locked in a room with music on 24/7 since birth".
- **Your rules**: years, genres, number of rounds, length of the clips and of the answering time.
- **Twelve languages**: English, Français, Español, Deutsch, Italiano, Português (Brasil), Bahasa Indonesia, Русский, العربية, हिन्दी, 简体中文, 繁體中文. Each device follows its own. Films and series go by their English title, or by their original title in the language they were made in: a French film keeps its French title on a device set to French.
- **Players on 4G / 5G** can join through a temporary address, which you can protect with a password.
- **Control from a tablet**, past games, updates offered at startup.

| Setup | Joining |
| --- | --- |
| <img src="docs/setup.png" alt="Setup screen: teams, genres, years, difficulty"> | <img src="docs/qr-codes.png" alt="One QR code per team"> |
| **Phones** | **Podium** |
| <img src="docs/phones.png" alt="Typed answers on the left, multiple choice on the right"> | <img src="docs/podium.png" alt="Final podium"> |

## Install

You need a computer, an Internet connection, and a Wi-Fi network shared with the phones.

**macOS and Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 and 11**, in PowerShell

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

The script says what it is going to do and waits for your go-ahead. It installs:

| | macOS, Linux | Windows |
| --- | --- | --- |
| The game | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| The `tubes` command | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh), if it is missing: the program that runs the game | `~/.bun` | `%USERPROFILE%\.bun` |

You can read the scripts first: [install.sh](install.sh), [install.ps1](install.ps1).

### Optional programs

The game works without them. Install them, then restart the game.

| | Film and TV clips | Players on 4G / 5G |
| --- | --- | --- |
| Program | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS, with [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian, Ubuntu | `sudo apt install ffmpeg` | see the link |

## How to play

```bash
tubes
```

1. The main screen opens in your browser. Put it on the TV if you can: the sound comes from there.
2. Choose teams, genres and difficulty, then **Create the game**.
3. Each team scans its QR code. If your computer asks whether to accept incoming connections, say yes: that is what lets the phones in.
4. **Start**, listen, answer. Artist, title and year are worth one point each. A tie for first place? Press **Tie-break** on the podium: only the tied players or teams answer, with one try per round, and the first to send the right title wins.

Keep the terminal window open while you play: closing it stops the game.

| Command | |
| --- | --- |
| `tubes` | Start the game and open the main screen |
| `tubes update` | Download the latest version |
| `tubes version` | Show the version |
| `tubes help` | List the commands |

## Update

When a new version exists, the game says so as it starts: type <kbd>U</kbd> then <kbd>Enter</kbd> to install it, or just <kbd>Enter</kbd> to play. Your past games are kept. If the download fails, your current version stays in place.

## Uninstall

Delete the game folder and the `tubes` command. The folder also contains your past games (`history.json`).

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

On Windows, in PowerShell:

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

## Configuration

Most settings are on the main screen, behind the gear icon: language, 4G / 5G access, Wi-Fi QR code, control from another device.

A few environment variables cover the rest:

| Variable | Default | |
| --- | --- | --- |
| `PORT` | `80`, then `8080` to `8082` | Port of the game |
| `HOST` | every network | Address the game listens on. `127.0.0.1` keeps the phones out. |
| `HISTORY` | `history.json`, in the game folder | File of the past games |
| `NO_COLOR` | | No colours in the terminal |

```bash
PORT=3000 tubes
```

> [!NOTE]
> 4G / 5G access opens a temporary Internet address through Cloudflare, closed with the game. Set a password: without one, anyone who has the address can join.

## Troubleshooting

<details>
<summary><b>A phone cannot open the page</b></summary>

Check that it is on the same Wi-Fi as the computer, and not on a "guest" network, which often keeps devices apart. A VPN on the phone or on the computer can also block the connection. If the address ending in `.local` does not work, use the one with numbers shown below it.
</details>

<details>
<summary><b>The address ends with <code>:8080</code></b></summary>

The usual port is taken or reserved. Everything works the same, and the QR codes take it into account.
</details>

<details>
<summary><b>A clip does not load</b></summary>

Click **Try again**. Clips come from the Internet during the game, so check the connection. **Skip this round** moves on.

If Deezer itself fails, **Play without Deezer** replaces songs and film music with film images and video clips, as long as **Film & TV** is part of the game. See also [the note about Deezer](#legal).
</details>

<details>
<summary><b>There are no video clips</b></summary>

FFmpeg is missing: see [Optional programs](#optional-programs).
</details>

<details>
<summary><b><code>tubes</code>: command not found</b></summary>

Open a new terminal window. If that is not enough, add `~/.local/bin` to your `PATH`.
</details>

## Development

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

No dependency, nothing to build. `bun test` plays real games in about a minute and needs the Internet.

| | |
| --- | --- |
| `tubes.js` | The `tubes` command: startup and updates |
| `src/` | The server (games, clips, phones) and the rules (drawing titles, marking answers, multiple choice) |
| `public/` | The pages of the main screen and of the phones |
| `lang/` | One file per language |
| `data/` | The catalogue, one title per line: songs, film music, film images, video clips |
| `data/titles.json` | Film and series titles: English, original language, and the other names accepted as answers |
| `tests/` | `bun test` |
| `catalogue/` | The Python scripts that built the catalogue and their hand-written lists (`lists/`), not needed to play |

### Contributing

- **A wrong year, a title in the wrong genre, a correct answer refused?** [Open an issue](https://github.com/louislgtpro/tubes-et-bobines/issues).
- **A clumsy translation?** Edit the file in `lang/`, or the README in your language in `docs/`. The translations have not been proofread by native speakers yet, so corrections are very welcome.
- **A new language?** Copy `lang/en.json`, translate it, add the language to `public/i18n.js`, translate this README into `docs/`, then run `bun test tests/lang.test.js`.
- **Any other feedback?** Write to llegoutpro@gmail.com.

Changes in each version are listed in [CHANGELOG.md](CHANGELOG.md).

## Legal

**The code** is under the [MIT License](LICENSE). That licence does not cover any music, film, series, image or trademark.

**The works.** This repository contains no audio, no video and no film image. During a game, the computer requests previews from Deezer and Apple and images from TMDB. They belong to their rights holders. The project has no agreement with these services and grants no rights over their content.

**Private use only.** With the music, clips and images it loads, the game must only be played in private: at home, free of charge, among family and friends. Any use in public, in a venue, at an event, in a stream or for profit is prohibited without the prior permission of the rights holders. The terms of Deezer, Apple and TMDB apply to you even in private, and you are responsible for complying with them.

> [!IMPORTANT]
> In December 2026, Deezer [wrote in a reply on its forum](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699) that access to its public API without signing in would end in January 2027. That reply has since been rewritten: it now says that [Deezer is reviewing the timeline](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699). Neither the closure nor a date is confirmed. Songs and film music, about three quarters of the catalogue, come from there and may stop playing without notice. Film images and video clips do not depend on it. If Deezer closes this access, another source of music will be looked for.

**Privacy.** First names, answers and scores stay on your computer. During a game, Deezer, Apple and TMDB receive requests, and therefore your IP address. At startup, the game asks GitHub whether a new version exists. If you turn on 4G / 5G access, the traffic of the players who use it goes through Cloudflare.

**Credits**

- Film images: <a href="https://www.themoviedb.org"><img src="public/tmdb.svg" alt="TMDB" height="12"></a>. This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.
- Song previews and album covers: [Deezer](https://www.deezer.com). Film and TV previews: provided courtesy of iTunes.
- Titles, dates and credits: [Wikidata](https://www.wikidata.org) and [MusicBrainz](https://musicbrainz.org), public domain (CC0). Release titles in Spain and Brazil: [Spanish](https://es.wikipedia.org) and [Portuguese](https://pt.wikipedia.org) Wikipedia ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
- Typeface: [Jost](https://indestructibletype.com/Jost.html), [SIL Open Font License](public/jost-OFL.txt).

Tubes & Bobines is an independent project, not affiliated with any of the companies mentioned. The full notices are in the game, at the bottom left of the main screen.
