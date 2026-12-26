#!/usr/bin/env bash
# Cloud Phone — installer entry point (Linux / macOS / Termux)

set -euo pipefail
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

if [ -n "${TERMUX_VERSION:-}" ]; then
  exec bash "$SCRIPT_DIR/install-termux.sh" "$@"
fi

case "$(uname -s)" in
  Linux)
    exec bash "$SCRIPT_DIR/install-linux.sh" "$@";;
  Darwin)
    exec bash "$SCRIPT_DIR/install-macos.sh" "$@";;
  MINGW*|MSYS*|CYGWIN*)
    echo "Windows environment detected; run:"
    echo "  powershell -ExecutionPolicy Bypass -File scripts/install-windows.ps1"
    exit 1;;
  *)
    echo "Unsupported operating system: $(uname -s)"
    exit 1;;
esac
