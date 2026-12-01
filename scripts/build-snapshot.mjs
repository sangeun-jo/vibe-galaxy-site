// Show HN 최근 6개월 출시 앱을 수집해 vg-snapshot.json으로 저장한다.
// 사용: node scripts/build-snapshot.mjs [출력 폴더]   (Node 18+)
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const OUT = process.argv[2] || ".";
const API = "https://hn.algolia.com/api/v1/search_by_date?";
const DAY = 86400, WIN_DAYS = 30, NWIN = 6, MINPTS = 5;
const FIELDS = "title,points,url,created_at_i,num_comments,story_text";

async function get(params, tries = 4) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(API + new URLSearchParams(params));
      if (!r.ok) throw new Error("HTTP " + r.status);
      return await r.json();
    } catch (e) {
      if (i >= tries - 1) throw e;
      await new Promise((res) => setTimeout(res, 2000 * 2 ** i));
    }
  }
}

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', nbsp: " " };
const text = (h) =>
  (h || "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) =>
      ENT[e] ?? (e[0] === "#" ? String.fromCodePoint(/^#x/i.test(e) ? parseInt(e.slice(2), 16) : +e.slice(1)) : m))
    .replace(/\s+/g, " ")
    .trim();
const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "");
const compact = (h) => ({
  id: h.objectID,
  title: (h.title || "").replace(/^show hn\s*[:–-]\s*/i, "").trim(),
  url: safeUrl(h.url),
  ts: h.created_at_i,
  p: h.points || 0,
  cm: h.num_comments || 0,
  tx: text(h.story_text).slice(0, 320),
});

const now = Math.floor(Date.now() / 1000);
const seen = new Set(), apps = [];
for (let i = 0; i < NWIN; i++) {
  const hi = now - i * WIN_DAYS * DAY, lo = hi - WIN_DAYS * DAY;
  const d = await get({ tags: "show_hn", hitsPerPage: 1000, attributesToHighlight: "none", attributesToRetrieve: FIELDS,
    numericFilters: `created_at_i>${lo},created_at_i<=${hi},points>=${MINPTS}` });
  for (const h of d.hits) if (h.title && !seen.has(h.objectID)) { seen.add(h.objectID); apps.push(compact(h)); }
}
const latest = await get({ tags: "show_hn", hitsPerPage: 30, attributesToHighlight: "none", attributesToRetrieve: FIELDS });
const dayStart = now - (now % DAY); // UTC 기준 오늘
const today = await get({ tags: "show_hn", hitsPerPage: 0, numericFilters: "created_at_i>=" + dayStart });

if (apps.length < 500) throw new Error(`수집된 앱이 너무 적음: ${apps.length}`);
const snap = { t: Date.now(), today: today.nbHits, apps, live: latest.hits.filter((h) => h.title).map(compact).reverse() };
mkdirSync(OUT, { recursive: true });
writeFileSync(join(OUT, "vg-snapshot.json"), JSON.stringify(snap));
console.log(`apps=${apps.length} live=${snap.live.length} today=${snap.today}`);
