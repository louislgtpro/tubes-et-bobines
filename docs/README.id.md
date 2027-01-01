<div align="center">

<p><a href="../README.md">English</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português (Brasil)</a> · <b>Bahasa Indonesia</b> · <a href="README.ru.md">Русский</a> · <a href="README.ar.md">العربية</a> · <a href="README.hi.md">हिन्दी</a> · <a href="README.zh-Hans.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**Kuis musik, film, dan TV untuk ruang keluarga Anda.**<br>
Satu komputer memutar cuplikannya, semua orang menjawab di ponsel masing-masing.

[![Rilis](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![Pengujian](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![Lisensi: MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS, Linux, Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[Instalasi](#install) · [Cara bermain](#how-to-play) · [Konfigurasi](#configuration) · [Pemecahan masalah](#troubleshooting) · [Pengembangan](#development) · [Informasi hukum](#legal)

<img src="round.png" alt="Layar utama saat satu ronde berlangsung: kaset berputar, satu dari tiga tim sudah menjawab" width="840">

</div>

> [!IMPORTANT]
> **Hanya untuk penggunaan pribadi.** Mainkan di rumah, tanpa biaya, bersama keluarga dan teman. Bukan di muka umum, di tempat usaha, dalam acara, dalam siaran streaming, atau untuk mencari keuntungan.
>
> **Deezer mungkin menutup API publiknya** pada Januari 2027. Jika itu terjadi, lagu dan musik film tidak akan bisa diputar lagi. Rincian kedua hal ini ada di bagian [Informasi hukum](#legal).

<a id="features"></a>

## Fitur

- **9.867 judul**: 6.221 lagu dalam 16 genre sejak 1960, 1.360 karya musik film dan TV, 1.543 gambar film, dan 743 cuplikan video. Sekitar seperempat lagunya adalah lagu Prancis.
- **Tidak perlu memasang apa pun di ponsel**, tanpa akun: pemain cukup memindai kode QR.
- **Tim atau perorangan**, hingga 6 tim atau 12 pemain.
- **Jawaban tertulis**, dengan toleransi terhadap salah eja, atau **pilihan ganda**.
- **Lima tingkat kesulitan**, dari “Mudah” hingga “Sejak lahir dikurung di kamar, musik nonstop 24 jam”.
- **Aturan Anda sendiri**: tahun, genre, jumlah ronde, serta durasi cuplikan dan waktu menjawab.
- **Dua belas bahasa**: English, Français, Español, Deutsch, Italiano, Português (Brasil), Bahasa Indonesia, Русский, العربية, हिन्दी, 简体中文, 繁體中文. Setiap perangkat mengikuti bahasanya sendiri. Film dan serial memakai judul bahasa Inggrisnya, atau judul aslinya dalam bahasa pembuatannya: film Prancis tetap memakai judul Prancisnya di perangkat yang disetel ke bahasa Prancis.
- **Pemain dengan 4G / 5G** bisa bergabung lewat alamat sementara yang bisa dilindungi kata sandi.
- **Kendali dari tablet**, riwayat game, tawaran pembaruan saat game dimulai.

| Pengaturan | Bergabung |
| --- | --- |
| <img src="setup.png" alt="Layar pengaturan: tim, genre, tahun, tingkat kesulitan"> | <img src="qr-codes.png" alt="Satu kode QR per tim"> |
| **Ponsel** | **Podium** |
| <img src="phones.png" alt="Jawaban tertulis di kiri, pilihan ganda di kanan"> | <img src="podium.png" alt="Podium akhir"> |

<a id="install"></a>

## Instalasi

Anda memerlukan komputer, koneksi internet, dan jaringan Wi-Fi yang juga dipakai ponsel.

**macOS dan Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 dan 11**, di PowerShell

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

Skrip memberi tahu apa yang akan dilakukannya dan menunggu persetujuan Anda. Skrip ini memasang:

| | macOS, Linux | Windows |
| --- | --- | --- |
| Game | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| Perintah `tubes` | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh), jika belum ada: program yang menjalankan game | `~/.bun` | `%USERPROFILE%\.bun` |

Anda bisa membaca skripnya lebih dulu: [install.sh](../install.sh), [install.ps1](../install.ps1).

<a id="optional-programs"></a>

### Program opsional

Game tetap berjalan tanpa program ini. Pasang, lalu mulai ulang game.

| | Cuplikan film dan TV | Pemain lewat 4G / 5G |
| --- | --- | --- |
| Program | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS, dengan [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian, Ubuntu | `sudo apt install ffmpeg` | lihat tautan |

<a id="how-to-play"></a>

## Cara bermain

```bash
tubes
```

1. Layar utama terbuka di browser. Jika bisa, tampilkan di TV: suaranya keluar dari sana.
2. Pilih tim, genre, dan tingkat kesulitan, lalu klik **Buat game**.
3. Setiap tim memindai kode QR-nya. Jika komputer bertanya apakah akan menerima koneksi masuk, jawab ya: itulah yang membuat ponsel bisa masuk.
4. **Mulai**, dengarkan, jawab. Artis, judul, dan tahun masing-masing bernilai satu poin. Seri di posisi pertama? Klik **Babak penentuan** di podium: hanya pemain atau tim yang seri yang menjawab, satu kesempatan per ronde, dan yang paling cepat mengirim judul yang benar menang.

Biarkan jendela terminal terbuka selama bermain: jika ditutup, game akan berhenti.

| Perintah | |
| --- | --- |
| `tubes` | Mulai game dan buka layar utama |
| `tubes update` | Unduh versi terbaru |
| `tubes version` | Tampilkan versi |
| `tubes help` | Tampilkan daftar perintah |

<a id="update"></a>

## Pembaruan

Jika ada versi baru, game memberi tahu saat dimulai: ketik <kbd>U</kbd> lalu tekan <kbd>Enter</kbd> untuk memasangnya, atau cukup tekan <kbd>Enter</kbd> untuk bermain. Riwayat game tetap tersimpan. Jika unduhan gagal, versi yang terpasang tidak berubah.

<a id="uninstall"></a>

## Copot pemasangan

Hapus folder game dan perintah `tubes`. Folder tersebut juga berisi riwayat game (`history.json`).

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

Di Windows, di PowerShell:

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## Konfigurasi

Sebagian besar pengaturan ada di layar utama, di balik ikon roda gigi: bahasa, akses 4G / 5G, kode QR Wi-Fi, kendali dari perangkat lain.

Selebihnya diatur lewat beberapa variabel lingkungan:

| Variabel | Bawaan | |
| --- | --- | --- |
| `PORT` | `80`, lalu `8080` hingga `8082` | Port game |
| `HOST` | semua jaringan | Alamat tempat game menerima koneksi. `127.0.0.1` membuat ponsel tidak bisa masuk. |
| `HISTORY` | `history.json`, di folder game | File riwayat game |
| `NO_COLOR` | | Tanpa warna di terminal |

```bash
PORT=3000 tubes
```

> [!NOTE]
> Akses 4G / 5G membuka alamat internet sementara lewat Cloudflare, yang ditutup bersama game. Pasang kata sandi: tanpa itu, siapa pun yang punya alamatnya bisa bergabung.

<a id="troubleshooting"></a>

## Pemecahan masalah

<details>
<summary><b>Ponsel tidak bisa membuka halaman</b></summary>

Pastikan ponsel tersambung ke Wi-Fi yang sama dengan komputer, bukan ke jaringan “tamu”, yang sering kali memisahkan perangkat satu sama lain. VPN di ponsel atau komputer juga bisa memblokir koneksi. Jika alamat yang berakhiran `.local` tidak berfungsi, pakai alamat berupa angka yang ditampilkan di bawahnya.
</details>

<details>
<summary><b>Alamatnya berakhiran <code>:8080</code></b></summary>

Port yang biasa sedang terpakai atau dicadangkan. Semuanya tetap berfungsi seperti biasa, dan kode QR sudah memperhitungkannya.
</details>

<details>
<summary><b>Cuplikan tidak termuat</b></summary>

Klik **Coba lagi**. Cuplikan diambil dari internet selama permainan, jadi periksa koneksi. Atau klik **Lewati ronde ini** untuk terus bermain.

Jika Deezer sendiri yang bermasalah, **Main tanpa Deezer** mengganti lagu dan musik film dengan gambar film dan cuplikan video, asalkan **Film & TV** termasuk dalam game. Lihat juga [catatan tentang Deezer](#legal).
</details>

<details>
<summary><b>Tidak ada cuplikan video</b></summary>

FFmpeg belum terpasang: lihat [Program opsional](#optional-programs).
</details>

<details>
<summary><b><code>tubes</code>: perintah tidak ditemukan</b></summary>

Buka jendela terminal baru. Jika belum cukup, tambahkan `~/.local/bin` ke `PATH`.
</details>

<a id="development"></a>

## Pengembangan

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

Tanpa dependensi, tidak ada yang perlu di-build. `bun test` memainkan game sungguhan dalam waktu sekitar satu menit dan memerlukan internet.

| | |
| --- | --- |
| `tubes.js` | Perintah `tubes`: memulai game dan pembaruan |
| `src/` | Server (game, cuplikan, ponsel) dan aturan (mengundi judul, menilai jawaban, pilihan ganda) |
| `public/` | Halaman layar utama dan ponsel |
| `lang/` | Satu file per bahasa |
| `data/` | Katalog, satu judul per baris: lagu, musik film, gambar film, cuplikan video |
| `data/titles.json` | Judul film dan serial: bahasa Inggris, bahasa asli, dan nama lain yang diterima sebagai jawaban |
| `tests/` | `bun test` |
| `catalogue/` | Skrip Python yang menyusun katalog beserta daftar yang ditulis manual (`lists/`), tidak diperlukan untuk bermain |

<a id="contributing"></a>

### Berkontribusi

- **Tahunnya salah, judul masuk genre yang keliru, jawaban benar ditolak?** [Buat issue](https://github.com/louislgtpro/tubes-et-bobines/issues).
- **Terjemahannya kaku?** Edit file di `lang/`, atau README dalam bahasa Anda di `docs/`. Semua terjemahan belum diperiksa oleh penutur asli, jadi koreksi sangat diharapkan.
- **Bahasa baru?** Salin `lang/en.json`, terjemahkan, tambahkan bahasa tersebut ke `public/i18n.js`, taruh terjemahan README ini di `docs/`, lalu jalankan `bun test tests/lang.test.js`.
- **Ada masukan lain?** Kirim email ke llegoutpro@gmail.com.

Perubahan di setiap versi tercantum di [CHANGELOG.md](../CHANGELOG.md).

<a id="legal"></a>

## Informasi hukum

Ini adalah terjemahan: jika ragu, [versi bahasa Inggris](../README.md#legal) yang berlaku.

**Kode** diterbitkan dengan [Lisensi MIT](../LICENSE). Lisensi tersebut tidak mencakup musik, film, serial, gambar, maupun merek dagang apa pun.

**Karya.** Repositori ini tidak memuat audio, video, maupun gambar film. Selama permainan, komputer meminta cuplikan dari Deezer dan Apple serta gambar dari TMDB. Semuanya milik para pemegang haknya. Proyek ini tidak memiliki perjanjian dengan layanan-layanan tersebut dan tidak memberikan hak apa pun atas konten mereka.

**Hanya untuk penggunaan pribadi.** Dengan musik, cuplikan, dan gambar yang dimuatnya, game ini hanya boleh dimainkan secara pribadi: di rumah, tanpa biaya, bersama keluarga dan teman. Setiap penggunaan di muka umum, di tempat usaha, dalam acara, dalam siaran streaming, atau untuk mencari keuntungan dilarang tanpa izin terlebih dahulu dari pemegang hak. Ketentuan penggunaan Deezer, Apple, dan TMDB berlaku bagi Anda, termasuk untuk penggunaan pribadi, dan Anda bertanggung jawab untuk mematuhinya.

> [!IMPORTANT]
> Pada Desember 2026, Deezer [menulis dalam sebuah balasan di forumnya](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699) bahwa akses tanpa autentikasi ke API publiknya akan diakhiri pada Januari 2027. Balasan itu kemudian ditulis ulang: kini isinya menyatakan bahwa [Deezer sedang meninjau jadwalnya](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699). Baik penutupan maupun tanggalnya belum dipastikan. Lagu dan musik film, sekitar tiga perempat isi katalog, berasal dari sana dan dapat berhenti berfungsi tanpa pemberitahuan. Gambar film dan cuplikan video tidak bergantung padanya. Jika Deezer menutup akses ini, sumber musik lain akan dicari.

**Privasi.** Nama depan, jawaban, dan skor tetap berada di komputer Anda. Selama permainan, Deezer, Apple, dan TMDB menerima permintaan, sehingga juga menerima alamat IP Anda. Saat dimulai, game menanyakan kepada GitHub apakah ada versi baru. Jika Anda mengaktifkan akses 4G / 5G, lalu lintas data pemain yang menggunakannya melewati Cloudflare.

**Kredit**

- Gambar film: <a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>. <span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- Cuplikan lagu dan sampul album: [Deezer](https://www.deezer.com). Cuplikan film dan TV: <span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- Judul, tanggal, dan kredit: [Wikidata](https://www.wikidata.org) dan [MusicBrainz](https://musicbrainz.org), domain publik (CC0). Judul rilis di Spanyol dan Brasil: Wikipedia [bahasa Spanyol](https://es.wikipedia.org) dan [bahasa Portugis](https://pt.wikipedia.org) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
- Jenis huruf: [Jost](https://indestructibletype.com/Jost.html), [SIL Open Font License](../public/jost-OFL.txt).

Tubes & Bobines adalah proyek independen yang tidak berafiliasi dengan perusahaan mana pun yang disebutkan. Informasi hukum selengkapnya ada di dalam game, di kiri bawah layar utama.
