#!/usr/bin/env bash
# 把建好的映像真的跑起來，檢查網站、後台與登入設定。CI 用；本機有 Docker 時也能跑：
#   docker build -t leehehe . && bash deploy/smoke.sh leehehe
set -euo pipefail
IMG=$1
NAME=leehehe-smoke
SITE=https://leehehe.mingchen.dev
URL=http://127.0.0.1:18080
trap 'docker logs $NAME 2>&1 | tail -40; docker rm -f $NAME >/dev/null 2>&1; docker volume rm $NAME >/dev/null 2>&1 || true' EXIT

fail() { echo "FAIL $*"; exit 1; }
code() { curl -s -o /dev/null -m 10 -w '%{http_code}' "$URL$1"; }
expect() { local got; got=$(code "$1"); [ "$got" = "$2" ] || fail "$1 應該是 $2，得到 $got"; echo "ok $1 $2"; }

echo "沒有設定管理員信箱時不能啟動"
if docker run --rm --name $NAME-noadmin "$IMG" >/dev/null 2>&1; then fail "沒有 ADMIN_EMAIL 卻啟動了"; fi

KEY=$(docker run --rm -w /app/cms "$IMG" node node_modules/emdash/dist/cli/index.mjs secrets generate 2>/dev/null | grep -oE 'emdash_enc[A-Za-z0-9_=-]+' | head -1)
# 權限和正式環境一樣：一般使用者、不能提權
docker run -d --name $NAME -p 127.0.0.1:18080:8080 -v $NAME:/data --user 1000:1000 --security-opt no-new-privileges \
  -e ADMIN_EMAIL=ci@example.com -e EMDASH_SITE_URL=$SITE -e EMDASH_ENCRYPTION_KEY="$KEY" \
  -e EMDASH_TRUSTED_PROXY_HEADERS=cf-connecting-ip \
  -e EMDASH_OAUTH_GOOGLE_CLIENT_ID=ci -e EMDASH_OAUTH_GOOGLE_CLIENT_SECRET=ci "$IMG" >/dev/null

ready() { for _ in $(seq 1 60); do [ "$(code /api/articles.json)" = 200 ] && return 0; sleep 1; done; fail "60 秒內沒有啟動"; }
ready
for p in / /en/ /learning/ /works/zombie/reflect/ /works/slime/reflect/ /_emdash/admin/login; do expect "$p" 200; done
expect /not-a-page 404
expect /_emdash/admin 302

lang() { curl -s -H 'Accept-Language: en-US,en;q=0.9' "$@" $URL/_emdash/admin/login | grep -oE '<html lang="[^"]+"'; }
[ "$(lang)" = '<html lang="zh-TW"' ] || fail "後台預設不是繁體中文"
[ "$(lang -b 'theme=x; emdash-locale=en')" = '<html lang="en"' ] || fail "在後台選的語言沒有作用"
echo "ok 後台預設繁體中文，也能改成別的語言"

curl -s $URL/_emdash/api/setup/status | grep -q '"needsSetup":false' || fail "設定精靈還開著，任何人都能成為管理員"
echo "ok 設定精靈已關閉"
curl -s -o /dev/null -w '%{redirect_url}' $URL/_emdash/api/auth/oauth/google \
  | grep -q 'redirect_uri=https%3A%2F%2Fleehehe.mingchen.dev%2F_emdash%2Fapi%2Fauth%2Foauth%2Fgoogle%2Fcallback' || fail "Google 登入的導回網址不對"
echo "ok Google 登入的導回網址"
curl -sI "$URL$(curl -s $URL/ | grep -oE '/_next/static/[^"]+\.js' | head -1)" | grep -qi 'immutable' || fail "靜態檔沒有長期快取"
echo "ok 靜態檔快取"

docker restart $NAME >/dev/null
ready
docker logs $NAME 2>&1 | grep -q '已經有 1 個帳號' || fail "重新啟動後帳號不見了"
echo "ok 重新啟動後資料還在"
