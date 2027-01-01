<div align="center">

<p><a href="../README.md">English</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português (Brasil)</a> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="README.ru.md">Русский</a> · <a href="README.ar.md">العربية</a> · <a href="README.hi.md">हिन्दी</a> · <b>简体中文</b> · <a href="README.zh-Hant.md">繁體中文</a></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**客厅里的音乐、电影和剧集竞猜游戏。**<br>
一台电脑播放片段，每个人用手机作答。

[![发布版本](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![测试](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![许可证：MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS、Linux、Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[安装](#install) · [玩法](#how-to-play) · [配置](#configuration) · [故障排除](#troubleshooting) · [开发](#development) · [法律声明](#legal)

<img src="round.png" alt="回合进行中的主控屏幕：磁带在转动，三支队伍中有一支已作答" width="840">

</div>

> [!IMPORTANT]
> **仅限私人使用**。请在家中与家人和朋友免费游玩。不得在公开场合、营业场所、活动或直播中使用，也不得用于营利。
>
> **Deezer 可能会在 2027 年 1 月关闭其公共 API**。届时歌曲和影视音乐将无法播放。两者详情见[法律声明](#legal)。

<a id="features"></a>

## 功能

- **9,867 道题目**：1960 年以来、16 种类型的 6,221 首歌曲，1,360 段影视音乐，1,543 张电影图片和 743 个视频片段。约四分之一的歌曲是法语歌。
- **手机上无需安装任何东西**，也不用注册账号：玩家扫描二维码即可。
- **团体赛或个人赛**，最多 6 支队伍或 12 名玩家。
- **填空题**（容许拼写错误）或**选择题**。
- **五档难度**，从“简单”到“从出生起就被关在 24 小时放歌的房间里”。
- **规则自定**：年份、类型、题数、片段时长和作答时间。
- **十二种语言**：English、Français、Español、Deutsch、Italiano、Português (Brasil)、Bahasa Indonesia、Русский、العربية、हिन्दी、简体中文、繁體中文。每台设备使用各自的语言。电影和剧集显示英文名；如果设备语言正是作品的原始语言，则显示原名：在设为法语的设备上，法国电影保留法语片名。
- **使用 4G / 5G 的玩家**可通过临时地址加入，该地址可用密码保护。
- **用平板控制**、游戏记录、启动时提示更新。

| 设置 | 加入 |
| --- | --- |
| <img src="setup.png" alt="设置画面：队伍、类型、年份、难度"> | <img src="qr-codes.png" alt="每队一个二维码"> |
| **手机** | **最终排名** |
| <img src="phones.png" alt="左为填空题，右为选择题"> | <img src="podium.png" alt="最终领奖台"> |

<a id="install"></a>

## 安装

您需要一台电脑、互联网连接，以及一个与手机共用的 Wi-Fi 网络。

**macOS 和 Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 和 11**，在 PowerShell 中运行

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

脚本会先说明将要执行的操作，等您确认后才继续。它会安装：

| | macOS、Linux | Windows |
| --- | --- | --- |
| 游戏本体 | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| `tubes` 命令 | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh)（若尚未安装）：运行游戏的程序 | `~/.bun` | `%USERPROFILE%\.bun` |

您可以先查看脚本：[install.sh](../install.sh)、[install.ps1](../install.ps1)。

<a id="optional-programs"></a>

### 可选程序

没有它们游戏也能运行。安装后请重启游戏。

| | 影视片段 | 4G / 5G 玩家 |
| --- | --- | --- |
| 程序 | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS，使用 [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian、Ubuntu | `sudo apt install ffmpeg` | 见链接 |

<a id="how-to-play"></a>

## 玩法

```bash
tubes
```

1. 主控屏幕会在浏览器中打开。条件允许的话，请把它放到电视上：声音从那里播放。
2. 选择队伍、类型和难度，然后点**创建游戏**。
3. 每队扫描自己的二维码。如果电脑询问是否接受传入连接，请选择允许：这样手机才能连进来。
4. 点**开始**，仔细听，然后作答。歌手、歌名和年份各计 1 分。第一名并列时，在最终排名画面点**加赛**：只有并列的玩家或队伍作答，每题只能答一次，最先答对歌名或片名者获胜。

游戏期间请勿关闭终端窗口，关闭后游戏会停止。

| 命令 | |
| --- | --- |
| `tubes` | 启动游戏并打开主控屏幕 |
| `tubes update` | 下载最新版本 |
| `tubes version` | 显示版本号 |
| `tubes help` | 列出所有命令 |

<a id="update"></a>

## 更新

有新版本时，游戏会在启动时提示：输入 <kbd>U</kbd> 再按 <kbd>Enter</kbd> 即可安装，直接按 <kbd>Enter</kbd> 则开始游戏。游戏记录会保留。如果下载失败，当前版本保持不变。

<a id="uninstall"></a>

## 卸载

删除游戏文件夹和 `tubes` 命令即可。该文件夹中还包含您的游戏记录（`history.json`）。

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

在 Windows 上，使用 PowerShell：

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## 配置

大部分设置位于主控屏幕的齿轮图标里：语言、4G / 5G 访问、Wi-Fi 二维码、用其他设备控制。

其余选项通过几个环境变量设置：

| 变量 | 默认值 | |
| --- | --- | --- |
| `PORT` | `80`，其次是 `8080` 至 `8082` | 游戏端口 |
| `HOST` | 所有网络 | 游戏监听的地址。设为 `127.0.0.1` 时手机无法连接。 |
| `HISTORY` | 游戏文件夹中的 `history.json` | 游戏记录文件 |
| `NO_COLOR` | | 终端中不显示颜色 |

```bash
PORT=3000 tubes
```

> [!NOTE]
> 4G / 5G 访问会通过 Cloudflare 开启一个临时的外网地址，该地址随游戏一起关闭。请设置密码：否则任何拿到地址的人都能加入。

<a id="troubleshooting"></a>

## 故障排除

<details>
<summary><b>手机打不开页面</b></summary>

请确认手机和电脑连接的是同一个 Wi-Fi，而不是“访客”网络，这类网络通常会隔离设备。手机或电脑上的 VPN 也可能阻断连接。如果以 `.local` 结尾的地址打不开，请使用下方显示的数字地址。
</details>

<details>
<summary><b>地址以 <code>:8080</code> 结尾</b></summary>

常用端口已被占用或保留。一切照常运行，二维码里也已包含该端口。
</details>

<details>
<summary><b>片段加载不出来</b></summary>

点击**重试**。片段是在游戏过程中从网络获取的，请检查网络连接。点**跳过本题**可继续下一题。

如果是 Deezer 本身出了故障，只要本局包含**影视**类型，点**不用 Deezer 继续玩**即可用电影图片和视频片段替换歌曲和影视音乐。另见[关于 Deezer 的说明](#legal)。
</details>

<details>
<summary><b>没有视频片段</b></summary>

缺少 FFmpeg：请参阅[可选程序](#optional-programs)。
</details>

<details>
<summary><b><code>tubes</code>：找不到命令（command not found）</b></summary>

打开一个新的终端窗口。如果还不行，请把 `~/.local/bin` 添加到 `PATH` 中。
</details>

<a id="development"></a>

## 开发

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

没有任何依赖，也无需构建。`bun test` 会在大约一分钟内跑完真实对局，需要联网。

| | |
| --- | --- |
| `tubes.js` | `tubes` 命令：启动与更新 |
| `src/` | 服务器（对局、片段、手机）和游戏规则（抽题、判分、选择题） |
| `public/` | 主控屏幕和手机端的页面 |
| `lang/` | 每种语言一个文件 |
| `data/` | 题库，每行一个条目：歌曲、影视音乐、电影图片、视频片段 |
| `data/titles.json` | 电影和剧集名称：英文名、原名，以及其他可算作正确答案的名称 |
| `tests/` | `bun test` |
| `catalogue/` | 用于生成题库的 Python 脚本及其手工编写的列表（`lists/`），玩游戏时不需要 |

<a id="contributing"></a>

### 参与贡献

- **年份错了、题目分错类型，或正确答案被判错**？[提交议题（issue）](https://github.com/louislgtpro/tubes-et-bobines/issues)。
- **翻译得不自然**？请修改 `lang/` 中的文件，或 `docs/` 中您所用语言的 README。这些译文尚未经母语者校对，非常欢迎指正。
- **想添加新语言**？请复制 `lang/en.json` 并翻译，把该语言添加到 `public/i18n.js`，将本 README 翻译后放入 `docs/`，然后运行 `bun test tests/lang.test.js`。
- **还有其他反馈**？请发邮件至 llegoutpro@gmail.com。

各版本的变更记录见 [CHANGELOG.md](../CHANGELOG.md)。

<a id="legal"></a>

## 法律声明

本文为译文：如有疑义，以[英文版](../README.md#legal)为准。

**代码**依据 [MIT 许可证](../LICENSE)发布。该许可证不涵盖任何音乐、电影、剧集、图片或商标。

**作品**。本仓库不包含任何音频、视频或电影图片。游戏过程中，电脑会向 Deezer 和 Apple 请求预览片段，向 TMDB 请求图片。这些内容归其权利人所有。本项目与上述服务没有任何协议，也不授予对其内容的任何权利。

**仅限私人使用**。鉴于本游戏会加载音乐、片段和图片，只能在私人场合游玩，即在家中与家人、朋友免费游玩。未经权利人事先许可，禁止在公开场合、营业场所、活动或直播中使用，也禁止以营利为目的使用。Deezer、Apple 和 TMDB 的使用条款在私人使用时同样对您适用，您应自行遵守。

> [!IMPORTANT]
> 2026 年 12 月，Deezer [在其论坛的一条回复中称](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699)，将于 2027 年 1 月终止对其公共 API 的免登录访问。该回复此后已被改写，现在称 [Deezer 正在评估时间安排](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699)。是否关闭、何时关闭，目前均未确认。歌曲和影视音乐约占题库的四分之三，均来自 Deezer，可能在不另行通知的情况下无法播放。电影图片和视频片段不受影响。如果 Deezer 关闭此访问，将另寻其他音乐来源。

**隐私**。名字、答案和分数保存在您的电脑上。游戏过程中，Deezer、Apple 和 TMDB 会收到请求，因此会获知您的 IP 地址。游戏启动时会向 GitHub 查询是否有新版本。如果您开启 4G / 5G 访问，以该方式加入的玩家，其流量会经由 Cloudflare 传输。

**致谢**

- 电影图片：<a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>。<span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- 歌曲试听片段和专辑封面：[Deezer](https://www.deezer.com)。影视预览片段：<span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- 名称、日期和演职人员信息：[Wikidata](https://www.wikidata.org) 和 [MusicBrainz](https://musicbrainz.org)，公共领域（CC0）。影视作品在西班牙和巴西的译名：[西班牙语](https://es.wikipedia.org)和[葡萄牙语](https://pt.wikipedia.org)维基百科（[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)）。
- 字体：[Jost](https://indestructibletype.com/Jost.html)，[SIL Open Font License](../public/jost-OFL.txt)。

Tubes & Bobines 是独立项目，与文中提及的任何公司均无关联。完整声明见游戏内主控屏幕的左下角。
