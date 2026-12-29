# 文章後台（EmDash）

心理學課程的文章系統。老師用 Google 帳號登入，寫好文章按「發布」，作品集網站就會讀到。

- 管理畫面：`/_emdash/admin`
- 給前台讀的公開清單：`/api/articles.json`（只有已發布的文章，草稿不會出現）

正式網站的後台是 <https://leehehe.mingchen.dev/_emdash/admin>，跑在自己的主機上（設定檔 `astro.config.node.mjs`），
部署方式見 [../deploy/README.md](../deploy/README.md)。下面是改放 Cloudflare 時的步驟。

## 部署到 Cloudflare

需要 Node.js 22.23.4 以上和一個 Cloudflare 帳號。以下指令都在 `cms/` 資料夾執行。

1. **安裝並產生金鑰**

   ```bash
   npm install
   npx emdash secrets generate
   ```

   把 `.env.example` 複製成 `.env`，填入產生的 `EMDASH_ENCRYPTION_KEY`。

2. **部署**

   ```bash
   npx cf auth login
   npm run deploy
   ```

   會得到一個網址，例如 `https://hsuanhe-cms.你的帳號.workers.dev`。

3. **建立 Google 登入**：到 [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   建立「OAuth 用戶端 ID」，類型選「網頁應用程式」，已授權的重新導向 URI 填：

   ```
   https://hsuanhe-cms.你的帳號.workers.dev/_emdash/api/auth/oauth/google/callback
   ```

4. **把三個金鑰放上 Cloudflare**

   ```bash
   npx cf workers secrets update EMDASH_ENCRYPTION_KEY
   npx cf workers secrets update EMDASH_OAUTH_GOOGLE_CLIENT_ID
   npx cf workers secrets update EMDASH_OAUTH_GOOGLE_CLIENT_SECRET
   ```

5. **馬上打開 `/_emdash/admin` 完成設定**，登入方式選 Google。
   第一個完成設定的人就是管理員，所以部署後不要放著。

6. **讓前台連到後台**：照專案根目錄 README 的「部署」一節設定 `CMS_URL`。

## 邀請心理學老師

管理畫面 → **使用者** → **邀請使用者**，填老師的 Google 信箱，角色選 **作者**（可以自己發布文章）。
沒有設定寄信服務時，複製畫面上的邀請連結傳給老師，7 天內有效。沒被邀請的人不能登入。

## 寫文章

左邊選「心理學文章」→ 新增。「單元」決定文章出現在哪裡：

| 選項 | 單元 |
| --- | --- |
| `self` | 認識自己——心理與情緒的基礎 |
| `inner` | 理解內在——情緒與心理運作 |
| `others` | 理解他人——人際關係與心理互動 |
| `wisdom` | 生活智慧——佛學與自我整合 |

前台支援段落、標題、引言、清單、粗體、斜體、連結和圖片；其他特殊區塊（影片、表格等）目前不會顯示。

## 後台的語言

預設是繁體中文，想換語言可以到 **設定** → **語言**，或在登入畫面下方改。
EmDash 內建的繁體中文還有一些句子沒翻，補在 `i18n/admin.zh-TW.json`（英文原文 → 中文），建置時會併進去。

## 本機開發

```bash
npm run dev      # http://localhost:4321/_emdash/admin
```
