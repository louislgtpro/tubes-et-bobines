<div align="center">

<p><a href="../README.md">English</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português (Brasil)</a> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="README.ru.md">Русский</a> · <a href="README.ar.md">العربية</a> · <a href="README.hi.md">हिन्दी</a> · <a href="README.zh-Hans.md">简体中文</a> · <b>繁體中文</b></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**客廳裡的音樂、電影與影集問答遊戲。**<br>
一台電腦播放片段，大家用手機作答。

[![發行版本](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![測試](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![授權條款：MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS、Linux、Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[安裝](#install) · [玩法](#how-to-play) · [設定](#configuration) · [疑難排解](#troubleshooting) · [開發](#development) · [法律聲明](#legal)

<img src="round.png" alt="回合進行中的主控螢幕：卡帶轉動中，三隊之中有一隊已作答" width="840">

</div>

> [!IMPORTANT]
> **僅供私人使用**。請在家中與家人和朋友免費遊玩。不得在公開場合、營業場所、活動或直播中使用，也不得用於營利。
>
> **Deezer 可能在 2027 年 1 月關閉其公開 API**。屆時歌曲和影視音樂將無法播放。兩者詳情請見[法律聲明](#legal)。

<a id="features"></a>

## 功能

- **9,867 道題目**：1960 年至今、橫跨 16 種類型的 6,221 首歌曲、1,360 段影視音樂、1,543 張電影圖片和 743 段影片片段。約四分之一的歌曲是法語歌。
- **手機不必安裝任何東西**，也不用註冊帳號：玩家掃描 QR Code 即可。
- **團體賽或個人賽**，最多 6 隊或 12 位玩家。
- **填充題**（容許拼字錯誤）或**選擇題**。
- **五種難度**，從「簡單」到「從出生就被關在 24 小時放歌的房間裡」。
- **規則自訂**：年份、類型、題數、片段長度與作答時間。
- **十二種語言**：English、Français、Español、Deutsch、Italiano、Português (Brasil)、Bahasa Indonesia、Русский、العربية、हिन्दी、简体中文、繁體中文。每台裝置各自使用自己的語言。電影和影集顯示英文片名；如果裝置語言正是作品的原始語言，則顯示原名：在設為法語的裝置上，法國電影會保留法語片名。
- **使用 4G / 5G 的玩家**可透過臨時網址加入，該網址可用密碼保護。
- **用平板操控**、遊戲紀錄、啟動時提示更新。

| 設定 | 加入 |
| --- | --- |
| <img src="setup.png" alt="設定畫面：隊伍、類型、年份、難度"> | <img src="qr-codes.png" alt="每隊一個 QR Code"> |
| **手機** | **最終排名** |
| <img src="phones.png" alt="左邊是填充題，右邊是選擇題"> | <img src="podium.png" alt="最終頒獎台"> |

<a id="install"></a>

## 安裝

您需要一台電腦、網際網路連線，以及一個與手機共用的 Wi-Fi 網路。

**macOS 和 Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 和 11**，在 PowerShell 中執行

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

指令碼會先說明要執行哪些動作，等您同意後才繼續。它會安裝：

| | macOS、Linux | Windows |
| --- | --- | --- |
| 遊戲本體 | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| `tubes` 指令 | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh)（若尚未安裝）：執行遊戲的程式 | `~/.bun` | `%USERPROFILE%\.bun` |

您可以先檢視指令碼：[install.sh](../install.sh)、[install.ps1](../install.ps1)。

<a id="optional-programs"></a>

### 選用程式

沒有這些程式，遊戲也能運作。安裝後請重新啟動遊戲。

| | 影視片段 | 4G / 5G 玩家 |
| --- | --- | --- |
| 程式 | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS，使用 [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian、Ubuntu | `sudo apt install ffmpeg` | 請見連結 |

<a id="how-to-play"></a>

## 玩法

```bash
tubes
```

1. 主控螢幕會在瀏覽器中開啟。可以的話，請把它放到電視上：聲音會從那裡播出。
2. 選擇隊伍、類型和難度，然後按**建立遊戲**。
3. 每隊掃描自己的 QR Code。如果電腦詢問是否接受傳入連線，請選擇允許：這樣手機才能連進來。
4. 按**開始**，仔細聽，然後作答。歌手、歌名和年份各得 1 分。第一名並列時，在最終排名畫面按**加賽**：只有並列的玩家或隊伍作答，每題只能作答一次，最先答對歌名或片名者獲勝。

遊戲期間請勿關閉終端機視窗，關閉後遊戲就會停止。

| 指令 | |
| --- | --- |
| `tubes` | 啟動遊戲並開啟主控螢幕 |
| `tubes update` | 下載最新版本 |
| `tubes version` | 顯示版本號 |
| `tubes help` | 列出所有指令 |

<a id="update"></a>

## 更新

有新版本時，遊戲會在啟動時告知：輸入 <kbd>U</kbd> 再按 <kbd>Enter</kbd> 即可安裝，直接按 <kbd>Enter</kbd> 則開始遊戲。遊戲紀錄會保留。如果下載失敗，目前版本維持不變。

<a id="uninstall"></a>

## 解除安裝

刪除遊戲資料夾和 `tubes` 指令即可。該資料夾裡也存有您的遊戲紀錄（`history.json`）。

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

在 Windows 上，使用 PowerShell：

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## 設定

大部分設定都在主控螢幕的齒輪圖示裡：語言、4G / 5G 連線、Wi-Fi QR Code、用其他裝置操控。

其餘選項透過幾個環境變數設定：

| 變數 | 預設值 | |
| --- | --- | --- |
| `PORT` | `80`，其次是 `8080` 到 `8082` | 遊戲使用的連接埠 |
| `HOST` | 所有網路 | 遊戲監聽的位址。設為 `127.0.0.1` 時手機無法連入。 |
| `HISTORY` | 遊戲資料夾中的 `history.json` | 遊戲紀錄檔案 |
| `NO_COLOR` | | 終端機不顯示色彩 |

```bash
PORT=3000 tubes
```

> [!NOTE]
> 4G / 5G 連線會透過 Cloudflare 開啟一個臨時的對外網址，該網址會隨遊戲一併關閉。請設定密碼：否則任何拿到網址的人都能加入。

<a id="troubleshooting"></a>

## 疑難排解

<details>
<summary><b>手機打不開頁面</b></summary>

請確認手機和電腦連上的是同一個 Wi-Fi，而不是「訪客」網路，這類網路通常會隔離裝置。手機或電腦上的 VPN 也可能擋住連線。如果以 `.local` 結尾的網址打不開，請改用下方顯示的數字網址。
</details>

<details>
<summary><b>網址結尾是 <code>:8080</code></b></summary>

常用的連接埠已被占用或保留。一切照常運作，QR Code 也已包含這個連接埠。
</details>

<details>
<summary><b>片段載入不了</b></summary>

按**重試**。片段是在遊戲進行時從網路取得的，請檢查網路連線。按**跳過本題**即可繼續。

如果是 Deezer 本身故障，只要本場遊戲包含**影視**類型，按**不用 Deezer 繼續玩**就會用電影圖片和影片片段取代歌曲和影視音樂。另請參閱[關於 Deezer 的說明](#legal)。
</details>

<details>
<summary><b>沒有影片片段</b></summary>

缺少 FFmpeg：請參閱[選用程式](#optional-programs)。
</details>

<details>
<summary><b><code>tubes</code>：找不到指令（command not found）</b></summary>

開啟新的終端機視窗。如果還是不行，請把 `~/.local/bin` 加到 `PATH` 中。
</details>

<a id="development"></a>

## 開發

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

沒有任何相依套件，也不需要建置。`bun test` 會在大約一分鐘內跑完真實對局，需要網際網路連線。

| | |
| --- | --- |
| `tubes.js` | `tubes` 指令：啟動與更新 |
| `src/` | 伺服器（對局、片段、手機）與遊戲規則（抽題、判分、選擇題） |
| `public/` | 主控螢幕與手機端的頁面 |
| `lang/` | 每種語言一個檔案 |
| `data/` | 題庫，每行一個項目：歌曲、影視音樂、電影圖片、影片片段 |
| `data/titles.json` | 電影與影集名稱：英文名、原名，以及其他可算作正確答案的名稱 |
| `tests/` | `bun test` |
| `catalogue/` | 用來建立題庫的 Python 指令碼及其手寫清單（`lists/`），玩遊戲時用不到 |

<a id="contributing"></a>

### 參與貢獻

- **年份錯了、題目分錯類型，或正確答案被判錯**？[提出 issue](https://github.com/louislgtpro/tubes-et-bobines/issues)。
- **翻譯讀起來不順**？請修改 `lang/` 裡的檔案，或 `docs/` 裡您所用語言的 README。這些譯文尚未經母語人士校對，非常歡迎指正。
- **想新增語言**？請複製 `lang/en.json` 並翻譯，把該語言加到 `public/i18n.js`，將本 README 翻譯後放進 `docs/`，然後執行 `bun test tests/lang.test.js`。
- **還有其他意見回饋**？請寄信至 llegoutpro@gmail.com。

各版本的變更內容列於 [CHANGELOG.md](../CHANGELOG.md)。

<a id="legal"></a>

## 法律聲明

本文為譯文：如有疑義，以[英文版](../README.md#legal)為準。

**程式碼**依 [MIT 授權條款](../LICENSE)發布。該授權條款不涵蓋任何音樂、電影、影集、圖片或商標。

**著作**。本儲存庫不含任何音訊、影片或電影圖片。遊戲進行時，電腦會向 Deezer 和 Apple 請求預覽片段，向 TMDB 請求圖片。這些內容屬其權利人所有。本專案與上述服務沒有任何協議，亦不授予對其內容的任何權利。

**僅供私人使用**。鑑於本遊戲會載入音樂、片段與圖片，只能在私人場合遊玩，即在家中與家人、朋友免費遊玩。未經權利人事先授權，禁止於公開場合、營業場所、活動或直播中使用，亦禁止以營利為目的使用。Deezer、Apple 與 TMDB 的使用條款在私人使用時同樣適用於您，您應自行遵守。

> [!IMPORTANT]
> 2026 年 12 月，Deezer [在其論壇的一則回覆中表示](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699)，將於 2027 年 1 月終止其公開 API 的免登入存取。該回覆其後已改寫，現在表示 [Deezer 正在評估時程](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699)。是否關閉、何時關閉，目前均未確認。歌曲與影視音樂約占題庫的四分之三，均來自 Deezer，可能在未另行通知的情況下無法播放。電影圖片與影片片段不受影響。如果 Deezer 關閉此存取，將另尋其他音樂來源。

**隱私**。名字、答案與分數儲存在您的電腦上。遊戲進行時，Deezer、Apple 與 TMDB 會收到請求，因此會得知您的 IP 位址。遊戲啟動時會向 GitHub 查詢是否有新版本。若您開啟 4G / 5G 連線，以該方式加入的玩家，其流量會經由 Cloudflare 傳輸。

**致謝**

- 電影圖片：<a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>。<span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- 歌曲試聽片段與專輯封面：[Deezer](https://www.deezer.com)。影視預覽片段：<span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- 名稱、日期與演職人員資訊：[Wikidata](https://www.wikidata.org) 與 [MusicBrainz](https://musicbrainz.org)，公眾領域（CC0）。影視作品在西班牙與巴西的譯名：[西班牙文](https://es.wikipedia.org)與[葡萄牙文](https://pt.wikipedia.org)維基百科（[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)）。
- 字型：[Jost](https://indestructibletype.com/Jost.html)，[SIL Open Font License](../public/jost-OFL.txt)。

Tubes & Bobines 是獨立專案，與文中提及的任何公司均無關聯。完整聲明收錄在遊戲中，位於主控螢幕左下角。
