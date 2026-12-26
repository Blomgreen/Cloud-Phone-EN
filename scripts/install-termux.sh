#!/usr/bin/env bash
# Cloud Phone — Termux (Android) install: runs like a Linux host, using pkg + npm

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
OPT_ADB=1

termux_show_plan() {
  tui_clear
  tui_box_open "Termux installation plan · Android (Linux)"
  tui_box_line "Termux: ${TERMUX_VERSION:-unknown}"
  tui_box_line "Architecture: $(uname -m)"
  tui_box_line "Repository: $REPO_ROOT"
  tui_box_line ""
  [ "$OPT_NODE" = 1 ] && tui_box_line "[x] Node.js (pkg)"
  [ "$OPT_NPM" = 1 ] && tui_box_line "[x] npm install"
  [ "$OPT_ADB" = 1 ] && tui_box_line "[x] android-tools (adb)"
  tui_box_close
}

termux_install_node() {
  if cp_check_node; then
    tui_log ok "Node is ready: $(node -v)"
    return 0
  fi

  tui_run "pkg install nodejs-lts" pkg install -y nodejs-lts || \
    tui_run "pkg install nodejs" pkg install -y nodejs

  cp_check_node || {
    tui_log err "Node 18+ is required; run: pkg install nodejs-lts"
    return 1
  }
}

termux_install_adb() {
  if command -v adb >/dev/null 2>&1; then
    tui_log ok "adb is ready: $(command -v adb)"
    return 0
  fi

  tui_run "pkg install android-tools" pkg install -y android-tools
  command -v adb >/dev/null 2>&1 || tui_log warn "adb not found; you can run pkg install android-tools manually"
}

termux_print_next_steps() {
  tui_clear
  tui_box_open "Termux next steps"
  tui_box_line "1. Enable Developer options → Wireless debugging on the phone"
  tui_box_line "2. adb pair / adb connect this device (or connect another phone via USB OTG)"
  tui_box_line "3. cd into the repo && npm run dev:backend"
  tui_box_line "4. Open http://127.0.0.1:3000 in a browser, or proot/chromium inside Termux"
  tui_box_line ""
  tui_box_line "Web casting: the repo already includes backend/bin/scrcpy/linux/scrcpy-server"
  tui_box_line "  If it still says not found: export CLOUD_PHONE_ROOT=\$PWD"
  tui_box_line ""
  tui_box_line "Optional: export CLOUD_PHONE_ADB_PATH=\$(which adb)"
  tui_box_close
}

main() {
  if [ -z "${TERMUX_VERSION:-}" ]; then
    tui_log err "This script is for Termux (Android) only."
    exit 1
  fi

  tui_banner "$APP_VERSION"
  tui_box_open "Environment check"
  tui_box_line "Host: Android (Termux / Linux)"
  tui_box_line "Termux: $TERMUX_VERSION"
  tui_box_line "Kernel: $(uname -sr)"
  tui_box_line "Architecture: $(uname -m)"
  cp_check_node && tui_box_line "Node: $(node -v)" || tui_box_line "Node: not installed"
  command -v adb >/dev/null 2>&1 && tui_box_line "adb: $(command -v adb)" || tui_box_line "adb: not installed"
  tui_box_close
  tui_pause

  termux_show_plan
  tui_confirm "Start installation" y || exit 0

  if [ "$OPT_NODE" = 1 ]; then
    termux_install_node
  fi

  if [ "$OPT_ADB" = 1 ]; then
    termux_install_adb
  fi

  cp_ensure_env_file "$REPO_ROOT"

  if [ "$OPT_NPM" = 1 ]; then
    cp_npm_install_all "$REPO_ROOT"
  fi

  cp_finish_screen "$REPO_ROOT"
  termux_print_next_steps
}

main "$@"
