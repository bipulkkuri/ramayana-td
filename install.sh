#!/usr/bin/env bash
set -euo pipefail

NODE_VERSION="v22.14.0"
MIN_NODE_MAJOR=20
START_DEV=false
USE_SYSTEM_PKG=false

for arg in "$@"; do
  case "$arg" in
    --start)
      START_DEV=true
      ;;
    --system)
      USE_SYSTEM_PKG=true
      ;;
    -h|--help)
      printf 'Usage: %s [--start] [--system]\n' "$0"
      printf '  --start   Launch the Vite dev server after installation.\n'
      printf '  --system  Install Node.js via OS package manager instead of ~/.local/node.\n'
      exit 0
      ;;
    *)
      printf 'Unknown option: %s\n' "$arg" >&2
      exit 1
      ;;
  esac
done

SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR" || exit 1

TMP_DIR=""
cleanup() {
  if [[ -n "$TMP_DIR" && -d "$TMP_DIR" ]]; then
    rm -rf -- "$TMP_DIR"
  fi
}
trap cleanup EXIT

if [[ -d "$HOME/.local/node/bin" ]]; then
  PATH="$HOME/.local/node/bin:$PATH"
  export PATH
fi

has_valid_node() {
  if ! command -v node >/dev/null 2>&1 || ! command -v npm >/dev/null 2>&1; then
    return 1
  fi
  local raw_ver major_ver
  raw_ver="$(node -v)"
  raw_ver="${raw_ver#v}"
  major_ver="${raw_ver%%.*}"
  [[ "$major_ver" =~ ^[0-9]+$ ]] && (( major_ver >= MIN_NODE_MAJOR ))
}

install_node_via_pkg_manager() {
  if command -v pacman >/dev/null 2>&1; then
    sudo pacman -Sy --needed --noconfirm archlinux-keyring cachyos-keyring 2>/dev/null || true
    sudo pacman -Syu --needed --noconfirm nodejs npm
  elif command -v apt-get >/dev/null 2>&1; then
    sudo apt-get update && sudo apt-get install -y nodejs npm
  elif command -v dnf >/dev/null 2>&1; then
    sudo dnf install -y nodejs npm
  elif command -v brew >/dev/null 2>&1; then
    brew install node
  else
    printf 'Unsupported package manager. Install Node.js >= %d manually.\n' "$MIN_NODE_MAJOR" >&2
    exit 1
  fi
}

install_node_userspace() {
  local os_name arch_name node_arch archive_name sha_line
  os_name="$(uname -s)"
  arch_name="$(uname -m)"

  if [[ "$os_name" != "Linux" ]]; then
    install_node_via_pkg_manager
    return
  fi

  case "$arch_name" in
    x86_64|amd64)
      node_arch="x64"
      ;;
    aarch64|arm64)
      node_arch="arm64"
      ;;
    *)
      printf 'Unsupported CPU architecture %s; trying package manager...\n' "$arch_name"
      install_node_via_pkg_manager
      return
      ;;
  esac

  for tool in curl tar xz sha256sum; do
    if ! command -v "$tool" >/dev/null 2>&1; then
      printf 'Missing required tool "%s" for userspace Node install.\n' "$tool" >&2
      exit 1
    fi
  done

  archive_name="node-${NODE_VERSION}-linux-${node_arch}.tar.xz"
  TMP_DIR="$(mktemp -d)"

  printf 'Downloading Node.js %s (%s) to %s/.local/node...\n' "$NODE_VERSION" "$node_arch" "$HOME"
  curl -fsSL "https://nodejs.org/dist/${NODE_VERSION}/${archive_name}" -o "${TMP_DIR}/${archive_name}"
  curl -fsSL "https://nodejs.org/dist/${NODE_VERSION}/SHASUMS256.txt" -o "${TMP_DIR}/SHASUMS256.txt"

  sha_line="$(grep "  ${archive_name}\$" "${TMP_DIR}/SHASUMS256.txt" || true)"
  if [[ -z "$sha_line" ]]; then
    printf 'Could not find checksum entry for %s.\n' "$archive_name" >&2
    exit 1
  fi

  printf '%s\n' "$sha_line" > "${TMP_DIR}/verify.sha256"
  (
    cd "$TMP_DIR" || exit 1
    sha256sum -c verify.sha256
  )

  rm -rf -- "$HOME/.local/node"
  mkdir -p "$HOME/.local/node"
  tar -xJf "${TMP_DIR}/${archive_name}" -C "$HOME/.local/node" --strip-components=1

  PATH="$HOME/.local/node/bin:$PATH"
  export PATH
  if command -v fish >/dev/null 2>&1; then
    fish -c 'fish_add_path "$HOME/.local/node/bin"' 2>/dev/null || true
  fi
  printf 'Installed Node.js %s and npm %s in %s/.local/node.\n' "$(node -v)" "$(npm -v)" "$HOME"
}

if has_valid_node; then
  printf 'Found Node.js %s and npm %s.\n' "$(node -v)" "$(npm -v)"
elif [[ "$USE_SYSTEM_PKG" == true ]]; then
  install_node_via_pkg_manager
else
  install_node_userspace
fi

printf 'Installing npm dependencies...\n'
npm install

printf 'Verifying TypeScript and Vite build...\n'
npm run build

printf '\nSetup complete! Start the dev server with:\n  npm run dev\n'

if [[ "$START_DEV" == true ]]; then
  exec npm run dev 
fi

if ! env PATH="${PATH#"$HOME/.local/node/bin:"}" command -v npm >/dev/null 2>&1; then
  printf '\nTo use npm directly in this terminal, add Node to your PATH:\n'
  printf '  fish: fish_add_path ~/.local/node/bin\n'
  printf '  bash/zsh: export PATH="$HOME/.local/node/bin:$PATH"\n'
  printf 'Or start directly with:\n  ./install.sh --start\n'
fi
