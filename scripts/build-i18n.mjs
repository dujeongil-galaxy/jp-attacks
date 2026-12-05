/* 由中文页 + assets/<lang>.json 生成 en/ja/ko 三语静态页。
   Run: node scripts/build-i18n.mjs
   中文页是唯一文案源；生成页请勿手改。 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, LANGS, scan } from './i18n-scan.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = 'https://dujeongil-galaxy.github.io/jp-attacks/';
const HTML_LANG = { en: 'en', ja: 'ja', ko: 'ko' };
const ARIA_LANG = { en: 'Language switcher', ja: '言語切り替え', ko: '언어 전환' };
const FOOT_LANG = { en: 'Nav: ', ja: 'ナビ：', ko: '탐색: ' };
/* 少数不在可扫描块里的固定串（品牌、页脚、注释），按语言直接替换。 */
const EXTRA = {
  en: [
    ['<div style="font-weight:600;color:#334155;margin-bottom:8px">友情链接</div>', '<div style="font-weight:600;color:#334155;margin-bottom:8px">Friend links</div>'],
    ['事件记录 · CASES', 'Case records · CASES'],
    ['本站纯静态 · CSS/JS 内联 · 零外部依赖', 'Pure static · inline CSS/JS · zero external dependencies'],
    ['// 无外部依赖：仅记录导航高亮，禁用 JS 时页面照常可读。', '// No external dependencies: only tracks the nav highlight; the page remains readable with JS off.'],
    ['<a href="https://github.com/dujeongil-galaxy/jp-attacks" data-source-link="1">源码</a>', '<a href="https://github.com/dujeongil-galaxy/jp-attacks" data-source-link="1">Source</a>'],
    ['› 东京推人', '› Tokyo platform pushing'],
    ['› 深圳刺童', '› Shenzhen schoolboy stabbing'],
    ['› 血债未清', '› Unpaid blood debt'],
    ['› 编前说明', '› Editorial Note']
  ],
  ja: [
    ['<div style="font-weight:600;color:#334155;margin-bottom:8px">友情链接</div>', '<div style="font-weight:600;color:#334155;margin-bottom:8px">関連サイト</div>'],
    ['事件记录 · CASES', '事件記録 · CASES'],
    ['本站纯静态 · CSS/JS 内联 · 零外部依赖', '当サイトは純静的 · CSS/JS インライン · 外部依存ゼロ'],
    ['// 无外部依赖：仅记录导航高亮，禁用 JS 时页面照常可读。', '// 外部依存なし：ナビのハイライトのみ記録。JS を無効にしても本文は読めます。'],
    ['<a href="https://github.com/dujeongil-galaxy/jp-attacks" data-source-link="1">源码</a>', '<a href="https://github.com/dujeongil-galaxy/jp-attacks" data-source-link="1">ソースコード</a>'],
    ['› 东京推人', '› 東京・ホーム突き落とし'],
    ['› 深圳刺童', '› 深圳・日本人学校児童刺殺'],
    ['› 血债未清', '› 血債未清算'],
    ['› 编前说明', '› 編集前の説明']
  ],
  ko: [
    ['<div style="font-weight:600;color:#334155;margin-bottom:8px">友情链接</div>', '<div style="font-weight:600;color:#334155;margin-bottom:8px">관련 사이트</div>'],
    ['事件记录 · CASES', '사건 기록 · CASES'],
    ['本站纯静态 · CSS/JS 内联 · 零外部依赖', '이 사이트는 순수 정적 · CSS/JS 인라인 · 외부 의존성 없음'],
    ['// 无外部依赖：仅记录导航高亮，禁用 JS 时页面照常可读。', '// 외부 의존성 없음: 탐색 강조만 기록하며 JS를 꺼도 본문을 읽을 수 있습니다.'],
    ['<a href="https://github.com/dujeongil-galaxy/jp-attacks" data-source-link="1">源码</a>', '<a href="https://github.com/dujeongil-galaxy/jp-attacks" data-source-link="1">소스 코드</a>'],
    ['› 东京推人', '› 도쿄 플랫폼 밀어떨어뜨리기'],
    ['› 深圳刺童', '› 선전 일본인 학교 학생 흉기 습격'],
    ['› 血债未清', '› 갚지 못한 피의 빚'],
    ['› 编前说明', '› 편집 전 설명']
  ]
};

function rewriteLangbar(html, lang, page) {
  return html.replace(/<a\s+data-lang-link="([a-z]+)"[^>]*>[\s\S]*?<\/a>/g, (_m, code) => {
    const href = code === lang ? './' + page : (code === 'zh' ? '../' + page : '../' + code + '/' + page);
    const current = code === lang ? ' class="is-current" aria-current="page"' : '';
    const label = { zh: '中文', en: 'English', ja: '日本語', ko: '한국어' }[code];
    const short = { zh: 'CN', en: 'EN', ja: 'JA', ko: 'KR' }[code];
    return '<a data-lang-link="' + code + '" href="' + href + '" lang="' + code + '"' + current +
      '><span class="lang-long">' + label + '</span><span class="lang-short" aria-hidden="true">' + short + '</span></a>';
  });
}

function addAlternateLinks(html, lang, page) {
  const url = (code) => SITE + (code === 'zh' ? '' : code + '/') + page;
  const tags = [
    '<link rel="canonical" href="' + url(lang) + '">',
    '<link rel="alternate" hreflang="zh-Hans" href="' + url('zh') + '">',
    '<link rel="alternate" hreflang="en" href="' + url('en') + '">',
    '<link rel="alternate" hreflang="ja" href="' + url('ja') + '">',
    '<link rel="alternate" hreflang="ko" href="' + url('ko') + '">',
    '<link rel="alternate" hreflang="x-default" href="' + url('zh') + '">'
  ].join('\n  ');
  return html.replace('<meta charset="UTF-8">', '<meta charset="UTF-8">\n  ' + tags);
}

for (const lang of LANGS) {
  const dict = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', lang + '.json'), 'utf8'));
  const zh = JSON.parse(fs.readFileSync(path.join(ROOT, 'assets', 'zh.json'), 'utf8'));
  const missing = Object.keys(zh).filter((k) => !dict[k] || !String(dict[k]).trim());
  if (missing.length) throw new Error(lang + '.json missing keys: ' + missing.join(', '));

  for (const page of PAGES) {
    let out = fs.readFileSync(path.join(ROOT, page), 'utf8');
    const nodes = scan(out, page).filter((n) => n.key.startsWith(page + '.'));
    for (const node of nodes.sort((a, b) => b.start - a.start)) {
      out = out.slice(0, node.start) + dict[node.key] + out.slice(node.end);
    }
    out = rewriteLangbar(out, lang, page);
    out = out.replace(/<html lang="[^"]*">/, '<html lang="' + HTML_LANG[lang] + '">');
    out = out.replace(/aria-label="语言切换"/, 'aria-label="' + ARIA_LANG[lang] + '"');
    out = out.replace(/导航：/g, FOOT_LANG[lang]);
    for (const [from, to] of EXTRA[lang]) out = out.split(from).join(to);
    out = addAlternateLinks(out, lang, page);
    out = out.replace('<!DOCTYPE html>',
      '<!DOCTYPE html>\n<!-- Generated by scripts/build-i18n.mjs from ' + page + '. Do not edit by hand. -->');

    const dir = path.join(ROOT, lang);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, page), out, 'utf8');
    console.log(lang + '/' + page + '  ' + nodes.length + ' nodes  ' + Buffer.byteLength(out) + ' bytes');
  }
}
console.log('build done.');
