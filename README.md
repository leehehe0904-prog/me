# 李軒赫｜學習歷程

軒赫（11 歲，自學生）的學習歷程網站，記錄程式課和心理學課的學習成果，也收錄他做的作品。有中／英文介面、淺色／深色模式。

目前的作品：

| 作品 | 類型 | 玩法 |
| --- | --- | --- |
| 等天光 · 第七暝 | 3D 第一人稱生存射擊 | 已下架，網站上只放截圖 |
| 史萊姆捏捏工坊 | 3D 開放世界經營 | [slime.iosoftware.ai](https://slime.iosoftware.ai/) |
| 方塊鬥技場 | 2D 等角對戰 | 網站內直接玩（`public/play/arena/`） |
| 太空接星星 | 2D 街機小遊戲 | 網站內直接玩（`src/components/StarCatcher.tsx`） |

## 兩個部分

- **前台**（這個資料夾）：Next.js 靜態網站。英文版在 `/en/` 底下。
- **後台**（`cms/`）：EmDash 文章系統，用 Google 帳號登入。
  心理學老師在這裡寫文章，軒赫在這裡改網站的各個區塊和寫學習單。按發佈後約一分鐘內就會出現在前台，不用重新部署。用法見 [cms/README.md](cms/README.md)。

正式網站是 <https://leehehe.mingchen.dev>，前台和後台在同一個網址，部署方式見 [deploy/README.md](deploy/README.md)。
GitHub Pages 也會同步更新一份前台。

## 開發

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # 輸出靜態網站到 out/
```

## 要改內容的話

軒赫自己的內容在後台的「編輯網站」就能改，不用動程式。下面的檔案是網站原本的內容：還沒在後台發佈過的區塊、
後台留白的欄位，以及整個英文版，都用這裡的。

- 關於我、個人資料、學習歷程：`src/content/profile.ts`（中英文都在裡面）
- AI 協作的學習內容、C 語言課程、心理學四個單元：`src/content/learning.ts`
  - 上到新的一課，把 `C_LESSONS` 加一，就會多一張「課程 n 學習單」
- 作品：`src/content/works.ts`。每款都有簡介、`process`（製作過程）、`learned`（學習到什麼）
- 學習單的題目與答案：`src/content/reflect.ts`
  - 前台只能看，要寫到後台的「編輯網站」選那一張，發佈後答案就會出現在前台
  - 沒有後台時，也可以把答案寫進那張學習單的 `answers`（照史萊姆那張的格式）。照原文放，只補標點、改錯字
  - 改題目時不要改 `id`，已經填好的內容是用 `id` 對回題目的
- 學習報告頁（`/learning/`）：`src/content/report.ts`。標「草稿」的段落請老師確認
- 英文翻譯：`src/content/en.json` 是「中文原文 → 英文」對照表，作品、學習單、報告共用。
  改了中文以後，英文版會先顯示新的中文，再到這裡補上翻譯
- 首頁動畫：`src/components/IntroAnimation.tsx`
- 截圖檔案：`src/assets/shots/`（建議 1600×1000 的 WebP）
- 顏色與字型：`src/app/globals.css` 最上面的 `:root`（淺色）和 `[data-theme="dark"]`（深色）

### 區塊

網站由區塊組成。每個區塊有欄位定義（`*.block.ts`）和顯示用的元件（`.tsx`）：

```
src/blocks/
  define.ts            區塊的型別與欄位種類
  useBlock.ts          顯示哪一份內容：後台發佈過的，或網站原本的
  index.ts             所有區塊的清單
  home/                首頁：about.block.ts（欄位與原本的內容）＋ About.tsx（怎麼顯示）…
  work/                作品頁，四款共用同一組元件
  report/              學習報告
```

`src/views/` 只負責排區塊的順序。要新增一個可以在後台編輯的區塊：

1. 在 `src/blocks/` 寫 `xxx.block.ts`：用 `defineBlock` 填名稱、網址、欄位和原本的內容
2. 寫 `Xxx.tsx`（第一行是 `"use client"`），用 `useBlock(id, content)` 取得要顯示的內容。
   從 `*.block.ts` 只能 `import type`，不然整份內容會被打包進瀏覽器
3. 把區塊加進 `src/blocks/index.ts`，把元件放進 `src/views/` 的頁面
4. 執行 `node scripts/export-cms.mjs`，後台的表單會自動產生（CI 會檢查有沒有更新）

## 部署（GitHub Pages）

推送到 `main` 後，`.github/workflows/deploy.yml` 會自動建置並部署。
第一次要到 GitHub 專案的 **Settings → Pages → Source** 選 **GitHub Actions**。
網站放在子路徑（例如 `/test`）時，流程會自動帶入 `PAGES_BASE_PATH`，不需要手動改設定。

後台部署好以後，到 **Settings → Secrets and variables → Actions → Variables** 新增 `CMS_URL`
（例如 `https://hsuanhe-cms.你的帳號.workers.dev`），再重新執行一次部署，前台就會讀文章，頁尾也會出現「後台登入」。
沒有設定時，心理學單元會顯示「心理學老師準備中」。

本機要連後台測試：在專案根目錄建立 `.env.local`，寫 `NEXT_PUBLIC_CMS_URL=http://localhost:4321`。

## 設計說明

原本的網站是深藍底加上青、紫、粉的霓虹漸層。這次改成「紙與墨」的編輯排版風格，讓遊戲截圖成為畫面的主角。

**配色**

| 角色 | 名稱 | 色碼 | 用途 |
| --- | --- | --- | --- |
| 主色 | 朱 Cinnabar | `#C8381F` | 行動按鈕、編號、重點。取自印章的朱紅，也呼應遊戲的「開始」鍵；在紙色上對比 4.5:1，白字對比 4.9:1 |
| 輔色 | 松 Pine | `#22463A` | 學習歷程、完成標記。沉穩的深綠，代表成長，和朱色是互補色但明度差很大，不會互搶 |
| 點綴 | 琥珀 Amber | `#E0A43A` | 只用在深色區塊的小面積高光、標題底線 |
| 底色 | 紙 Paper | `#F2EEE5` | 暖白，比純白柔和，加上很淡的紙張顆粒 |
| 文字 | 墨 Ink | `#1A1814` | 暖黑，和紙色對比 15:1 |
| 深色區 | 夜 Night | `#161512` | 能玩的遊戲和頁尾，讓遊戲畫面在深色背景上更突出 |

刻意避開藍紫色：四款遊戲的畫面本身就有各自強烈的顏色（醫院的暗紅、月光谷的綠、木箱的棕），
中性的暖色底加上一個明確的主色，比較不會和截圖打架。

**字體**：標題用思源宋體（Noto Serif TC）的粗體，內文用思源黑體（Noto Sans TC），
編號與標籤用 IBM Plex Mono，像程式碼也像雜誌的頁碼。

**標誌**：朱紅方塊裡的「赫」字，做成印章的樣子。
