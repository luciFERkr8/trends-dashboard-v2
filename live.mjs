// scripts/live.mjs — بيقرا جوجل تريندز مصر ويكتب live.json
import { writeFileSync } from 'node:fs';

const RSS = 'https://trends.google.com/trending/rss?geo=EG';
const NS = 'https://trends.google.com/trending/rss';

function pick(xml, tag) {
  const re = new RegExp('<' + tag + '>([\\s\\S]*?)</' + tag + '>');
  const m = xml.match(re);
  return m ? m[1].replace(/<!\[CDATA\[|\]\]>/g, '').trim() : '';
}
function unesc(s) {
  return s.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>')
          .replace(/&quot;/g, '"').replace(/&#39;/g, "'");
}

const res = await fetch(RSS, { headers: { 'user-agent': 'Mozilla/5.0 (compatible; trend-radar/1.0)' } });
if (!res.ok) throw new Error('google trends ' + res.status);
const xml = await res.text();

const items = [];
for (const block of xml.split('<item>').slice(1)) {
  const term = unesc(pick(block, 'title'));
  const traffic = unesc(pick(block, 'ht:approx_traffic'));
  const news = unesc(pick(block, 'ht:news_item_title'));
  if (term) items.push({ term, traffic, news });
}

const now = new Date();
const label = new Intl.DateTimeFormat('ar-EG', {
  timeZone: 'Africa/Cairo', day: 'numeric', month: 'long'
}).format(now);

writeFileSync('live.json', JSON.stringify({
  generated_iso: now.toISOString(),
  generated_label: 'جوجل تريندز مصر · ' + label,
  source: RSS,
  items: items.slice(0, 12)
}, null, 1) + '\n');
console.log('live.json written:', items.length, 'items');
