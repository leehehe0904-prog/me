# 部署（leehehe.mingchen.dev）

前台和文章後台放在同一個容器，跑在 Mac 上的自架主機：

| 路徑 | 由誰回應 |
| --- | --- |
| `/_emdash/`、`/_astro/`、`/api/articles.json`、`/api/student.json`、`/api/worksheet`、`/api/block` | Node（`cms/`，EmDash） |
| 其他 | Caddy 直接回 `next build` 產生的靜態檔 |

## 更新網站

推送到 `main` → `.github/workflows/ci.yml` 檢查（lint、型別、建置、把容器跑起來測試、金鑰掃描）
→ 全部通過後更新 `production` 分支 → 主機自動重新建置並換版。檢查沒過就不會上線。

## 資料

都在容器的 `/data`（換版不會動到，每天備份）：

- `data.db`：文章、帳號、後台設定
- `uploads/`：文章裡的圖片
- `sessions/`：登入狀態

第一次啟動時會照 `cms/seed/seed.json` 建立文章欄位。之後 seed 裡新增的內容類型，啟動時會自動補上，已經有的內容不動。

## 環境變數

| 名稱 | 說明 |
| --- | --- |
| `ADMIN_EMAIL` | 管理員的 Google 信箱。只在還沒有任何帳號時使用，沒設定就不會啟動 |
| `EMDASH_SITE_URL` | `https://leehehe.mingchen.dev` |
| `EMDASH_ENCRYPTION_KEY` | 用 `npx emdash secrets generate` 產生，要備份 |
| `EMDASH_TRUSTED_PROXY_HEADERS` | `cf-connecting-ip` |
| `EMDASH_OAUTH_GOOGLE_CLIENT_ID`、`EMDASH_OAUTH_GOOGLE_CLIENT_SECRET` | Google 登入 |

這些值放在主機的 Secret，不要寫進這個 repo（它是公開的）。

## Google 登入

[Google Cloud Console](https://console.cloud.google.com/apis/credentials) 的 OAuth 用戶端（網頁應用程式），
已授權的重新導向 URI 填：

```
https://leehehe.mingchen.dev/_emdash/api/auth/oauth/google/callback
```

第一次啟動就會先建好管理員，並關掉「第一個登入的人就是管理員」的設定畫面。
之後只有管理員和被邀請的人能登入；要邀請心理學老師，見 [../cms/README.md](../cms/README.md)。
