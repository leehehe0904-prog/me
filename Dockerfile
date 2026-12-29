# 正式部署：Mac 上的自架 Zeabur（https://leehehe.mingchen.dev），說明見 deploy/README.md。
# 前台（Next.js 靜態檔）與文章後台（cms/，EmDash）放在同一個容器，同一個網址。
FROM node:24-slim AS web
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY next.config.ts tsconfig.json ./
COPY public ./public
COPY src ./src
# 網址會寫進靜態檔，改網域時這裡要一起改
ENV PAGES_ORIGIN=https://leehehe.mingchen.dev NEXT_PUBLIC_CMS_URL=https://leehehe.mingchen.dev
RUN npm run build

# @astrojs/node 會把建置當下的路徑寫進伺服器，所以建置和執行都在 /app/cms
FROM node:24-slim AS cms
WORKDIR /app/cms
ENV ASTRO_TELEMETRY_DISABLED=1
COPY cms/package.json cms/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY cms ./
RUN npm run build:node
# Cloudflare 版才用得到的套件不放進映像
RUN npm uninstall --omit=dev --no-audit --no-fund @astrojs/cloudflare @emdash-cms/cloudflare

FROM caddy:2.11-alpine AS caddy

FROM node:24-slim
# 官方的 caddy 帶 file capability，Pod 禁止提權時一般使用者會執行不了；重新複製一份去掉它（8080 不需要）
COPY --from=caddy /usr/bin/caddy /tmp/caddy
RUN cp /tmp/caddy /usr/bin/caddy && rm /tmp/caddy && chmod 0755 /usr/bin/caddy && mkdir -p /data && chown node:node /data
COPY deploy/Caddyfile /etc/caddy/Caddyfile
COPY deploy/start.sh /app/start.sh
# 設定寫錯就在建置時失敗，不會換上壞掉的版本
RUN XDG_CONFIG_HOME=/tmp/v XDG_DATA_HOME=/tmp/v caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile && rm -rf /tmp/v
COPY --from=cms /app/cms /app/cms
COPY --from=web /app/out /srv
ENV NODE_ENV=production PORT=8080 CMS_PORT=8081 DATA_DIR=/data \
    XDG_CONFIG_HOME=/tmp/caddy/config XDG_DATA_HOME=/tmp/caddy/data
USER node
EXPOSE 8080
CMD ["/app/start.sh"]
