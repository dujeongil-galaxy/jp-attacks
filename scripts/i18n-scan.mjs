/* 扫描一张中文页，列出所有可翻译的文本块及其在源文件中的位置。
   extract-i18n.mjs 与 build-i18n.mjs 共用这份扫描逻辑，保证键位一一对应。 */
export const PAGES = ['index.html', 'tokyo.html', 'shenzhen.html', 'debt.html', 'note.html'];
export const LANGS = ['en', 'ja', 'ko'];

const TAGS = new Set(['h1', 'h2', 'h3', 'h4', 'p', 'li', 'dt', 'dd', 'blockquote', 'span', 'a', 'figcaption']);
const SPAN_CLASSES = new Set(['brand', 'tag', 'chip', 'more', 'when', 'label']);
const DIV_CLASSES = new Set(['note', 'callout', 'disc', 'stance', 'box']);
const hasChinese = (s) => /[\u3400-\u9fff]/.test(s);

function divSpans(html) {
  const spans = [];
  const openRe = /<div\b[^>]*>/gi;
  let m;
  while ((m = openRe.exec(html))) {
    const cls = (m[0].match(/\bclass="([^"]*)"/) || [])[1] || '';
    if (!cls.split(/\s+/).some((c) => DIV_CLASSES.has(c))) continue;
    let depth = 1;
    const walk = /<div\b[^>]*>|<\/div>/gi;
    walk.lastIndex = openRe.lastIndex;
    let x;
    while (depth > 0 && (x = walk.exec(html))) {
      if (x[0] === '</div>') depth--;
      else depth++;
    }
    if (depth !== 0 || !x) continue;
    spans.push({ start: openRe.lastIndex, end: x.index });
    openRe.lastIndex = x.index;
  }
  return spans;
}

export function scan(html, page) {
  const candidates = [];
  let n = 0;
  const push = (key, value, start, end) => {
    if (hasChinese(value)) candidates.push({ key, value, start, end });
  };

  const titleRe = /<title>([\s\S]*?)<\/title>/i;
  let m = titleRe.exec(html);
  if (m) push(page + '.title', m[1], m.index + m[0].indexOf(m[1]), m.index + m[0].indexOf(m[1]) + m[1].length);

  const descRe = /(<meta name="description" content=")([^"]*)(")/i;
  m = descRe.exec(html);
  if (m) {
    const start = m.index + m[1].length;
    push(page + '.desc', m[2], start, start + m[2].length);
  }

  const tagRe = /<(h1|h2|h3|h4|p|li|dt|dd|blockquote|span|a|figcaption)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
  while ((m = tagRe.exec(html))) {
    const tag = m[1].toLowerCase();
    const attrs = m[2];
    const value = m[3];
    if (/\bdata-lang-link=/.test(attrs)) continue;
    if (/\bdata-source-link=/.test(attrs)) continue;
    if (tag === 'span') {
      const cls = (attrs.match(/\bclass="([^"]*)"/) || [])[1] || '';
      if (!cls.split(/\s+/).some((c) => SPAN_CLASSES.has(c))) continue;
    }
    if (!hasChinese(value)) continue;
    const start = m.index + m[0].indexOf('>') + 1;
    push(page + '.' + String(++n).padStart(3, '0'), value, start, start + value.length);
  }

  for (const span of divSpans(html)) {
    push(page + '.' + String(++n).padStart(3, '0'), html.slice(span.start, span.end), span.start, span.end);
  }

  /* 父块优先：移除被更大块完全包含的重复片段，避免重复翻译。 */
  candidates.sort((a, b) => a.start - b.start || b.end - a.end);
  const out = [];
  let maxEnd = -1;
  for (const c of candidates) {
    if (c.start < maxEnd) continue;
    out.push(c);
    maxEnd = c.end;
  }
  return out;
}
