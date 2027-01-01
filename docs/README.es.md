<div align="center">

<p><a href="../README.md">English</a> · <a href="README.fr.md">Français</a> · <b>Español</b> · <a href="README.de.md">Deutsch</a> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português (Brasil)</a> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="README.ru.md">Русский</a> · <a href="README.ar.md">العربية</a> · <a href="README.hi.md">हिन्दी</a> · <a href="README.zh-Hans.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**El quiz de música, cine y TV para jugar en casa.**<br>
Un ordenador reproduce los clips y cada participante responde desde su teléfono.

[![Versión](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![Pruebas](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![Licencia: MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS, Linux, Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[Instalación](#install) · [Cómo jugar](#how-to-play) · [Configuración](#configuration) · [Solución de problemas](#troubleshooting) · [Desarrollo](#development) · [Aviso legal](#legal)

<img src="round.png" alt="Pantalla principal durante una ronda: gira una cinta de casete, ha respondido uno de los tres equipos" width="840">

</div>

> [!IMPORTANT]
> **Solo para uso privado.** Juegue en casa, de forma gratuita, en familia o entre amistades. No en público, en un local, en un evento, en una transmisión en directo ni con ánimo de lucro.
>
> **Deezer podría cerrar su API pública** en enero de 2027. Las canciones y la música de cine dejarían entonces de sonar. Los detalles sobre ambos puntos están en el [Aviso legal](#legal).

<a id="features"></a>

## Características

- **9867 títulos**: 6221 canciones de 16 géneros desde 1960, 1360 piezas de música de cine y TV, 1543 imágenes de películas y 743 clips de vídeo. Alrededor de una cuarta parte de las canciones son francesas.
- **Nada que instalar en los teléfonos**, sin cuentas: basta con escanear un código QR.
- **Por equipos o individual**, hasta 6 equipos o 12 participantes.
- **Respuesta escrita**, con tolerancia a las faltas de ortografía, u **opción múltiple**.
- **Cinco niveles de dificultad**, desde «Fácil» hasta «Bajo llave y con música 24/7 desde la cuna».
- **Usted pone las reglas**: años, géneros, número de rondas, duración de los clips y del tiempo de respuesta.
- **Doce idiomas**: English, Français, Español, Deutsch, Italiano, Português (Brasil), Bahasa Indonesia, Русский, العربية, हिन्दी, 简体中文, 繁體中文. Cada dispositivo usa el suyo. Las películas y las series aparecen con su título en inglés, o con su título original en el idioma en el que se rodaron: una película francesa conserva su título francés en un dispositivo configurado en francés.
- **Quienes usen 4G / 5G** pueden unirse mediante una dirección temporal, que se puede proteger con contraseña.
- **Control desde una tableta**, historial de partidas y actualizaciones que se ofrecen al arrancar.

| Preparación | Unirse |
| --- | --- |
| <img src="setup.png" alt="Pantalla de preparación: equipos, géneros, periodo, dificultad"> | <img src="qr-codes.png" alt="Un código QR por equipo"> |
| **Teléfonos** | **Podio** |
| <img src="phones.png" alt="Respuesta escrita a la izquierda, opción múltiple a la derecha"> | <img src="podium.png" alt="Podio final"> |

<a id="install"></a>

## Instalación

Necesita un ordenador, conexión a Internet y una red Wi-Fi compartida con los teléfonos.

**macOS y Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 y 11**, en PowerShell

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

El script explica lo que va a hacer y espera su confirmación. Instala:

| | macOS, Linux | Windows |
| --- | --- | --- |
| El juego | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| El comando `tubes` | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh), si no está instalado: el programa que ejecuta el juego | `~/.bun` | `%USERPROFILE%\.bun` |

Puede leer antes los scripts: [install.sh](../install.sh), [install.ps1](../install.ps1).

<a id="optional-programs"></a>

### Programas opcionales

El juego funciona sin ellos. Instálelos y reinicie el juego.

| | Clips de películas y series | Participantes con 4G / 5G |
| --- | --- | --- |
| Programa | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS, con [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian, Ubuntu | `sudo apt install ffmpeg` | consulte el enlace |

<a id="how-to-play"></a>

## Cómo jugar

```bash
tubes
```

1. La pantalla principal se abre en su navegador. Si puede, póngala en la tele: el sonido sale de ahí.
2. Elija los equipos, los géneros y la dificultad, y pulse **Crear partida**.
3. Cada equipo escanea su código QR. Si el ordenador pregunta si debe aceptar conexiones entrantes, diga que sí: es lo que permite que entren los teléfonos.
4. Pulse **Empezar**, escuche y responda. El artista, el título y el año valen un punto cada uno. ¿Empate en el primer puesto? Pulse **Desempate** en el podio: solo responden los participantes o equipos empatados, con un intento por ronda, y gana quien envíe primero el título correcto.

Deje abierta la ventana del terminal durante la partida: si la cierra, el juego se detiene.

| Comando | |
| --- | --- |
| `tubes` | Iniciar el juego y abrir la pantalla principal |
| `tubes update` | Descargar la última versión |
| `tubes version` | Mostrar la versión |
| `tubes help` | Listar los comandos |

<a id="update"></a>

## Actualización

Cuando hay una nueva versión, el juego le avisa al arrancar: escriba <kbd>U</kbd> y pulse <kbd>Intro</kbd> para instalarla, o pulse solo <kbd>Intro</kbd> para jugar. Sus partidas anteriores se conservan. Si la descarga falla, su versión actual se queda como está.

<a id="uninstall"></a>

## Desinstalación

Elimine la carpeta del juego y el comando `tubes`. La carpeta también contiene sus partidas anteriores (`history.json`).

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

En Windows, en PowerShell:

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## Configuración

La mayoría de los ajustes están en la pantalla principal, en el icono del engranaje: idioma, acceso por 4G / 5G, código QR del Wi-Fi y control desde otro dispositivo.

Unas pocas variables de entorno cubren el resto:

| Variable | Valor predeterminado | |
| --- | --- | --- |
| `PORT` | `80`; si no, de `8080` a `8082` | Puerto del juego |
| `HOST` | todas las redes | Dirección en la que escucha el juego. `127.0.0.1` deja fuera los teléfonos. |
| `HISTORY` | `history.json`, en la carpeta del juego | Archivo de las partidas anteriores |
| `NO_COLOR` | | Sin colores en el terminal |

```bash
PORT=3000 tubes
```

> [!NOTE]
> El acceso por 4G / 5G abre, a través de Cloudflare, una dirección de Internet temporal que se cierra con el juego. Ponga una contraseña: sin ella, cualquiera que tenga la dirección puede unirse.

<a id="troubleshooting"></a>

## Solución de problemas

<details>
<summary><b>Un teléfono no puede abrir la página</b></summary>

Compruebe que esté en la misma red Wi-Fi que el ordenador, y no en una red «de invitados», que suele aislar los dispositivos. Una VPN en el teléfono o en el ordenador también puede bloquear la conexión. Si la dirección terminada en `.local` no funciona, use la numérica que aparece debajo.
</details>

<details>
<summary><b>La dirección termina en <code>:8080</code></b></summary>

El puerto habitual está ocupado o reservado. Todo funciona igual y los códigos QR ya lo tienen en cuenta.
</details>

<details>
<summary><b>Un clip no se carga</b></summary>

Haga clic en **Reintentar**. Los clips llegan de Internet durante la partida, así que compruebe la conexión. **Saltar esta ronda** permite seguir adelante.

Si es Deezer lo que falla, **Jugar sin Deezer** sustituye las canciones y la música de cine por imágenes de películas y clips de vídeo, siempre que **Cine y TV** forme parte de la partida. Consulte también [la nota sobre Deezer](#legal).
</details>

<details>
<summary><b>No hay clips de vídeo</b></summary>

Falta FFmpeg: consulte [Programas opcionales](#optional-programs).
</details>

<details>
<summary><b><code>tubes</code>: comando no encontrado</b></summary>

Abra una ventana de terminal nueva. Si no basta, añada `~/.local/bin` a su `PATH`.
</details>

<a id="development"></a>

## Desarrollo

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

Sin dependencias y sin nada que compilar. `bun test` juega partidas reales en un minuto aproximadamente y necesita Internet.

| | |
| --- | --- |
| `tubes.js` | El comando `tubes`: arranque y actualizaciones |
| `src/` | El servidor (partidas, clips, teléfonos) y las reglas (sorteo de títulos, corrección de respuestas, opción múltiple) |
| `public/` | Las páginas de la pantalla principal y de los teléfonos |
| `lang/` | Un archivo por idioma |
| `data/` | El catálogo, un título por línea: canciones, música de cine, imágenes de películas, clips de vídeo |
| `data/titles.json` | Títulos de películas y series: en inglés, en el idioma original y los demás nombres aceptados como respuesta |
| `tests/` | `bun test` |
| `catalogue/` | Los scripts de Python que crearon el catálogo y sus listas escritas a mano (`lists/`), innecesarios para jugar |

<a id="contributing"></a>

### Contribuir

- **¿Un año equivocado, un título en el género que no es, una respuesta correcta rechazada?** [Abra una incidencia](https://github.com/louislgtpro/tubes-et-bobines/issues).
- **¿Una traducción torpe?** Edite el archivo de `lang/`, o el README en su idioma en `docs/`. Las traducciones todavía no las han revisado hablantes nativos, así que las correcciones son muy bienvenidas.
- **¿Un idioma nuevo?** Copie `lang/en.json`, tradúzcalo, añada el idioma a `public/i18n.js`, traduzca este README en `docs/` y ejecute `bun test tests/lang.test.js`.
- **¿Algún otro comentario?** Escriba a llegoutpro@gmail.com.

Los cambios de cada versión figuran en [CHANGELOG.md](../CHANGELOG.md).

<a id="legal"></a>

## Aviso legal

Esto es una traducción: en caso de duda, prevalecerá la [versión en inglés](../README.md#legal).

**El código** está bajo la [licencia MIT](../LICENSE). Esa licencia no cubre ninguna música, película, serie, imagen ni marca.

**Las obras.** Este repositorio no contiene ningún audio, ningún vídeo ni ninguna imagen de película. Durante una partida, el ordenador solicita fragmentos a Deezer y Apple e imágenes a TMDB. Estos contenidos pertenecen a sus titulares de derechos. El proyecto no tiene ningún acuerdo con estos servicios y no concede ningún derecho sobre sus contenidos.

**Solo para uso privado.** Con la música, los fragmentos y las imágenes que carga, el juego solo debe usarse en privado: en casa, de forma gratuita, en familia o entre amistades. Todo uso en público, en un local, en un evento, en una transmisión en directo o con ánimo de lucro está prohibido sin la autorización previa de los titulares de derechos. Las condiciones de uso de Deezer, Apple y TMDB se le aplican incluso en privado, y le corresponde a usted cumplirlas.

> [!IMPORTANT]
> En diciembre de 2026, Deezer [escribió en una respuesta de su foro](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699) que el acceso sin identificación a su API pública terminaría en enero de 2027. Desde entonces, esa respuesta se ha reescrito: ahora dice que [Deezer está revisando el calendario](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699). No están confirmados ni el cierre ni ninguna fecha. Las canciones y la música de cine, unas tres cuartas partes del catálogo, proceden de Deezer y pueden dejar de sonar sin previo aviso. Las imágenes de películas y los clips de vídeo no dependen de Deezer. Si Deezer cierra este acceso, se buscará otra fuente de música.

**Datos personales.** Los nombres, las respuestas y las puntuaciones se quedan en su ordenador. Durante una partida, Deezer, Apple y TMDB reciben solicitudes y, por tanto, ven su dirección IP. Al arrancar, el juego consulta a GitHub si existe una nueva versión. Si activa el acceso por 4G / 5G, el tráfico de quienes lo usan pasa por Cloudflare.

**Créditos**

- Imágenes de películas: <a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>. <span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- Fragmentos de canciones y portadas de álbumes: [Deezer](https://www.deezer.com). Avances de películas y series: <span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- Títulos, fechas y créditos: [Wikidata](https://www.wikidata.org) y [MusicBrainz](https://musicbrainz.org), dominio público (CC0). Títulos de estreno en España y Brasil: Wikipedia [en español](https://es.wikipedia.org) y [en portugués](https://pt.wikipedia.org) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
- Tipo de letra: [Jost](https://indestructibletype.com/Jost.html), [SIL Open Font License](../public/jost-OFL.txt).

Tubes & Bobines es un proyecto independiente, no afiliado a ninguna de las empresas mencionadas. El aviso legal completo está en el juego, abajo a la izquierda de la pantalla principal.
