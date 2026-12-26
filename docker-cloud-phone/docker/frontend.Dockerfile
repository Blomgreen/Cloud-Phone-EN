FROM node:20-bookworm-slim

WORKDIR /app

# T-415: same uid as the backend image (10001) so sharing host directories does not conflict;
# the root-requiring npm install completes before USER.
RUN groupadd --gid 10001 cloudphone \
  && useradd --uid 10001 --gid 10001 --create-home \
    --home-dir /home/cloudphone --shell /usr/sbin/nologin cloudphone

COPY frontend/web/package*.json ./frontend/web/
RUN npm --prefix frontend/web ci

COPY . .

# T-415: npm run start first runs vite build writing frontend/web/dist, then starts server.mjs;
# and the certificate cache lands in frontend/web/.tls — both under /app, so all of /app goes to 10001.
RUN chown -R 10001:10001 /app /home/cloudphone

ENV NODE_ENV=production
ENV HOME=/home/cloudphone

USER 10001
CMD ["npm", "--prefix", "frontend/web", "run", "start"]
