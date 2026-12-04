/* 校验四个 README 的语言切换栏互链、章节结构与线上链接一致 + 故障注入自检。
   Run: node scripts/verify-readme-i18n.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FILES = { zh: 'README.md', en: 'README.en.md', ja: 'README.ja.md', ko: 'README.ko.md' };
const LABEL = { zh: '中文', en: 'English', ja: '日本語', ko: '한국어' };
const LANGS = Object.keys(FILES);
const SITE = 'https://dujeongil-galaxy.github.io/jp-attacks';

const read = (lang) => fs.readFileSync(path.join(ROOT, FILES[lang]), 'utf8');
const headings = (s) => s.split('\n').filter((l) => /^#{1,3} /.test(l)).length;
const siteLinks = (s) => (s.match(/https:\/\/dujeongil-galaxy\.github\.io\/jp-attacks/g) || []).length;
const fences = (s) => (s.match(/^```/gm) || []).length;

function switcherErrors(s, lang, where = FILES[lang]) {
  const errors = [];
  const first = s.split('\n').find((l) => /^> /.test(l));
  if (!first) return [where + ': no switcher line'];
  for (const code of LANGS) {
    const label = LABEL[code];
    const link = '[' + label + '](' + FILES[code] + ')';
    const bold = '**' + label + '**';
    if (code === lang) {
      if (!first.includes(bold)) errors.push(where + ': current language not bold ' + label);
      if (first.includes(link)) errors.push(where + ': current language should not be a link ' + label);
    } else {
      if (!first.includes(link)) errors.push(where + ': missing link ' + label + ' -> ' + FILES[code]);
    }
  }
  return errors;
}

const errors = [];
for (const lang of LANGS) {
  const s = read(lang);
  errors.push(...switcherErrors(s, lang));
}

const base = headings(read('zh'));
const baseLinks = siteLinks(read('zh'));
const baseFences = fences(read('zh'));
for (const lang of LANGS) {
  const s = read(lang);
  if (headings(s) !== base) errors.push(FILES[lang] + ': headings ' + headings(s) + ' != ' + base);
  if (siteLinks(s) !== baseLinks) errors.push(FILES[lang] + ': site links ' + siteLinks(s) + ' != ' + baseLinks);
  if (fences(s) !== baseFences) errors.push(FILES[lang] + ': code fences ' + fences(s) + ' != ' + baseFences);
  if (!s.includes(SITE + '/')) errors.push(FILES[lang] + ': missing live site link');
}

/* 故障注入：改错链接、删当前语言加粗、删章节，确认断言判红 */
const sample = read('en');
if (!switcherErrors(sample.replace('[日本語](README.ja.md)', '[日本語](README.wrong.md)'), 'en', 'selftest').some((e) => e.includes('missing link'))) {
  throw new Error('fault injection failed: wrong README link not detected');
}
if (!switcherErrors(sample.replace('**English**', 'English'), 'en', 'selftest').some((e) => e.includes('current language not bold'))) {
  throw new Error('fault injection failed: missing bold current language not detected');
}
if (headings(sample.replace(/^## .+$/m, '')) === base) throw new Error('fault injection failed: removed heading not detected');
console.log('fault injection: 3/3 detected');

if (errors.length) {
  console.error('VERIFY FAIL (' + errors.length + ')');
  errors.forEach((e) => console.error('  ' + e));
  process.exit(1);
}
console.log('VERIFY OK: 4 READMEs, ' + base + ' sections, ' + baseLinks + ' site links, mutual switcher links.');
