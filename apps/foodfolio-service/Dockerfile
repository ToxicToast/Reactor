FROM docker.io/node:26-alpine

ENV NODE_ENV=production
WORKDIR /app

RUN addgroup --system foodfolio && adduser --system -G foodfolio foodfolio

COPY package.json package-lock.json ./
COPY workspace_modules ./workspace_modules
RUN npm install --omit=dev --no-audit --no-fund && npm cache clean --force

COPY --chown=foodfolio:foodfolio . .

USER foodfolio

EXPOSE 3013 50062

HEALTHCHECK --interval=15s --timeout=3s --start-period=30s --retries=3 \
  CMD wget -qO- http://127.0.0.1:${HTTP_PORT:-3013}/health/live || exit 1

CMD ["node", "main.js"]