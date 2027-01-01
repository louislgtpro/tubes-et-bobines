<div align="center">

<p><a href="../README.md">English</a> · <a href="README.fr.md">Français</a> · <a href="README.es.md">Español</a> · <a href="README.de.md">Deutsch</a> · <a href="README.it.md">Italiano</a> · <b>Português (Brasil)</b> · <a href="README.id.md">Bahasa Indonesia</a> · <a href="README.ru.md">Русский</a> · <a href="README.ar.md">العربية</a> · <a href="README.hi.md">हिन्दी</a> · <a href="README.zh-Hans.md">简体中文</a> · <a href="README.zh-Hant.md">繁體中文</a></p>

<img src="logo.svg" alt="" width="180">

# Tubes & Bobines

**O quiz de música, filmes e TV para a sua sala.**<br>
Um computador toca os trechos, e cada um responde no próprio celular.

[![Versão](https://img.shields.io/github/v/release/louislgtpro/tubes-et-bobines?color=ff6f59)](https://github.com/louislgtpro/tubes-et-bobines/releases/latest)
[![Testes](https://img.shields.io/github/actions/workflow/status/louislgtpro/tubes-et-bobines/tests.yml?branch=main&label=tests)](https://github.com/louislgtpro/tubes-et-bobines/actions/workflows/tests.yml)
[![Licença: MIT](https://img.shields.io/badge/license-MIT-2a9d8f)](../LICENSE)
![macOS, Linux, Windows](https://img.shields.io/badge/macOS%20%C2%B7%20Linux%20%C2%B7%20Windows-555)

[Instalação](#install) · [Como jogar](#how-to-play) · [Configuração](#configuration) · [Solução de problemas](#troubleshooting) · [Desenvolvimento](#development) · [Avisos legais](#legal)

<img src="round.png" alt="Tela principal durante uma rodada: uma fita cassete gira, uma das três equipes já respondeu" width="840">

</div>

> [!IMPORTANT]
> **Somente para uso privado.** Jogue em casa, gratuitamente, com a família e os amigos. Não em público, em um estabelecimento, em um evento, em uma transmissão ao vivo ou com fins lucrativos.
>
> **O Deezer pode fechar sua API pública** em janeiro de 2027. As músicas e as trilhas de filmes deixariam então de tocar. Os detalhes sobre os dois pontos estão em [Avisos legais](#legal).

<a id="features"></a>

## Recursos

- **9.867 títulos**: 6.221 músicas de 16 gêneros desde 1960, 1.360 trilhas de filmes e séries, 1.543 imagens de filmes e 743 trechos de vídeo. Cerca de um quarto das músicas são francesas.
- **Nada para instalar nos celulares**, sem conta: os participantes escaneiam um QR Code.
- **Em equipes ou individual**, até 6 equipes ou 12 participantes.
- **Resposta escrita**, com tolerância a erros de ortografia, ou **múltipla escolha**.
- **Cinco níveis de dificuldade**, de “Fácil” a “Num quarto trancado, com música 24h desde o berço”.
- **Suas regras**: período, gêneros, número de rodadas, duração dos trechos e do tempo de resposta.
- **Doze idiomas**: English, Français, Español, Deutsch, Italiano, Português (Brasil), Bahasa Indonesia, Русский, العربية, हिन्दी, 简体中文, 繁體中文. Cada dispositivo usa o seu. Filmes e séries aparecem com o título em inglês ou com o título original no idioma em que foram feitos: um filme francês mantém o título em francês em um dispositivo configurado em francês.
- **Quem está no 4G / 5G** pode entrar por um endereço temporário, que pode ser protegido por senha.
- **Controle por tablet**, histórico de partidas, atualizações oferecidas na inicialização.

| Preparação | Como entrar |
| --- | --- |
| <img src="setup.png" alt="Tela de preparação: equipes, gêneros, período, dificuldade"> | <img src="qr-codes.png" alt="Um QR Code por equipe"> |
| **Celulares** | **Pódio** |
| <img src="phones.png" alt="Resposta escrita à esquerda, múltipla escolha à direita"> | <img src="podium.png" alt="Pódio final"> |

<a id="install"></a>

## Instalação

Você precisa de um computador, uma conexão com a internet e uma rede Wi-Fi compartilhada com os celulares.

**macOS e Linux**

```bash
curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
```

**Windows 10 e 11**, no PowerShell

```powershell
irm https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.ps1 | iex
```

O script informa o que vai fazer e espera sua confirmação. Ele instala:

| | macOS, Linux | Windows |
| --- | --- | --- |
| O jogo | `~/.tubes-et-bobines` | `%LOCALAPPDATA%\tubes-et-bobines` |
| O comando `tubes` | `~/.local/bin` | `%LOCALAPPDATA%\tubes-et-bobines\bin` |
| [Bun](https://bun.sh), se não estiver instalado: o programa que executa o jogo | `~/.bun` | `%USERPROFILE%\.bun` |

Você pode ler os scripts antes: [install.sh](../install.sh), [install.ps1](../install.ps1).

<a id="optional-programs"></a>

### Programas opcionais

O jogo funciona sem eles. Instale-os e depois reinicie o jogo.

| | Trechos de filmes e séries | Participantes no 4G / 5G |
| --- | --- | --- |
| Programa | [FFmpeg](https://ffmpeg.org/download.html) | [cloudflared](https://developers.cloudflare.com/cloudflare-one/networks/connectors/cloudflare-tunnel/downloads/) |
| macOS, com [Homebrew](https://brew.sh) | `brew install ffmpeg` | `brew install cloudflared` |
| Windows | `winget install Gyan.FFmpeg` | `winget install Cloudflare.cloudflared` |
| Debian, Ubuntu | `sudo apt install ffmpeg` | veja o link |

<a id="how-to-play"></a>

## Como jogar

```bash
tubes
```

1. A tela principal abre no seu navegador. Se puder, coloque-a na TV: é de lá que sai o som.
2. Escolha as equipes, os gêneros e a dificuldade e clique em **Criar partida**.
3. Cada equipe escaneia o seu QR Code. Se o computador perguntar se deve aceitar conexões de entrada, responda que sim: é isso que permite a entrada dos celulares.
4. **Começar**, ouvir, responder. Artista, título e ano valem um ponto cada um. Empate no primeiro lugar? Clique em **Desempate** no pódio: só os participantes ou equipes empatados respondem, com uma tentativa por rodada, e ganha quem enviar primeiro o título certo.

Deixe a janela do terminal aberta enquanto joga: se você a fechar, o jogo para.

| Comando | |
| --- | --- |
| `tubes` | Iniciar o jogo e abrir a tela principal |
| `tubes update` | Baixar a versão mais recente |
| `tubes version` | Mostrar a versão |
| `tubes help` | Listar os comandos |

<a id="update"></a>

## Atualização

Quando existe uma nova versão, o jogo avisa ao ser iniciado: digite <kbd>U</kbd> e pressione <kbd>Enter</kbd> para instalá-la, ou pressione só <kbd>Enter</kbd> para jogar. O histórico de partidas é mantido. Se o download falhar, sua versão atual continua como está.

<a id="uninstall"></a>

## Desinstalação

Exclua a pasta do jogo e o comando `tubes`. A pasta também contém o histórico de partidas (`history.json`).

```bash
rm -r ~/.tubes-et-bobines ~/.local/bin/tubes
```

No Windows, no PowerShell:

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\tubes-et-bobines"
```

<a id="configuration"></a>

## Configuração

A maioria das configurações fica na tela principal, no ícone de engrenagem: idioma, acesso pelo 4G / 5G, QR Code da rede Wi-Fi, controle por outro dispositivo.

Algumas variáveis de ambiente cuidam do resto:

| Variável | Padrão | |
| --- | --- | --- |
| `PORT` | `80`; depois, de `8080` a `8082` | Porta do jogo |
| `HOST` | todas as redes | Endereço em que o jogo escuta. `127.0.0.1` deixa os celulares de fora. |
| `HISTORY` | `history.json`, na pasta do jogo | Arquivo do histórico de partidas |
| `NO_COLOR` | | Sem cores no terminal |

```bash
PORT=3000 tubes
```

> [!NOTE]
> O acesso pelo 4G / 5G abre um endereço temporário na internet por meio da Cloudflare, fechado junto com o jogo. Defina uma senha: sem ela, qualquer pessoa que tenha o endereço pode entrar.

<a id="troubleshooting"></a>

## Solução de problemas

<details>
<summary><b>Um celular não consegue abrir a página</b></summary>

Verifique se ele está na mesma rede Wi-Fi do computador, e não em uma rede de “convidados”, que muitas vezes isola os dispositivos uns dos outros. Uma VPN no celular ou no computador também pode bloquear a conexão. Se o endereço terminado em `.local` não funcionar, use o endereço numérico exibido abaixo dele.
</details>

<details>
<summary><b>O endereço termina em <code>:8080</code></b></summary>

A porta habitual está ocupada ou reservada. Tudo funciona da mesma forma, e os QR Codes já levam isso em conta.
</details>

<details>
<summary><b>Um trecho não carrega</b></summary>

Clique em **Tentar de novo**. Os trechos vêm da internet durante a partida, então verifique a conexão. **Pular esta rodada** segue em frente.

Se a falha for no próprio Deezer, **Jogar sem Deezer** substitui as músicas e as trilhas de filmes por imagens de filmes e trechos de vídeo, desde que **Filmes e TV** faça parte da partida. Veja também [a nota sobre o Deezer](#legal).
</details>

<details>
<summary><b>Não há trechos de vídeo</b></summary>

O FFmpeg não está instalado: veja [Programas opcionais](#optional-programs).
</details>

<details>
<summary><b><code>tubes</code>: comando não encontrado</b></summary>

Abra uma nova janela do terminal. Se isso não bastar, adicione `~/.local/bin` ao seu `PATH`.
</details>

<a id="development"></a>

## Desenvolvimento

```bash
git clone https://github.com/louislgtpro/tubes-et-bobines.git
cd tubes-et-bobines
bun tubes.js
```

Sem dependências, nada para compilar. `bun test` joga partidas reais em cerca de um minuto e precisa de internet.

| | |
| --- | --- |
| `tubes.js` | O comando `tubes`: inicialização e atualizações |
| `src/` | O servidor (partidas, trechos, celulares) e as regras (sorteio dos títulos, correção das respostas, múltipla escolha) |
| `public/` | As páginas da tela principal e dos celulares |
| `lang/` | Um arquivo por idioma |
| `data/` | O catálogo, um título por linha: músicas, trilhas de filmes, imagens de filmes, trechos de vídeo |
| `data/titles.json` | Títulos de filmes e séries: em inglês, no idioma original e os outros nomes aceitos como resposta |
| `tests/` | `bun test` |
| `catalogue/` | Os scripts Python que montaram o catálogo e suas listas escritas à mão (`lists/`), desnecessários para jogar |

<a id="contributing"></a>

### Como contribuir

- **Um ano errado, um título no gênero errado, uma resposta certa recusada?** [Abra uma issue](https://github.com/louislgtpro/tubes-et-bobines/issues).
- **Uma tradução esquisita?** Edite o arquivo em `lang/` ou o README do seu idioma em `docs/`. As traduções ainda não foram revisadas por falantes nativos, por isso correções são muito bem-vindas.
- **Um novo idioma?** Copie `lang/en.json`, traduza-o, adicione o idioma a `public/i18n.js`, coloque uma tradução deste README em `docs/` e depois execute `bun test tests/lang.test.js`.
- **Outro comentário ou sugestão?** Escreva para llegoutpro@gmail.com.

As mudanças de cada versão estão listadas em [CHANGELOG.md](../CHANGELOG.md).

<a id="legal"></a>

## Avisos legais

Esta é uma tradução: em caso de dúvida, prevalece a [versão em inglês](../README.md#legal).

**O código** está sob a [Licença MIT](../LICENSE). Essa licença não abrange nenhuma música, filme, série, imagem ou marca.

**As obras.** Este repositório não contém nenhum áudio, nenhum vídeo nem imagens de filmes. Durante uma partida, o computador solicita prévias ao Deezer e à Apple e imagens ao TMDB. Elas pertencem aos respectivos titulares de direitos. O projeto não tem nenhum acordo com esses serviços e não concede nenhum direito sobre o conteúdo deles.

**Somente para uso privado.** Com as músicas, os trechos e as imagens que carrega, o jogo só deve ser usado em ambiente privado: em casa, gratuitamente, em família e entre amigos. Qualquer uso em público, em um estabelecimento, em um evento, em uma transmissão ao vivo ou com fins lucrativos é proibido sem a autorização prévia dos titulares de direitos. Os termos de uso do Deezer, da Apple e do TMDB se aplicam a você, mesmo em ambiente privado, e cabe a você cumpri-los.

> [!IMPORTANT]
> Em dezembro de 2026, o Deezer [escreveu em uma resposta em seu fórum](https://web.archive.org/web/20261221073927/https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699) que o acesso sem autenticação à sua API pública terminaria em janeiro de 2027. Desde então, essa resposta foi reescrita: agora diz que [o Deezer está revisando o cronograma](https://en.deezercommunity.com/features-feedback-44/permission-to-use-deezer-30-second-previews-in-a-music-quiz-game-app-not-video-83699). Nem o encerramento nem uma data estão confirmados. As músicas e as trilhas de filmes, cerca de três quartos do catálogo, vêm de lá e podem parar de tocar sem aviso. As imagens de filmes e os trechos de vídeo não dependem dele. Se o Deezer encerrar esse acesso, outra fonte de música será buscada.

**Privacidade.** Os nomes, as respostas e as pontuações ficam no seu computador. Durante uma partida, Deezer, Apple e TMDB recebem solicitações e, portanto, o seu endereço IP. Ao ser iniciado, o jogo consulta o GitHub para saber se existe uma nova versão. Se você ativar o acesso pelo 4G / 5G, o tráfego de quem o utiliza passa pela Cloudflare.

**Créditos**

- Imagens de filmes: <a href="https://www.themoviedb.org"><img src="../public/tmdb.svg" alt="TMDB" height="12"></a>. <span lang="en" dir="ltr">This application uses TMDB and the TMDB APIs but is not endorsed, certified, or otherwise approved by TMDB.</span>
- Prévias das músicas e capas dos álbuns: [Deezer](https://www.deezer.com). Prévias de filmes e séries: <span lang="en" dir="ltr">Provided courtesy of iTunes.</span>
- Títulos, datas e créditos: [Wikidata](https://www.wikidata.org) e [MusicBrainz](https://musicbrainz.org), domínio público (CC0). Títulos de lançamento na Espanha e no Brasil: Wikipédia em [espanhol](https://es.wikipedia.org) e em [português](https://pt.wikipedia.org) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)).
- Fonte tipográfica: [Jost](https://indestructibletype.com/Jost.html), [SIL Open Font License](../public/jost-OFL.txt).

Tubes & Bobines é um projeto independente, não afiliado a nenhuma das empresas mencionadas. Os avisos completos estão no jogo, no canto inferior esquerdo da tela principal.
