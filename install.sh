#!/bin/sh
# Installs or updates Tubes & Bobines on macOS and Linux:
#   curl -fsSL https://raw.githubusercontent.com/louislgtpro/tubes-et-bobines/main/install.sh | sh
# Options, as environment variables: TUBES_SOURCE (archive to install, address or file), NO_COLOR.
set -u

REPO="https://github.com/louislgtpro/tubes-et-bobines"
SOURCE="${TUBES_SOURCE:-$REPO/releases/latest/download/tubes-et-bobines.tar.gz}"
DIR="$HOME/.tubes-et-bobines"
BIN="$HOME/.local/bin"

if [ -t 1 ] && [ -z "${NO_COLOR:-}" ]; then
  B=$(printf '\033[1m') D=$(printf '\033[2m') CORAL=$(printf '\033[38;5;209m') SUN=$(printf '\033[38;5;220m') TEAL=$(printf '\033[38;5;43m') RED=$(printf '\033[31m') N=$(printf '\033[0m')
else
  B='' D='' CORAL='' SUN='' TEAL='' RED='' N=''
fi

say() { printf '  %s\n' "$*"; }
ok() { say "${TEAL}✓$N $*"; }
fail() { printf '\n  %s✗ %s%s\n\n' "$RED" "$*" "$N" >&2; exit 1; }
has() { command -v "$1" >/dev/null 2>&1; }
# With "curl | sh" the script itself is on standard input: questions go through the terminal.
interactive() { [ -t 1 ] && (: </dev/tty) 2>/dev/null; }

logo() {
  cat <<EOF

  ${SUN}▀▀█▀▀ █   █ █▀▀▀▄ █▀▀▀▀ ▄▀▀▀▀       ▄▀▀▄$N
    ${SUN}█   █   █ █▄▄▄▀ █▄▄▄  ▀▄▄▄        ▀▄▀$N
    ${SUN}█   █   █ █   █ █         █       █ ▀▄▀$N
    ${SUN}▀    ▀▀▀  ▀▀▀▀  ▀▀▀▀▀ ▀▀▀▀         ▀▀ ▀$N
  ${CORAL}█▀▀▀▄ ▄▀▀▀▄ █▀▀▀▄  ▀█▀  █   █ █▀▀▀▀ ▄▀▀▀▀$N
  ${CORAL}█▄▄▄▀ █   █ █▄▄▄▀   █   █▀▄ █ █▄▄▄  ▀▄▄▄$N
  ${CORAL}█   █ █   █ █   █   █   █  ▀█ █         █$N
  ${CORAL}▀▀▀▀   ▀▀▀  ▀▀▀▀   ▀▀▀  ▀   ▀ ▀▀▀▀▀ ▀▀▀▀$N
  ${TEAL}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━$N
  ${D}The music, film and TV quiz for your living room$N

EOF
}

# step "What it does" command…: a turning reel while it runs, its output only if it fails.
step() {
  label=$1
  shift
  "$@" >"$WORK/log" 2>&1 </dev/null &
  pid=$!
  while [ -t 1 ] && kill -0 "$pid" 2>/dev/null; do
    for reel in ◐ ◓ ◑ ◒; do
      printf '\r  %s%s%s %s' "$SUN" "$reel" "$N" "$label"
      sleep 0.1
    done
  done
  if wait "$pid"; then
    [ ! -t 1 ] || printf '\r\033[K'
    ok "$label"
  else
    [ ! -t 1 ] || printf '\r\033[K'
    sed 's/^/    /' "$WORK/log" | tail -n 8 >&2
    fail "$label: failed. Nothing was changed."
  fi
}

install_bun() { curl -fsSL https://bun.sh/install | bash; }

download() {
  case $SOURCE in
    http://* | https://*) curl -fsSL --retry 2 "$SOURCE" -o "$WORK/game.tar.gz" ;;
    *) cp "$SOURCE" "$WORK/game.tar.gz" ;;
  esac
}

# Unpacked next to the current version and started once, so that a broken download never replaces a working game.
unpack() {
  rm -rf "$DIR/app.new"
  mkdir -p "$DIR/app.new" && tar -xzf "$WORK/game.tar.gz" -C "$DIR/app.new" && bun "$DIR/app.new/tubes.js" version >"$WORK/version"
}

