# Cloud Phone EN — plain-language setup guide

You end up with: a web console on your PC that shows and controls Android phones
plugged into it by USB. No Docker experience assumed — every command below is
copy-paste, and each step says what "done" looks like.

## 0. What you need

- A PC (Windows 10+/11, macOS, or Linux) with a free USB port
- An Android phone and a **data** USB cable (pure charging cables won't work)
- About 30 minutes

## 1. Install Docker

*Skip this step if typing `docker --version` in a terminal already prints a version.*

- **Windows / macOS:** download [Docker Desktop](https://www.docker.com/products/docker-desktop/),
  install it, start it, and wait until the whale icon in the tray stops spinning.
- **Linux:** `curl -fsSL https://get.docker.com | sh` then `sudo systemctl enable --now docker`.

Done = a terminal (Windows: PowerShell) prints a version for `docker --version`.
Restart the terminal afterwards if you just installed it.

## 2. Install adb and authorize your phone

Docker runs in a box and cannot see USB ports by itself — it borrows the adb
server on your PC, so the phone must be authorized **on the PC first**.

1. Install adb (Android platform-tools):
   - Windows: `winget install Google.PlatformTools`
   - macOS: `brew install --cask android-platform-tools`
   - Linux: `sudo apt install adb` (or your distro's equivalent)
2. On the phone: Settings → About phone → tap **Build number** seven times →
   back → Settings → Developer options → enable **USB debugging**.
3. Plug the phone in by USB. A popup "Allow USB debugging?" appears **on the
   phone** — tick *Always allow from this computer* → **Allow**.
4. Done = `adb devices` prints a line with your phone's serial and the word
   `device` next to it.
   - `unauthorized` → run `adb devices` again and accept the popup on the phone.
   - empty list → try a different USB port, then a different cable (many cables
     are charging-only).

## 3. Download Cloud Phone and start the server

1. Get the code: <https://github.com/Blomgreen/Cloud-Phone-EN> → green **Code**
   button → **Download ZIP** → unzip it somewhere easy.
   (Or: `git clone https://github.com/Blomgreen/Cloud-Phone-EN.git`.)
2. Open a terminal **in the `docker-cloud-phone` folder** inside it.
3. Create a file named exactly `.env` in that folder containing these two lines:

   ```
   DOCKERHUB_NAMESPACE=ghcr.io/blomgreen
   IMAGE_TAG=v1.29.0-en
   ```

   These two lines point Docker at this English fork's ready-made images.
   (The `.env.example` shipped in the folder still points at the old Chinese
   build — that's why you write these two lines yourself.)
4. Start it: `docker compose up -d`
   The first run downloads two images; on a slow connection that can take
   ~10 minutes. Done = the prompt returns by itself.
5. Done = `docker compose ps` shows both services as running / `Up`.
6. If your phone was already plugged in **before** this step, run
   `docker compose restart backend` once so the server notices it.

## 4. Open the console

1. Browser → <https://localhost:5173>
2. "Your connection is not private" → **Advanced** → **Proceed to localhost**.
   The certificate is self-signed; this warning is normal.
3. First launch asks you to create the console password. Set it and remember it.
4. Your phone appears as a device card with a live screenshot of its screen.
   Click the card to mirror and control it.

## 5. Optional: control a phone from another phone

1. On the second phone, download `Cloud-Phone-EN-v1.29.0.apk` from
   <https://github.com/Blomgreen/Cloud-Phone-EN/releases/tag/v1.29.0-en>,
   allow "install unknown apps" when Android asks, and install it.
2. In the app set **Server address** = the PC's local network IP
   (Windows: `ipconfig` → IPv4 Address; macOS/Linux: `ip addr`) and
   **Port** = `3000`. Save, then **Enter console** with the same password.
3. PC and phone must be on the same network (same Wi-Fi/LAN).

## When something goes wrong

| Symptom | Fix |
|---|---|
| `docker: command not found` | Step 1 not finished, or the terminal wasn't restarted after installing |
| Browser cert warning | Advanced → Proceed to localhost |
| Device list stays empty | Phone not authorized (step 2.4), charging-only cable, or run `docker compose restart backend` |
| Forgot the console password | `docker compose down`, delete `docker-cloud-phone/data/cloud-phone.db`, `docker compose up -d` (password and sessions reset; devices re-appear) |
| Port already in use | Put free numbers in `.env` (`BACKEND_PORT=3000`, `FRONTEND_PORT=5173`), then `docker compose up -d` again |
| App says "Server is offline" | Wrong address: use the PC's LAN IP with port `3000`, same network as the phone |
| Images won't download | Corporate proxy/firewall; or retry — GHCR occasionally rate-limits anonymous pulls |

## Prefer no Docker at all? (source run)

Needs Node.js 20+ and the adb setup from step 2. The repository ships a
one-command host script for exactly this:

```bash
./host.sh start     # starts backend + web console in the background
./host.sh status    # shows whether each part is running
./host.sh stop      # stops both
./host.sh restart   # stop then start
```

Then open <https://localhost:5174> (same cert warning as above). Logs land in
`logs/backend.log` and `logs/web.log` if you ever need to look.

Prefer two terminals instead? That works too:

```bash
cd backend/node && npm install && node src/index.js   # terminal 1
cd frontend/web && npm install && npm run dev         # terminal 2
```