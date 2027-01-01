<div align="center">

<p><a href="../README.md">English</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <b>Deutsch</b> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português (Brasil)</a> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="README.ru.md">Русский</a> · <a href="README.ar.md">العربية</a> · <a href="README.hi.md">हिन्दी</a> · <a href="README.zh-Hans.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**Das Musik-, Film- und Serienquiz fürs Wohnzimmer.**<br>
Ein Computer spielt die Ausschnitte ab, alle antworten auf ihrem Handy.

[![Version](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![Tests](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![Lizenz: MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS, Linux, Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[Installation](#install) · [So wird gespielt](#how-to-play) · [Konfiguration](#configuration) · [Fehlerbehebung](#troubleshooting) · [Entwicklung](#development) · [Rechtliches](#legal)

<img src="round.png" alt="Hauptbildschirm während einer Runde: Eine Kassette dreht sich, eines von drei Teams hat geantwortet" width="840">

</div>

> [!IMPORTANT]
> **Nur für den privaten Gebrauch.** Spielen Sie zu Hause, kostenlos, mit Familie und Freunden. Nicht in der Öffentlichkeit, in Lokalen, auf Veranstaltungen, in Streams oder zu Erwerbszwecken.
>
> **Deezer könnte seine öffentliche API** im Januar 2027 schließen. Songs und Filmmusik ließen sich dann nicht mehr abspielen. Einzelheiten zu beidem stehen unter [Rechtliches](#legal).

<a id="features"></a>

## Funktionen

- **9.867 Titel**: 6.221 Songs aus 16 Genres seit 1960, 1.360 Stücke Film- und Serienmusik, 1.543 Filmbilder und 743 Videoausschnitte. Etwa ein Viertel der Songs ist französisch.
- **Auf den Handys muss nichts installiert werden**, kein Konto: Wer mitspielt, scannt einen QR-Code.
- **In Teams oder einzeln**, bis zu 6 Teams oder 12 Personen.
- **Eingetippte Antworten**, bei denen Rechtschreibfehler verziehen werden, oder **Multiple Choice**.
- **Fünf Schwierigkeitsstufen**, von „Leicht“ bis „Von Geburt an mit Dauerbeschallung eingesperrt“.
- **Ihre Regeln**: Zeitraum, Genres, Anzahl der Runden, Länge der Ausschnitte und der Antwortzeit.
- **Zwölf Sprachen**: English, Français, Español, Deutsch, Italiano, Português (Brasil), Bahasa Indonesia, Русский, العربية, हिन्दी, 简体中文, 繁體中文. Jedes Gerät nutzt seine eigene. Filme und Serien laufen unter ihrem englischen Titel oder unter ihrem Originaltitel in der Sprache, in der sie gedreht wurden: Ein französischer Film behält auf einem auf Französisch eingestellten Gerät seinen französischen Titel.
- **Wer über 4G / 5G mitspielt**, kommt über eine temporäre Adresse dazu, die sich mit einem Passwort schützen lässt.
- **Steuerung per Tablet**, Liste früherer Spiele, Update-Angebot beim Start.

| Setup | Beitreten |
| --- | --- |
| <img src="setup.png" alt="Setup-Bildschirm: Teams, Genres, Zeitraum, Schwierigkeit"> | <img src="qr-codes.png" alt="Ein QR-Code pro Team"> |
| **Handys** | **Siegerehrung** |
| <img src="phones.png" alt="Links eingetippte Antworten, rechts Multiple Choice"> | <img src="podium.png" alt="Siegerpodest am Ende"> |

<a id="install"></a>

## Installation

Sie brauchen einen Computer, eine Internetverbindung und ein WLAN, das auch die Handys nutzen.

**macOS und Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 und 11**, in der PowerShell

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

Das Skript sagt, was es tun wird, und wartet auf Ihre Bestätigung. Es installiert:

| | macOS, Linux | Windows |
| --- | --- | --- |
| Das Spiel | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| Den Befehl `tubes` | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh), falls es fehlt: das Programm, das das Spiel ausführt | `~/.bun` | `%USERPROFILE%\.bun` |

Sie können die Skripte vorher lesen: [install.sh](../install.sh), [install.ps1](../install.ps1).

<a id="optional-programs"></a>

### Optionale Programme

Das Spiel funktioniert auch ohne sie. Installieren Sie sie und starten Sie das Spiel dann neu.

| | Film- und Serienausschnitte | Mitspielen über 4G / 5G |
| --- | --- | --- |
| Programm | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS, mit [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian, Ubuntu | `sudo apt install ffmpeg` | siehe Link |

<a id="how-to-play"></a>

## So wird gespielt

```bash
tubes
```

1. Der Hauptbildschirm öffnet sich im Browser. Zeigen Sie ihn möglichst auf dem Fernseher: Von dort kommt der Ton.
2. Wählen Sie Teams, Genres und Schwierigkeit und klicken Sie dann auf **Spiel erstellen**.
3. Jedes Team scannt seinen QR-Code. Falls der Computer fragt, ob eingehende Verbindungen angenommen werden sollen, sagen Sie Ja: Nur so kommen die Handys ins Spiel.
4. **Start**, zuhören, antworten. Interpret, Titel und Jahr bringen je einen Punkt. Gleichstand an der Spitze? Klicken Sie bei der Siegerehrung auf **Stechen**: Nur die gleichauf liegenden Personen oder Teams antworten, mit einem Versuch pro Runde, und wer zuerst den richtigen Titel sendet, gewinnt.

Lassen Sie das Terminalfenster beim Spielen offen: Wenn Sie es schließen, endet das Spiel.

| Befehl | |
| --- | --- |
| `tubes` | Spiel starten und Hauptbildschirm öffnen |
| `tubes update` | Neueste Version herunterladen |
| `tubes version` | Version anzeigen |
| `tubes help` | Befehle auflisten |

<a id="update"></a>

## Aktualisieren

Gibt es eine neue Version, meldet das Spiel das beim Start: Zum Installieren <kbd>U</kbd> eingeben und <kbd>Enter</kbd> drücken, zum Spielen einfach nur <kbd>Enter</kbd>. Die früheren Spiele bleiben erhalten. Schlägt der Download fehl, bleibt Ihre aktuelle Version unverändert.

<a id="uninstall"></a>

## Deinstallation

Löschen Sie den Spielordner und den Befehl `tubes`. Der Ordner enthält auch die früheren Spiele (`history.json`).

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

Unter Windows, in der PowerShell:

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## Konfiguration

Die meisten Einstellungen finden Sie auf dem Hauptbildschirm hinter dem Zahnradsymbol: Sprache, Zugriff über 4G / 5G, QR-Code für das WLAN, Steuerung mit einem anderen Gerät.

Den Rest decken einige Umgebungsvariablen ab:

| Variable | Standard | |
| --- | --- | --- |
| `PORT` | `80`, dann `8080` bis `8082` | Port des Spiels |
| `HOST` | alle Netzwerke | Adresse, auf der das Spiel lauscht. `127.0.0.1` sperrt die Handys aus. |
| `HISTORY` | `history.json`, im Spielordner | Datei der früheren Spiele |
| `NO_COLOR` | | Keine Farben im Terminal |

```bash
PORT=3000 tubes
```

> [!NOTE]
> Der Zugriff über 4G / 5G öffnet über Cloudflare eine temporäre Internetadresse, die mit dem Spiel geschlossen wird. Legen Sie ein Passwort fest: Ohne Passwort kann jeder beitreten, der die Adresse hat.

<a id="troubleshooting"></a>

## Fehlerbehebung

<details>
<summary><b>Ein Handy kann die Seite nicht öffnen</b></summary>

Prüfen Sie, ob es im selben WLAN wie der Computer ist und nicht in einem Gastnetzwerk, das Geräte oft voneinander trennt. Auch ein VPN auf dem Handy oder auf dem Computer kann die Verbindung blockieren. Funktioniert die Adresse mit der Endung `.local` nicht, nehmen Sie die darunter angezeigte mit Zahlen.
</details>

<details>
<summary><b>Die Adresse endet auf <code>:8080</code></b></summary>

Der übliche Port ist belegt oder reserviert. Alles funktioniert wie gewohnt, und die QR-Codes berücksichtigen das.
</details>

<details>
<summary><b>Ein Ausschnitt lädt nicht</b></summary>

Klicken Sie auf **Erneut laden**. Die Ausschnitte kommen während des Spiels aus dem Internet, prüfen Sie also die Verbindung. Mit **Runde überspringen** geht es weiter.

Fällt Deezer selbst aus, ersetzt **Ohne Deezer spielen** die Songs und die Filmmusik durch Filmbilder und Videoausschnitte, sofern **Filme & Serien** Teil des Spiels ist. Siehe auch [den Hinweis zu Deezer](#legal).
</details>

<details>
<summary><b>Es gibt keine Videoausschnitte</b></summary>

FFmpeg fehlt: siehe [Optionale Programme](#optional-programs).
</details>

<details>
<summary><b><code>tubes</code>: Befehl nicht gefunden</b></summary>

Öffnen Sie ein neues Terminalfenster. Falls das nicht reicht, fügen Sie `~/.local/bin` zu Ihrem `PATH` hinzu.
</details>

<a id="development"></a>

## Entwicklung

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

Keine Abhängigkeiten, kein Build-Schritt. `bun test` spielt in etwa einer Minute echte Partien durch und braucht Internet.

| | |
| --- | --- |
| `tubes.js` | Der Befehl `tubes`: Start und Aktualisierungen |
| `src/` | Der Server (Spiele, Ausschnitte, Handys) und die Regeln (Auslosen der Titel, Bewerten der Antworten, Multiple Choice) |
| `public/` | Die Seiten des Hauptbildschirms und der Handys |
| `lang/` | Eine Datei pro Sprache |
| `data/` | Der Katalog, ein Titel pro Zeile: Songs, Filmmusik, Filmbilder, Videoausschnitte |
| `data/titles.json` | Film- und Serientitel: Englisch, Originalsprache und die weiteren Namen, die als Antwort gelten |
| `tests/` | `bun test` |
| `catalogue/` | Die Python-Skripte, die den Katalog erstellt haben, und ihre von Hand geschriebenen Listen (`lists/`), zum Spielen nicht nötig |

<a id="contributing"></a>

### Mitmachen

- **Ein falsches Jahr, ein Titel im falschen Genre, eine richtige Antwort abgelehnt?** [Eröffnen Sie ein Issue](https://github.com/louislgtpro/tubes-et-bobines/issues).
- **Eine holprige Übersetzung?** Bearbeiten Sie die Datei in `lang/` oder das README in Ihrer Sprache in `docs/`. Die Übersetzungen wurden noch nicht von Muttersprachlern gegengelesen, Korrekturen sind also sehr willkommen.
- **Eine neue Sprache?** Kopieren Sie `lang/en.json`, übersetzen Sie die Datei, tragen Sie die Sprache in `public/i18n.js` ein, legen Sie eine Übersetzung dieses README in `docs/` ab und führen Sie dann `bun test tests/lang.test.js` aus.
- **Sonstiges Feedback?** Schreiben Sie an llegoutpro@gmail.com.

Die Änderungen jeder Version stehen in [CHANGELOG.md](../CHANGELOG.md).

<a id="legal"></a>

## Rechtliches

Dies ist eine Übersetzung: Im Zweifelsfall ist die [englische Fassung](../README.md#legal) maßgeblich.

**Der Code** steht unter der [MIT-Lizenz](../LICENSE). Diese Lizenz gilt für keinerlei Musik, Filme, Serien, Bilder oder Marken.

**Die Werke.** Dieses Repository enthält keine Audiodateien, keine Videos und keine Filmbilder. Während einer Partie ruft der Computer Vorschauen bei Deezer und Apple und Bilder bei TMDB ab. Sie gehören ihren Rechteinhabern. Das Projekt hat mit diesen Diensten keine Vereinbarung und räumt keine Rechte an deren Inhalten ein.

**Nur für den privaten Gebrauch.** Mit der Musik, den Ausschnitten und den Bildern, die es lädt, darf das Spiel nur privat gespielt werden: zu Hause, kostenlos, im Familien- und Freundeskreis. Jede Nutzung in der Öffentlichkeit, in Lokalen, auf Veranstaltungen, in Streams oder zu Erwerbszwecken ist ohne vorherige Zustimmung der Rechteinhaber untersagt. Die Nutzungsbedingungen von Deezer, Apple und TMDB gelten auch im privaten Rahmen. Wer das Spiel nutzt, ist selbst dafür verantwortlich, sie einzuhalten.

> [!IMPORTANT]
> Im Dezember 2026 [schrieb Deezer in einer Antwort in seinem Forum](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699), dass der Zugang zu seiner öffentlichen API ohne Anmeldung im Januar 2027 enden werde. Die Antwort wurde inzwischen umgeschrieben: Nun heißt es, [Deezer prüfe den Zeitplan](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699). Weder die Schließung noch ein Datum ist bestätigt. Songs und Filmmusik, etwa drei Viertel des Katalogs, stammen von dort und können ohne Vorankündigung ausfallen. Filmbilder und Videoausschnitte sind davon nicht betroffen. Sollte Deezer diesen Zugang schließen, wird eine andere Musikquelle gesucht.

**Datenschutz.** Vornamen, Antworten und Punktestände bleiben auf dem eigenen Computer. Während einer Partie erhalten Deezer, Apple und TMDB Anfragen und damit die IP-Adresse des Internetanschlusses. Beim Start fragt das Spiel bei GitHub nach, ob es eine neue Version gibt. Ist der Zugriff über 4G / 5G eingeschaltet, läuft der Datenverkehr aller, die ihn nutzen, über Cloudflare.

**Quellen**

- Filmbilder: <a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>. <span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- Song-Hörproben und Albumcover: [Deezer](https://www.deezer.com). Vorschauen zu Filmen und Serien: <span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- Titel, Erscheinungsdaten und Mitwirkende: [Wikidata](https://www.wikidata.org) und [MusicBrainz](https://musicbrainz.org), gemeinfrei (CC0). Film- und Serientitel in Spanien und Brasilien: [spanische](https://es.wikipedia.org) und [portugiesische](https://pt.wikipedia.org) Wikipedia ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
- Schriftart: [Jost](https://indestructibletype.com/Jost.html), [SIL Open Font License](../public/jost-OFL.txt).

Tubes & Bobines ist ein unabhängiges Projekt und steht mit keinem der genannten Unternehmen in Verbindung. Die vollständigen Hinweise stehen im Spiel, unten links auf dem Hauptbildschirm.
