/* 从中文页生成待翻译键表 assets/zh.json。
   Run: node scripts/extract-i18n.mjs */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES, scan } from './i18n-scan.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dict = {};
for (const page of PAGES) {
  const html = fs.readFileSync(path.join(ROOT, page), 'utf8');
  const nodes = scan(html, page);
  for (const node of nodes) dict[node.key] = node.value;
  console.log(page + ': ' + nodes.length + ' keys');
}
fs.mkdirSync(path.join(ROOT, 'assets'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'assets/zh.json'), JSON.stringify(dict, null, 2) + '\n', 'utf8');
console.log('total ' + Object.keys(dict).length + ' keys -> assets/zh.json');
