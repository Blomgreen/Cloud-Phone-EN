#!/usr/bin/env bash
# Cloud Phone — Linux auto-install (Debian/Ubuntu/Alpine/Fedora/RHEL/Arch/openSUSE/Void, etc.)

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
# shellcheck source=lib/tui.sh
source "$SCRIPT_DIR/lib/tui.sh"
# shellcheck source=lib/common.sh
source "$SCRIPT_DIR/lib/common.sh"
# shellcheck source=lib/linux-distro.sh
source "$SCRIPT_DIR/lib/linux-distro.sh"

REPO_ROOT="$(cp_get_repo_root "$SCRIPT_DIR")"
APP_VERSION="$(cp_read_version "$REPO_ROOT")"

OPT_NODE=1
OPT_NPM=1
OPT_JDK=0
OPT_ANDROID=0
OPT_MESON=0
OPT_BUILD_SERVER=0

linux_show_plan() {
  tui_clear
  tui_box_open "Installation plan · $LINUX_ID ($LINUX_PKG_MGR)"
  tui_box_line "Distribution: ${LINUX_ID:-unknown} ${LINUX_VERSION_ID:-}"
  tui_box_line "Package family: ${LINUX_PKG_FAMILY:-unknown}"
  tui_box_line "Repository: $REPO_ROOT"
  tui_box_line ""
  [ "$OPT_NODE" = 1 ] && tui_box_line "[x] Node.js 18+"
  [ "$OPT_NPM" = 1 ] && tui_box_line "[x] npm dependencies (root/backend/frontend)"
  [ "$OPT_JDK" = 1 ] && tui_box_line "[x] JDK 17+ (build scrcpy-server)"
  [ "$OPT_ANDROID" = 1 ] && tui_box_line "[x] Android SDK hints/system packages"
  [ "$OPT_MESON" = 1 ] && tui_box_line "[x] Meson + Ninja (optional desktop client)"
  [ "$OPT_BUILD_SERVER" = 1 ] && tui_box_line "[x] Build the modified scrcpy-server now"
  tui_box_close
}

linux_configure_options() {
  if ! tui_menu "Choose installation mode" \
    "Recommended: Node + npm (browser casting, using the repo's bundled ADB)" \
    "Full: Node + npm + JDK + Android SDK hints + build server" \
    "Custom: pick items individually"; then
    exit 0
  fi
  case "${TUI_MENU_CHOICE:-1}" in
    1)
      OPT_NODE=1; OPT_NPM=1; OPT_JDK=0; OPT_ANDROID=0; OPT_MESON=0; OPT_BUILD_SERVER=0;;
    2)
      OPT_NODE=1; OPT_NPM=1; OPT_JDK=1; OPT_ANDROID=1; OPT_MESON=0; OPT_BUILD_SERVER=1;;
    3)
      tui_clear
      tui_box_open "Custom components"
      tui_confirm "Install/check Node.js 18+" y && OPT_NODE=1 || OPT_NODE=0
      tui_confirm "npm install project dependencies" y && OPT_NPM=1 || OPT_NPM=0
      tui_confirm "Install JDK 17+" n && OPT_JDK=1 || OPT_JDK=0
      tui_confirm "Android SDK (system packages or instructions)" n && OPT_ANDROID=1 || OPT_ANDROID=0
      tui_confirm "Meson + Ninja" n && OPT_MESON=1 || OPT_MESON=0
      tui_confirm "Build the modified scrcpy-server" n && OPT_BUILD_SERVER=1 || OPT_BUILD_SERVER=0
      tui_box_close
      ;;
  esac
}

linux_run_install() {
  linux_detect_distro
  if [ "$LINUX_PKG_FAMILY" = unknown ]; then
    tui_log warn "Unrecognized distribution; only the npm steps will run"
  fi

  if [ "$OPT_NODE" = 1 ]; then
    linux_install_node || tui_log warn "Node is still <18 after install; use nvm/fnm to install Node 18+"
  fi

  if [ "$OPT_JDK" = 1 ]; then
    linux_install_jdk || tui_log warn "JDK install failed; you can set CLOUD_PHONE_JAVA_HOME"
  fi

  if [ "$OPT_ANDROID" = 1 ]; then
    tui_clear
    tui_box_open "Android SDK"
    linux_install_android_hint
    tui_box_close
  fi

  if [ "$OPT_MESON" = 1 ]; then
    linux_install_build_tools || tui_log warn "Meson/Ninja install failed"
  fi

  cp_ensure_env_file "$REPO_ROOT"

  if [ "$OPT_NPM" = 1 ]; then
    if ! cp_check_node; then
      tui_log err "Node 18+ is required for npm install"
      exit 1
    fi
    cp_npm_install_all "$REPO_ROOT"
  fi

  if [ "$OPT_BUILD_SERVER" = 1 ]; then
    cp_try_build_scrcpy_server "$REPO_ROOT" || tui_log warn "scrcpy-server build failed; check JDK/SDK"
  fi
}

main() {
  [ -t 0 ] || [ -t 1 ] || tui_log warn "Non-interactive terminal; some menus may be unavailable"

  tui_banner "$APP_VERSION"
  linux_detect_distro

  tui_box_open "Environment check"
  tui_box_line "Kernel: $(uname -sr)"
  tui_box_line "Architecture: $(uname -m)"
  tui_box_line "Distribution: ${LINUX_ID:-?} (${LINUX_PKG_FAMILY:-?} / ${LINUX_PKG_MGR:-?})"
  cp_check_node && tui_box_line "Node: $(node -v)" || tui_box_line "Node: not installed"
  tui_box_close
  tui_pause

  linux_configure_options
  linux_show_plan
  tui_confirm "Start installation" y || exit 0

  linux_run_install
  cp_finish_screen "$REPO_ROOT"
}

main "$@"
