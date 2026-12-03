FROM node:24-alpine

ENV NODE_ENV=production \
    PORT=4000 \
    HOST=0.0.0.0

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci --omit=dev && npm cache clean --force

COPY src ./src
COPY data/apps.json ./data/apps.json
COPY downloads/README.md ./downloads/README.md

# Writable locations for the unprivileged user. /data/stats is pre-created so a
# fresh named volume mounted there inherits node ownership.
RUN mkdir -p /app/data/stats /app/downloads /data/stats /data/downloads \
    && chown -R node:node /app/data/stats /app/downloads /data/stats

USER node
EXPOSE 4000

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD wget -q -O /dev/null "http://127.0.0.1:${PORT:-4000}/api/health" || exit 1

CMD ["node", "src/server.js"]
