/**
 * 把 src/content/reflect.ts 的學習單題目匯出成 cms/plugins/worksheet/sheets.json，後台的作答畫面用。
 * 後台是獨立的專案，沒辦法直接 import 前台的檔案。改了題目以後要重新執行，CI 會檢查有沒有忘記。
 *
 * 用法：node scripts/export-sheets.mjs          重新匯出
 *       node scripts/export-sheets.mjs --check  只檢查，不一樣就失敗
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { registerHooks } from "node:module";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = new URL("../", import.meta.url);
const OUT = new URL("cms/plugins/worksheet/sheets.json", ROOT);

// 讓 Node 直接讀前台的 TypeScript：補上 @/ 與省略的副檔名；圖片用不到，換成空字串
registerHooks({
  resolve(specifier, context, next) {
    const url = specifier.startsWith("@/")
      ? new URL(`src/${specifier.slice(2)}`, ROOT)
      : specifier.startsWith(".")
        ? new URL(specifier, context.parentURL)
        : null;
    if (!url) return next(specifier, context);
    if (!existsSync(url) && existsSync(new URL(`${url.href}.ts`))) url.pathname += ".ts";
    return { url: url.href, shortCircuit: true };
  },
  load(url, context, next) {
    if (url.endsWith(".webp")) return { format: "module", source: 'export default "";', shortCircuit: true };
    if (url.endsWith(".json"))
      return { format: "module", source: `export default ${readFileSync(fileURLToPath(url), "utf8")}`, shortCircuit: true };
    return next(url, context);
  },
});

const load = (p) => import(pathToFileURL(fileURLToPath(new URL(p, ROOT))).href);
const { getLesson, getReflect, lessonNumbers, reflectSlugs } = await load("src/content/reflect.ts");
const { fromAnswers, sheetId } = await load("src/lib/sheet.ts");
const { getProfile } = await load("src/content/profile.ts");

const item = (it) => {
  const base = { kind: it.kind, id: it.id, q: it.q, hint: it.hint };
  if (it.kind === "text") return { ...base, starters: it.starters, lines: it.lines, look: it.shots ? true : undefined };
  if (it.kind === "order") return { ...base, items: it.items };
  if (it.kind === "card") return { ...base, fields: it.fields };
  return { ...base, rows: it.rows, options: it.options, look: it.figure ? true : undefined };
};
const sheet = (s, group, path) => ({
  id: sheetId(s),
  title: s.title,
  group,
  path,
  // 前台存在瀏覽器裡的位置（localStorage），後台用來帶入這台電腦上寫過的答案
  local: s.storageKey,
  levels: s.levels,
  parts: s.parts.map((p) => ({
    id: p.id,
    no: p.no,
    title: p.title,
    lead: p.lead,
    look: p.figure || p.video ? true : undefined,
    items: p.items?.map(item),
    checks: p.checks,
  })),
  answers: s.answers ? fromAnswers(s, s.answers) : undefined,
});

const data = {
  name: getProfile("zh").name,
  sheets: [
    ...reflectSlugs.map((slug) => sheet(getReflect(slug, "zh"), "作品", `/works/${slug}/reflect/`)),
    ...lessonNumbers.map((n) => sheet(getLesson(n, "zh"), "計算機概論與 C 語言", `/learning/c/${n}/`)),
  ],
};

const text = `${JSON.stringify(data, null, "\t")}\n`;
if (process.argv.includes("--check")) {
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== text) {
    console.error("學習單的題目改過了，請執行 node scripts/export-sheets.mjs，把 cms/plugins/worksheet/sheets.json 一起提交。");
    process.exit(1);
  }
  console.log("sheets.json 和題目一致");
} else {
  writeFileSync(OUT, text);
  console.log(`已匯出 ${data.sheets.length} 張學習單`);
}
