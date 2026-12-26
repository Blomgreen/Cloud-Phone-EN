FROM node:22-bookworm-slim

WORKDIR /app

# T-415: run as non-root inside the container. uid/gid fixed at 10001 so host bind mounts line up on permissions.
# Every step needing root (apt / npm / pip / chmod) must stay before the final USER.
RUN groupadd --gid 10001 cloudphone \
  && useradd --uid 10001 --gid 10001 --create-home \
    --home-dir /home/cloudphone --shell /usr/sbin/nologin cloudphone

RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    android-tools-adb \
    python3 \
    python3-pip \
    openssl \
    libusb-1.0-0 \
  && rm -rf /var/lib/apt/lists/*

COPY backend/node/package*.json ./backend/node/
RUN npm --prefix backend/node ci --omit=dev

COPY backend/assets/ios/requirements.txt ./backend/assets/ios/requirements.txt
RUN apt-get update \
  && apt-get install -y --no-install-recommends \
    gcc \
    g++ \
    python3-dev \
    libffi-dev \
    libssl-dev \
  && python3 -m pip install --no-cache-dir --break-system-packages \
    -r backend/assets/ios/requirements.txt \
  && apt-get purge -y --auto-remove gcc g++ python3-dev libffi-dev libssl-dev \
  && rm -rf /var/lib/apt/lists/*

COPY . .

# Bundled platform-tools may ship without +x on some platforms; fix when present.
RUN set -e; \
  for adb in \
    backend/bin/adb/platform-tools-latest-linux/platform-tools/adb \
    backend/bin/adb/platform-tools-latest-darwin/platform-tools/adb; \
  do \
    if [ -f "$adb" ]; then chmod +x "$adb"; fi; \
  done

# T-415: hand the runtime-writable locations to cloudphone, then drop to USER.
# /app must be writable too: adb-path.js:41 chmods +x onto the bundled adb at runtime, and the scrcpy build script
# writes artifacts under backend/bin; /data is the persistent data directory (auth.key, sqlite).
# HOME must be writable, otherwise adb cannot generate ~/.android/adbkey and adb fails to start in the container.
RUN mkdir -p /data \
  && chown -R 10001:10001 /app /data /home/cloudphone

ENV NODE_ENV=production
ENV CLOUD_PHONE_PREFER_SYSTEM_ADB=1
ENV CLOUD_PHONE_PYTHON=python3
# T-415: data directory externalized as a volume so container rebuilds keep data; permissions were handed to 10001 in the previous step
ENV CLOUD_PHONE_DATA_DIR=/data
ENV HOME=/home/cloudphone
VOLUME ["/data"]

USER 10001
CMD ["npm", "--prefix", "backend/node", "run", "start"]
