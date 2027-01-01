<div align="center">

<p><a href="../README.md">English</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <b>Italiano</b> · <a href="README.pt-BR.md">Português (Brasil)</a> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="README.ru.md">Русский</a> · <a href="README.ar.md">العربية</a> · <a href="README.hi.md">हिन्दी</a> · <a href="README.zh-Hans.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**Il quiz su musica, film e TV per il salotto di casa.**<br>
Un computer riproduce le clip, ognuno risponde dal proprio telefono.

[![Versione](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![Test](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![Licenza: MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS, Linux, Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[Installazione](#install) · [Come si gioca](#how-to-play) · [Configurazione](#configuration) · [Risoluzione dei problemi](#troubleshooting) · [Sviluppo](#development) · [Note legali](#legal)

<img src="round.png" alt="Schermo principale durante una manche: una musicassetta gira, ha risposto una squadra su tre" width="840">

</div>

> [!IMPORTANT]
> **Solo per uso privato.** Si gioca a casa, gratuitamente, in famiglia e tra amici. Non in pubblico, in un locale, durante un evento, in streaming o a scopo di lucro.
>
> **Deezer potrebbe chiudere la sua API pubblica** a gennaio 2027. In tal caso le canzoni e le musiche da film non si potrebbero più riprodurre. I dettagli su entrambi i punti si trovano nelle [Note legali](#legal).

<a id="features"></a>

## Funzionalità

- **9867 titoli**: 6221 canzoni di 16 generi dal 1960, 1360 musiche di film e serie TV, 1543 immagini di film e 743 clip video. Circa un quarto delle canzoni è francese.
- **Niente da installare sui telefoni**, nessun account: basta inquadrare un codice QR.
- **A squadre o individuale**, fino a 6 squadre o 12 partecipanti.
- **Risposta scritta**, con tolleranza per gli errori di ortografia, oppure **risposta multipla**.
- **Cinque livelli di difficoltà**, da «Facile» a «Sotto chiave con musica 24 ore su 24 fin dalla culla».
- **Regole su misura**: anni, generi, numero di manche, durata delle clip e del tempo per rispondere.
- **Dodici lingue**: English, Français, Español, Deutsch, Italiano, Português (Brasil), Bahasa Indonesia, Русский, العربية, हिन्दी, 简体中文, 繁體中文. Ogni dispositivo usa la propria. Film e serie compaiono con il titolo inglese, oppure con il titolo originale nella lingua in cui sono stati girati: un film francese mantiene il titolo francese su un dispositivo impostato in francese.
- **Chi è in 4G / 5G** può partecipare tramite un indirizzo temporaneo, che si può proteggere con una password.
- **Controllo da un tablet**, cronologia delle partite, aggiornamenti proposti all'avvio.

| Opzioni | Partecipazione |
| --- | --- |
| <img src="setup.png" alt="Schermata delle opzioni: squadre, generi, periodo, difficoltà"> | <img src="qr-codes.png" alt="Un codice QR per squadra"> |
| **Telefoni** | **Podio** |
| <img src="phones.png" alt="Risposta scritta a sinistra, risposta multipla a destra"> | <img src="podium.png" alt="Podio finale"> |

<a id="install"></a>

## Installazione

Servono un computer, una connessione a Internet e una rete Wi-Fi condivisa con i telefoni.

**macOS e Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 e 11**, in PowerShell

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

Lo script dice cosa sta per fare e aspetta il via libera. Installa:

| | macOS, Linux | Windows |
| --- | --- | --- |
| Il gioco | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| Il comando `tubes` | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh), se manca: il programma che esegue il gioco | `~/.bun` | `%USERPROFILE%\.bun` |

Può prima leggere gli script: [install.sh](../install.sh), [install.ps1](../install.ps1).

<a id="optional-programs"></a>

### Programmi facoltativi

Il gioco funziona anche senza. Li installi, poi riavvii il gioco.

| | Clip di film e serie TV | Partecipanti in 4G / 5G |
| --- | --- | --- |
| Programma | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS, con [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian, Ubuntu | `sudo apt install ffmpeg` | veda il link |

<a id="how-to-play"></a>

## Come si gioca

```bash
tubes
```

1. Lo schermo principale si apre nel browser. Se può, lo metta sulla TV: l'audio esce da lì.
2. Scelga squadre, generi e difficoltà, poi prema **Creare partita**.
3. Ogni squadra inquadra il proprio codice QR. Se il computer chiede se accettare le connessioni in entrata, risponda di sì: è ciò che fa entrare i telefoni.
4. Prema **Iniziare**, ascolti, risponda. Artista, titolo e anno valgono un punto ciascuno. Parità al primo posto? Faccia clic su **Spareggio** sul podio: rispondono solo i partecipanti o le squadre a pari merito, con un solo tentativo per manche, e vince chi invia per primo il titolo giusto.

Tenga aperta la finestra del terminale mentre gioca: se la chiude, il gioco si ferma.

| Comando | |
| --- | --- |
| `tubes` | Avvia il gioco e apre lo schermo principale |
| `tubes update` | Scarica l'ultima versione |
| `tubes version` | Mostra la versione |
| `tubes help` | Elenca i comandi |

<a id="update"></a>

## Aggiornamento

Quando esce una nuova versione, il gioco lo segnala all'avvio: digiti <kbd>U</kbd> e prema <kbd>Invio</kbd> per installarla, oppure prema solo <kbd>Invio</kbd> per giocare. Le partite passate vengono conservate. Se il download non riesce, la versione attuale resta al suo posto.

<a id="uninstall"></a>

## Disinstallazione

Elimini la cartella del gioco e il comando `tubes`. La cartella contiene anche le partite passate (`history.json`).

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

Su Windows, in PowerShell:

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## Configurazione

La maggior parte delle impostazioni si apre dall'icona a ingranaggio dello schermo principale: lingua, accesso in 4G / 5G, codice QR del Wi-Fi, controllo da un altro dispositivo.

Per il resto bastano poche variabili d'ambiente:

| Variabile | Valore predefinito | |
| --- | --- | --- |
| `PORT` | `80`, poi da `8080` a `8082` | Porta del gioco |
| `HOST` | tutte le reti | Indirizzo su cui il gioco è in ascolto. `127.0.0.1` tiene fuori i telefoni. |
| `HISTORY` | `history.json`, nella cartella del gioco | File delle partite passate |
| `NO_COLOR` | | Nessun colore nel terminale |

```bash
PORT=3000 tubes
```

> [!NOTE]
> L'accesso in 4G / 5G apre un indirizzo Internet temporaneo tramite Cloudflare, che si chiude insieme al gioco. Imposti una password: senza, chiunque abbia l'indirizzo può partecipare.

<a id="troubleshooting"></a>

## Risoluzione dei problemi

<details>
<summary><b>Un telefono non riesce ad aprire la pagina</b></summary>

Controlli che sia sulla stessa rete Wi-Fi del computer e non su una rete «ospiti», che spesso tiene i dispositivi isolati. Anche una VPN sul telefono o sul computer può bloccare la connessione. Se l'indirizzo che termina in `.local` non funziona, usi quello numerico mostrato sotto.
</details>

<details>
<summary><b>L'indirizzo termina con <code>:8080</code></b></summary>

La porta abituale è occupata o riservata. Tutto funziona allo stesso modo e i codici QR ne tengono conto.
</details>

<details>
<summary><b>Una clip non si carica</b></summary>

Faccia clic su **Riprovare**. Le clip arrivano da Internet durante la partita, quindi controlli la connessione. **Saltare questa manche** permette di andare avanti.

Se è Deezer a non funzionare, **Giocare senza Deezer** sostituisce le canzoni e le musiche da film con immagini di film e clip video, a condizione che **Film e TV** faccia parte della partita. Veda anche [la nota su Deezer](#legal).
</details>

<details>
<summary><b>Non ci sono clip video</b></summary>

Manca FFmpeg: veda [Programmi facoltativi](#optional-programs).
</details>

<details>
<summary><b><code>tubes</code>: comando non trovato</b></summary>

Apra una nuova finestra del terminale. Se non basta, aggiunga `~/.local/bin` al `PATH`.
</details>

<a id="development"></a>

## Sviluppo

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

Nessuna dipendenza, niente da compilare. `bun test` gioca partite vere in circa un minuto e ha bisogno di Internet.

| | |
| --- | --- |
| `tubes.js` | Il comando `tubes`: avvio e aggiornamenti |
| `src/` | Il server (partite, clip, telefoni) e le regole (estrazione dei titoli, correzione delle risposte, risposta multipla) |
| `public/` | Le pagine dello schermo principale e dei telefoni |
| `lang/` | Un file per lingua |
| `data/` | Il catalogo, un titolo per riga: canzoni, musiche da film, immagini di film, clip video |
| `data/titles.json` | Titoli di film e serie TV: in inglese e in lingua originale, più gli altri nomi accettati come risposta |
| `tests/` | `bun test` |
| `catalogue/` | Gli script Python che hanno costruito il catalogo e i relativi elenchi scritti a mano (`lists/`), non necessari per giocare |

<a id="contributing"></a>

### Contribuire

- **Un anno sbagliato, un titolo nel genere sbagliato, una risposta corretta rifiutata?** [Apra una segnalazione](https://github.com/louislgtpro/tubes-et-bobines/issues).
- **Una traduzione poco riuscita?** Modifichi il file in `lang/`, oppure il README nella sua lingua in `docs/`. Le traduzioni non sono ancora state rilette da madrelingua, quindi le correzioni sono molto gradite.
- **Una nuova lingua?** Copi `lang/en.json`, lo traduca, aggiunga la lingua a `public/i18n.js`, traduca questo README in `docs/`, poi esegua `bun test tests/lang.test.js`.
- **Altri commenti o suggerimenti?** Scriva a llegoutpro@gmail.com.

Le modifiche di ogni versione sono elencate in [CHANGELOG.md](../CHANGELOG.md).

<a id="legal"></a>

## Note legali

Questa è una traduzione: in caso di dubbio, prevale la [versione inglese](../README.md#legal).

**Il codice** è rilasciato con [licenza MIT](../LICENSE). Tale licenza non copre né musiche, né film, né serie, né immagini, né marchi.

**Le opere.** Questo repository non contiene alcun audio, alcun video né alcuna immagine di film. Durante una partita, il computer richiede anteprime a Deezer e Apple e immagini a TMDB. Questi contenuti appartengono ai rispettivi titolari dei diritti. Il progetto non ha alcun accordo con questi servizi e non concede alcun diritto sui loro contenuti.

**Solo per uso privato.** Con la musica, gli estratti e le immagini che carica, il gioco va usato solo in privato: a casa, gratuitamente, in famiglia e tra amici. Qualsiasi uso in pubblico, in un locale, durante un evento, in streaming o a scopo di lucro è vietato senza la previa autorizzazione dei titolari dei diritti. Le condizioni d'uso di Deezer, Apple e TMDB si applicano a lei anche in privato ed è sua responsabilità rispettarle.

> [!IMPORTANT]
> Nel dicembre 2026 Deezer [ha scritto in una risposta sul suo forum](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699) che l'accesso senza autenticazione alla sua API pubblica sarebbe terminato a gennaio 2027. La risposta è stata poi riscritta: ora dice che [Deezer sta rivedendo il calendario](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699). Non sono confermate né la chiusura né una data. Le canzoni e le musiche da film, circa tre quarti del catalogo, provengono da Deezer e possono smettere di funzionare senza preavviso. Le immagini dei film e le clip video non dipendono da Deezer. Se Deezer chiuderà questo accesso, si cercherà un'altra fonte musicale.

**Dati personali.** I nomi, le risposte e i punteggi restano sul suo computer. Durante una partita, Deezer, Apple e TMDB ricevono richieste e quindi il suo indirizzo IP. All'avvio, il gioco chiede a GitHub se esiste una nuova versione. Se attiva l'accesso in 4G / 5G, il traffico di chi lo utilizza passa attraverso Cloudflare.

**Crediti**

- Immagini di film: <a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>. <span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- Anteprime dei brani e copertine degli album: [Deezer](https://www.deezer.com). Anteprime di film e serie TV: <span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- Titoli, date e crediti: [Wikidata](https://www.wikidata.org) e [MusicBrainz](https://musicbrainz.org), pubblico dominio (CC0). Titoli di distribuzione in Spagna e in Brasile: Wikipedia [in spagnolo](https://es.wikipedia.org) e [in portoghese](https://pt.wikipedia.org) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
- Carattere tipografico: [Jost](https://indestructibletype.com/Jost.html), [SIL Open Font License](../public/jost-OFL.txt).

Tubes & Bobines è un progetto indipendente, non affiliato ad alcuna delle società citate. Le note legali complete si trovano nel gioco, in basso a sinistra nello schermo principale.