# The past games live in $DIR, outside of the folder that is replaced.
swap() {
  rm -rf "$DIR/app.old"
  [ ! -d "$DIR/app" ] || mv "$DIR/app" "$DIR/app.old" || return 1
  if mv "$DIR/app.new" "$DIR/app"; then rm -rf "$DIR/app.old"; else mv "$DIR/app.old" "$DIR/app"; return 1; fi
}

add_command() {
  mkdir -p "$BIN" && cat >"$BIN/tubes" <<'EOF' && chmod +x "$BIN/tubes"
#!/bin/sh
# Tubes & Bobines
PATH="$PATH:$HOME/.bun/bin"
TUBES_HOME="$HOME/.tubes-et-bobines" exec bun "$HOME/.tubes-et-bobines/app/tubes.js" "$@"
EOF
}

# Adds ~/.local/bin to the PATH of the user's shell, once.
add_path() {
  line='export PATH="$HOME/.local/bin:$PATH"'
  case ${SHELL##*/} in
    zsh) rc="${ZDOTDIR:-$HOME}/.zshrc" ;;
    bash) if [ "$(uname -s)" = Darwin ]; then rc="$HOME/.bash_profile"; else rc="$HOME/.bashrc"; fi ;;
    fish) rc="$HOME/.config/fish/config.fish" line='fish_add_path "$HOME/.local/bin"' ;;
    *) rc="$HOME/.profile" ;;
  esac
  mkdir -p "$(dirname "$rc")"
  grep -qsF "$line" "$rc" || printf '\n# Tubes & Bobines\n%s\n' "$line" >>"$rc"
}

optional() {
  has "$1" || [ -x "/opt/homebrew/bin/$1" ] || [ -x "/usr/local/bin/$1" ] || say "$D  Optional, $2: $3$N"
}

main() {
  case $(uname -s) in
    Darwin | Linux) ;;
    *) fail "This script is for macOS and Linux. On Windows, see $REPO#install" ;;
  esac
  for tool in curl tar; do has "$tool" || fail "$tool is missing. Install it, then try again."; done
  PATH="$PATH:$HOME/.bun/bin"
  has bun || has unzip || fail "unzip is missing. Install it, then try again." # Bun's installer needs it
  if [ -e "$BIN/tubes" ] && ! grep -q "Tubes & Bobines" "$BIN/tubes"; then fail "Another program already uses the name $BIN/tubes. Nothing was changed."; fi
  WORK=$(mktemp -d) || fail "Could not create a temporary folder."
  trap 'rm -rf "$WORK" "$DIR/app.new"' EXIT
  trap 'exit 130' INT TERM

  if [ -z "${TUBES_UPDATE:-}" ]; then
    logo
    say "The game     $B~/.tubes-et-bobines$N"
    say "The command  ${B}tubes$N, in ~/.local/bin"
    has bun || say "Bun          ${B}~/.bun$N, the free program that runs the game (https://bun.sh)"
    if interactive; then
      printf '\n  %sEnter%s to install, %sCtrl+C%s to cancel ' "$B" "$N" "$B" "$N"
      read -r _ </dev/tty || exit 1
    fi
    echo
  fi

  has bun || step "Bun" install_bun
  has bun || fail "Bun could not be installed. Follow https://bun.sh, then try again."
  step "Download" download
  step "Check" unpack
  step "Installation" swap
  add_command || fail "Could not write $BIN/tubes"
  [ -z "${TUBES_UPDATE:-}" ] || return 0

  ok "Tubes & Bobines $(cat "$WORK/version")"
  if has brew || [ "$(uname -s)" = Darwin ]; then
    optional ffmpeg "for film and TV clips" "brew install ffmpeg"
    optional cloudflared "for players on 4G / 5G" "brew install cloudflared"
  else
    optional ffmpeg "for film and TV clips" "https://ffmpeg.org/download.html"
    optional cloudflared "for players on 4G / 5G" "https://github.com/cloudflare/cloudflared#installing-cloudflared"
  fi
  where=""
  case ":$PATH:" in *":$BIN:"*) ;; *) add_path && where=", in a new terminal window" ;; esac
  printf '\n  To play: %stubes%s%s\n\n' "$B$CORAL" "$N" "$where"
  if interactive; then
    printf '  Start the game now? [Y/n] '
    read -r reply </dev/tty || reply=n
    case $reply in [nN]*) echo ;; *) rm -rf "$WORK"; exec "$BIN/tubes" </dev/tty ;; esac
  fi
}

main "$@"
exit
