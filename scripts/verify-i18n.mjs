/* 四语一致性 / 语言按钮 / canonical 与 hreflang 校验 + 故障注入自检。
   Run: node scripts/verify-i18n.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, LANGS, scan } from './i18n-scan.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dujeongil-galaxy.github.io/jp-attacks/';
const REPO = 'https://github.com/dujeongil-galaxy/jp-attacks';
const SOURCE_LABEL = { en: 'Source', ja: 'ソースコード', ko: '소스 코드' };

function dictErrors(zh, dict, lang) {
  const errors = [];
  for (const key of Object.keys(zh)) {
    if (!dict[key] || !String(dict[key]).trim()) errors.push(lang + ': missing ' + key);
    const a = (zh[key].match(/<[^>]+>/g) || []).join('|');
    const b = (String(dict[key]).match(/<[^>]+>/g) || []).join('|');
    if (a !== b) errors.push(lang + ': tag mismatch ' + key);
  }
  for (const key of Object.keys(dict)) {
    if (!(key in zh)) errors.push(lang + ': extra key ' + key);
    /* 译文不得整段仍是中文源文（曾因生成器把中文写进 en/ja/ko 而漏判） */
    if (lang !== 'ja') {
      const plain = String(dict[key]).replace(/<[^>]+>/g, '');
      if (/[一-鿿]{6,}/.test(plain)) errors.push(lang + ': untranslated value ' + key);
    }
  }
  return errors;
}

/* 关键：zh.json 必须是「此刻中文源页」扫出来的键位。
   否则源页加内容后字典不变，校验全绿但重建会产出 undefined / 中文残留。 */
function sourceErrors(zh) {
  const errors = [];
  const live = {};
  for (const page of PAGES) {
    const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
    for (const node of scan(html, page)) live[node.key] = node.value;
  }
  for (const key of Object.keys(live)) {
    if (!(key in zh)) errors.push('source page key not in zh.json: ' + key);
    else if (zh[key] !== live[key]) errors.push('source page text changed, zh.json stale: ' + key);
  }
  for (const key of Object.keys(zh)) {
    if (!(key in live)) errors.push('zh.json key no longer in source page: ' + key);
  }
  return errors;
}

function pageErrors(html, lang, page, dict) {
  const errors = [];
  if (/\bundefined\b/.test(html)) errors.push(lang + '/' + page + ': undefined leaked into generated page');
  if (/>\s*友情链接\s*</.test(html)) errors.push(lang + '/' + page + ': untranslated friend-link heading');
  for (const key of Object.keys(dict).filter((k) => k.startsWith(page + '.'))) {
    if (!html.includes(String(dict[key]))) errors.push(lang + '/' + page + ': translation not rendered ' + key);
  }

  const links = [...html.matchAll(/<a\s+data-lang-link="([a-z]+)"[^>]*href="([^"]+)"([^>]*)>/g)].map((m) => ({ code: m[1], href: m[2], attrs: m[3] }));
  if (links.length !== 4) errors.push(lang + '/' + page + ': language buttons ' + links.length + ' != 4');
  for (const link of links) {
    const want = link.code === lang ? './' + page : (link.code === 'zh' ? '../' + page : '../' + link.code + '/' + page);
    if (link.href !== want) errors.push(lang + '/' + page + ': ' + link.code + ' href ' + link.href + ' != ' + want);
    const current = link.code === lang;
    if (current !== /is-current/.test(link.attrs)) errors.push(lang + '/' + page + ': ' + link.code + ' current mark wrong');
    if (current !== /aria-current="page"/.test(link.attrs)) errors.push(lang + '/' + page + ': ' + link.code + ' aria-current wrong');
  }

  const sourceLinks = [...html.matchAll(/<a href="([^"]+)" data-source-link="1">([^<]*)<\/a>/g)];
  if (sourceLinks.length !== 1) errors.push(lang + '/' + page + ': source nav links ' + sourceLinks.length + ' != 1');
  for (const link of sourceLinks) {
    if (link[1] !== REPO) errors.push(lang + '/' + page + ': source nav href ' + link[1] + ' != ' + REPO);
    if (link[2] !== SOURCE_LABEL[lang]) errors.push(lang + '/' + page + ': source nav label ' + link[2] + ' != ' + SOURCE_LABEL[lang]);
  }

  const canonical = SITE + lang + '/' + page;
  if (!html.includes('<link rel="canonical" href="' + canonical + '">')) errors.push(lang + '/' + page + ': canonical missing');
  for (const code of ['zh', ...LANGS, 'x-default']) {
    const url = SITE + (code === 'zh' || code === 'x-default' ? '' : code + '/') + page;
    const hreflang = code === 'zh' ? 'zh-Hans' : code;
    if (!html.includes('<link rel="alternate" hreflang="' + hreflang + '" href="' + url + '">')) {
      errors.push(lang + '/' + page + ': hreflang ' + hreflang + ' missing');
    }
  }
  return errors;
}

