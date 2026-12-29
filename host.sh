#!/usr/bin/env bash
# Start / stop the Cloud Phone console on this PC without Docker.
#
#   ./host.sh start     start backend + web console in the background
#   ./host.sh stop      stop both
#   ./host.sh restart   stop then start
#   ./host.sh status    show whether each part is running
#
# Logs are written to logs/backend.log and logs/web.log.
set -u

ROOT="$(cd "$(dirname "$0")" && pwd)"
LOG_DIR="$ROOT/logs"
BACKEND_PID_FILE="$LOG_DIR/backend.pid"
WEB_PID_FILE="$LOG_DIR/web.pid"

is_running() {
  [ -f "$1" ] && kill -0 "$(cat "$1")" 2>/dev/null
}

start() {
  mkdir -p "$LOG_DIR"

  if is_running "$BACKEND_PID_FILE"; then
    echo "Backend is already running (pid $(cat "$BACKEND_PID_FILE"))."
  else
    ( cd "$ROOT/backend/node" && exec nohup node src/index.js >"$LOG_DIR/backend.log" 2>&1 ) &
    echo $! >"$BACKEND_PID_FILE"
    echo "Backend started:  http://localhost:3000  (log: logs/backend.log)"
  fi

  if is_running "$WEB_PID_FILE"; then
    echo "Web console is already running (pid $(cat "$WEB_PID_FILE"))."
  else
    ( cd "$ROOT/frontend/web" && exec nohup ./node_modules/.bin/vite --port 5174 --strictPort >"$LOG_DIR/web.log" 2>&1 ) &
    echo $! >"$WEB_PID_FILE"
    echo "Web console started: https://localhost:5174  (log: logs/web.log)"
  fi

  echo
  echo "Open https://localhost:5174 in your browser."
  echo "First time only: the browser warns about the self-signed certificate."
  echo "Click Advanced, then Continue to localhost."
}

stop() {
  stopped=0
  for pid_file in "$BACKEND_PID_FILE" "$WEB_PID_FILE"; do
    if is_running "$pid_file"; then
      kill "$(cat "$pid_file")" 2>/dev/null
      echo "Stopped $(basename "$pid_file" .pid)."
      stopped=1
    fi
    rm -f "$pid_file"
  done
  if [ "$stopped" -eq 0 ]; then
    echo "Nothing was running."
  fi
  # Give the ports a moment to be released so a restart cannot hit EADDRINUSE.
  sleep 1
}

status() {
  if curl -sf -o /dev/null http://localhost:3000/health; then
    echo "Backend: running (http://localhost:3000)"
  else
    echo "Backend: NOT running"
  fi
  if curl -sfk -o /dev/null https://localhost:5174/; then
    echo "Web:     running (https://localhost:5174)"
  else
    echo "Web:     NOT running"
  fi
}

case "${1:-start}" in
  start) start ;;
  stop) stop ;;
  restart) stop; sleep 1; start ;;
  status) status ;;
  *)
    echo "Usage: ./host.sh [start|stop|restart|status]"
    exit 1
    ;;
esac