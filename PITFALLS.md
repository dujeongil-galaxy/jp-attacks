# PITFALLS · jp-attacks

## 2026-12-15 · 位置编号 i18n 字典 + CRLF/LF：CI 下基线必然判红（a2b7934）

- **现象**：`verify-i18n.mjs` 的 `selfTest` 一进来就抛 `zh.json not in sync with source pages`；本地 Windows checkout（CRLF）和 CI（LF checkout）结论还不一样。本站 i18n 字典的键是位置序号（`index.html.001`…），值是扫中文源页得到的**原始文本片段**，多行值里带着 `\n`/`\r\n`。
- **根因**：git 全局 `core.autocrlf=true`，仓库 blob 存 LF、Windows 工作区检出 CRLF、CI 检出 LF；字典是早年在 CRLF 工作区扫出来的（值含 `\r\n`），CI 换成 LF 源页后逐字比对必飘（实测 122 处文本漂移、16 个新键、7 个陈旧键）。叠加友链改动顺延了键位，迁移旧译文若仍按「原样值」匹配会大面积漏配、退回中文兜底，被 `verify-i18n` 的「译文不得整段中文」断言判红。
- **修法**：① 先把整棵文本树归一到 LF，再 `extract-i18n.mjs` 重扫 zh.json；② 迁移旧译文时对键和值都做 `replace(/\r\n/g,'\n')` 归一化后再按中文文本匹配，匹配不到才查手工译文表；③ 新增 `.gitattributes` 写 `* text=auto eol=lf`，让 blob / Windows / CI 三处换行符统一；④ 校验器的故障注入目标随模板标签从 `</div>` 改成 `</h3>`。
- **验证**：`git commit → clone → autocrlf=true checkout` 往返后 blob 仍是纯 LF，`verify-i18n` 在新检出里全绿——这步必做，只在本机工作区绿不算数。
- **教训**：按位置编号的字典天生脆；只要源页会加内容，就要把「换行符归一化 + 按文本迁移 + eol=lf 锁定」当成标准动作，别指望 autocrlf 帮你。

## 2026-12-07 · 译文里的 `<a href>` 外链：href 与标签必须四语原样保留

- **现象**：引导块末尾备注含 `<a href="https://dujeongil-galaxy.github.io/shuangxiugou/notes.html">双休购</a>`。若译文把链接文字本地化却漏掉 `<a href>`，或改动 href，`verify-i18n.mjs` 报 `tag mismatch`。
- **根因**：校验器按 `<[^>]+>` 抓取标签序列逐字比对 zh 与译文，`<a href="...">` 整个开标签（含 href 字面值）算一个标签。链接文字可换语言，但开标签里的 URL 是标签内容的一部分，不能翻译、不能省略。
- **写法**：四语译文都保留同一条 `<a href="同一URL">本地化链接文字</a>`；只换尖括号之间的显示文字。本次 en 用 Shuangxiugou、ko 用 솽슈거우、ja 保留双休购，href 四语完全一致。
- **配套**：仍是老规矩——源页改动后先 `extract-i18n.mjs` 重扫，旧译文按中文文本匹配迁移，只给新增键补译文，再 `build-i18n.mjs` 重建，最后校验。

## 2026-12-06 · 按位置编号的 i18n 字典：源页一改就错位，且校验器看不出来

- **现象**：中文源页加了几段说明和友链，重建后 en/ja/ko 首页出现 `undefined`，友链全退回中文；但 `verify-i18n.mjs` 全绿。
- **根因**：字典 key 是位置序号（`index.html.001`…），不是 `data-i18n` 语义键。源页新增内容后键位顺延，旧译文贴到新内容上；校验器只读 `assets/zh.json`，不扫源页，所以它认为「字典与生成页一致」。
- **修法**：校验器必须实时扫中文源页并与 zh.json **双向**比对键位和文本，不能只信字典文件；再断言生成页不得出现 `undefined`、不得残留中文原文；再加一条「译文不得整段是中文」，防止生成器把源文直接写进译文造成假全绿。
- **配套**：任何源页改动后先 `node scripts/extract-i18n.mjs` 重扫键位，再补译文，再 `node scripts/build-i18n.mjs`，最后校验。顺序不能省。

## 2026-12-06 · 字典顺序必须与源页扫描顺序一致

- 构建器按位置匹配字典值。若为了「最小化 diff」把 en/ja/ko.json 保留成旧顺序，而 zh.json 已是新顺序，重建会把中文源文写进外文页。
- 校验器原本只查「译文出现在页面里」，译文是中文时照样通过——所以必须同时断言译文不含大段中文。
