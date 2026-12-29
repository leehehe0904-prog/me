#!/bin/sh
# 一個容器跑兩個程式：Node（文章後台、/api/）與 Caddy（網站檔案、轉發給 Node）。
# 任一個結束就把另一個也停掉、容器結束，交給平台重新啟動。
set -eu
DATA="${DATA_DIR:-/data}"
CMS="${CMS_DIR:-/app/cms}"

# 第一次啟動：在暫存檔套好文章的欄位設定、建好管理員，全部成功才改名成 data.db，不會留下半套的資料庫
if [ ! -f "$DATA/data.db" ]; then
  echo "[start] 建立新的資料庫"
  rm -f "$DATA"/.new.db*
  (cd "$CMS" && node node_modules/emdash/dist/cli/index.mjs seed seed/seed.json --database "$DATA/.new.db" --uploads-dir "$DATA/uploads")
  node "$CMS/scripts/ensure-admin.mjs" "$DATA/.new.db"
  for ext in -wal -shm; do
    if [ -e "$DATA/.new.db$ext" ]; then mv "$DATA/.new.db$ext" "$DATA/data.db$ext"; fi
  done
  mv "$DATA/.new.db" "$DATA/data.db"
fi
node "$CMS/scripts/ensure-admin.mjs" "$DATA/data.db"
node "$CMS/scripts/sync-seed.mjs" "$DATA/data.db"
node "$CMS/scripts/zh-tw-labels.mjs" "$DATA/data.db"
node "$CMS/scripts/fix-collections.mjs" "$DATA/data.db"
mkdir -p "$DATA/sessions" "$DATA/uploads"

set +e
(cd "$DATA" && HOST=127.0.0.1 PORT="${CMS_PORT:-8081}" exec node "$CMS/dist/server/entry.mjs") &
NODE=$!
caddy run --config "${CADDYFILE:-/etc/caddy/Caddyfile}" --adapter caddyfile &
CADDY=$!

trap 'kill -TERM $NODE $CADDY 2>/dev/null' TERM INT
while kill -0 $NODE 2>/dev/null && kill -0 $CADDY 2>/dev/null; do sleep 1; done
kill -TERM $NODE $CADDY 2>/dev/null
wait
exit 1
