#!/usr/bin/env bash
# Cloud Phone — macOS auto-install (Homebrew)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib/tui.sh
source "$SCRIPT_DIR/lib/tui.sh"
# shellcheck source=lib/common.sh
source "$SCRIPT_DIR/lib/common.sh"

REPO_ROOT="$(cp_get_repo_root "$SCRIPT_DIR")"
APP_VERSION="$(cp_read_version "$REPO_ROOT")"

OPT_NODE=1
OPT_NPM=1
OPT_JDK=0
OPT_BREW_TOOLS=0
OPT_MESON=0
OPT_BUILD_SERVER=0

macos_has_brew() {
  command -v brew >/dev/null 2>&1
}

macos_ensure_brew() {
  if macos_has_brew; then
    tui_log ok "Homebrew is installed"
    return 0
  fi
  tui_log info "Installing Homebrew..."
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)" </dev/tty || return 1
  if [ -x /opt/homebrew/bin/brew ]; then
    eval "$(/opt/homebrew/bin/brew shellenv)"
  elif [ -x /usr/local/bin/brew ]; then
    eval "$(/usr/local/bin/brew shellenv)"
  fi
  macos_has_brew
}

macos_brew_install() {
  local formula="$1"
  if brew list --formula "$formula" &>/dev/null; then
    tui_log ok "brew: $formula is installed"
    return 0
  fi
  tui_run "brew install $formula" brew install "$formula"
}

macos_configure_options() {
  if ! tui_menu "Choose installation mode" \
    "Recommended: Node + npm (bundled ADB, browser casting)" \
    "Full: Node + npm + OpenJDK + build scrcpy-server" \
    "Custom: pick items individually"; then
    exit 0
  fi
  case "${TUI_MENU_CHOICE:-1}" in
    1) OPT_NODE=1; OPT_NPM=1;;
    2) OPT_NODE=1; OPT_NPM=1; OPT_JDK=1; OPT_BUILD_SERVER=1;;
    3)
      tui_confirm "Node.js (brew node@22)" y && OPT_NODE=1 || OPT_NODE=0
      tui_confirm "npm install" y && OPT_NPM=1 || OPT_NPM=0
      tui_confirm "OpenJDK 17 (brew)" n && OPT_JDK=1 || OPT_JDK=0
      tui_confirm "Meson + Ninja (brew)" n && OPT_MESON=1 || OPT_MESON=0
      tui_confirm "Build scrcpy-server" n && OPT_BUILD_SERVER=1 || OPT_BUILD_SERVER=0
      ;;
  esac
}

macos_install_node() {
  if cp_check_node; then
    tui_log ok "Node $(node -v)"
    return 0
  fi
  macos_ensure_brew || return 1
  macos_brew_install "node@22" || macos_brew_install "node" || return 1
  if [ -d "$(brew --prefix node@22 2>/dev/null)/bin" ]; then
    tui_log info 'Add eval "$(brew --prefix node@22)/bin" to your shell config'
  fi
  cp_check_node
}

macos_install_jdk() {
  if [ -d "/Applications/Android Studio.app/Contents/jbr/Contents/Home" ]; then
    tui_log ok "Android Studio JBR detected"
    return 0
  fi
  macos_ensure_brew || return 1
  macos_brew_install "openjdk@17"
  tui_log info 'export JAVA_HOME="$(brew --prefix openjdk@17)/libexec/openjdk.jdk/Contents/Home"'
}

macos_run_install() {
  if [ "$OPT_NODE" = 1 ] || [ "$OPT_JDK" = 1 ] || [ "$OPT_MESON" = 1 ]; then
    macos_ensure_brew || tui_log warn "No Homebrew; install Node/JDK manually"
  fi

  [ "$OPT_NODE" = 1 ] && macos_install_node || true
  [ "$OPT_JDK" = 1 ] && macos_install_jdk || true

  if [ "$OPT_MESON" = 1 ]; then
    macos_brew_install meson
    macos_brew_install ninja
  fi

  cp_ensure_env_file "$REPO_ROOT"

  if [ "$OPT_NPM" = 1 ]; then
    cp_check_node || { tui_log err "Node 18+ is required"; exit 1; }
    cp_npm_install_all "$REPO_ROOT"
  fi

  if [ "$OPT_BUILD_SERVER" = 1 ]; then
    local sdk="$HOME/Library/Android/sdk"
    if [ -d "$sdk" ]; then
      export ANDROID_HOME="$sdk"
      export ANDROID_SDK_ROOT="$sdk"
    fi
    cp_try_build_scrcpy_server "$REPO_ROOT" || tui_log warn "Build failed; install Android Studio or cmdline-tools"
  fi

  cp_export_android_env_hint
}

main() {
  tui_banner "$APP_VERSION"
  tui_box_open "Environment check · macOS"
  tui_box_line "System: $(sw_vers -productName 2>/dev/null) $(sw_vers -productVersion 2>/dev/null)"
  tui_box_line "Chip: $(uname -m)"
  macos_has_brew && tui_box_line "Homebrew: yes" || tui_box_line "Homebrew: no"
  cp_check_node && tui_box_line "Node: $(node -v)" || tui_box_line "Node: not installed"
  tui_box_close
  tui_pause

  macos_configure_options
  tui_confirm "Start installation" y || exit 0
  macos_run_install
  cp_finish_screen "$REPO_ROOT"
}

main "$@"