/* ---- 故障注入自检：故意造错，确认断言会判红 ---- */
function selfTest(zh, dict, html) {
  if (sourceErrors(zh).length) throw new Error('self-test precondition failed: zh.json not in sync with source pages');
  const bad = {};
  for (const k of Object.keys(dict)) bad[k] = dict[k];
  delete bad[Object.keys(zh)[0]];
  if (!dictErrors(zh, bad, 'selftest').some((e) => e.includes('missing'))) throw new Error('fault injection failed: missing key not detected');

  const wrong = html.replace('data-lang-link="zh" href="../index.html"', 'data-lang-link="zh" href="../zh/index.html"');
  if (wrong === html) throw new Error('fault injection failed: sample link not found');
  if (!pageErrors(wrong, 'en', 'index.html', dict).some((e) => e.includes('href'))) throw new Error('fault injection failed: wrong href not detected');

  const wrongSource = html.replace(REPO, 'https://github.com/wrong/repo');
  if (wrongSource === html) throw new Error('fault injection failed: source link not found');
  if (!pageErrors(wrongSource, 'en', 'index.html', dict).some((e) => e.includes('source nav href'))) throw new Error('fault injection failed: wrong source href not detected');

  const undef = html.replace('data-lang-link="zh"', 'data-lang-link="zh" data-bug="undefined"');
  if (!pageErrors(undef, 'en', 'index.html', dict).some((e) => e.includes('undefined leaked'))) throw new Error('fault injection failed: undefined not detected');
  const cnHeading = html.replace('Friend links</div>', '友情链接</div>');
  if (!pageErrors(cnHeading, 'en', 'index.html', dict).some((e) => e.includes('friend-link heading'))) throw new Error('fault injection failed: Chinese heading not detected');
  const stale = Object.assign({}, zh);
  delete stale[Object.keys(zh)[0]];
  if (!sourceErrors(stale).some((e) => e.includes('not in zh.json'))) throw new Error('fault injection failed: stale source key not detected');
  console.log('fault injection: 7/7 detected');
}

const zh = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/zh.json'), 'utf8'));
const errors = [];
errors.push(...sourceErrors(zh));
for (const page of PAGES) {
  const zhHtml = fs.readFileSync(path.join(ROOT, page), 'utf8');
  const links = [...zhHtml.matchAll(/<a href="([^"]+)" data-source-link="1">源码<\/a>/g)];
  if (links.length !== 1 || links[0][1] !== REPO) errors.push('zh/' + page + ': source nav link missing or wrong');
}
for (const lang of LANGS) {
  const dict = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', lang + '.json'), 'utf8'));
  errors.push(...dictErrors(zh, dict, lang));
  for (const page of PAGES) {
    const file = path.join(ROOT, lang, page);
    if (!fs.existsSync(file)) {
      errors.push(lang + '/' + page + ': file missing');
      continue;
    }
    errors.push(...pageErrors(fs.readFileSync(file, 'utf8'), lang, page, dict));
  }
}
const sample = fs.readFileSync(path.join(ROOT, 'en', 'index.html'), 'utf8');
selfTest(zh, JSON.parse(fs.readFileSync(path.join(ROOT, 'assets/en.json'), 'utf8')), sample);

if (errors.length) {
  console.error('VERIFY FAIL (' + errors.length + ')');
  errors.forEach((e) => console.error('  ' + e));
  process.exit(1);
}
console.log('VERIFY OK: 3 languages x 5 pages, ' + Object.keys(zh).length + ' keys each.');
