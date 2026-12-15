## 2026-12-15 · a2b7934 · 友链区套用根仓库四分类模板

- 五个中文源页（index/tokyo/shenzhen/debt/note）的友链区从旧平铺网格换成根仓库的四分类卡片模板——教程·工具·理财 / 安全·维权·应急 / 社会事件·公共议题 / 数据·观察·随笔，左侧 sticky 分类导航（手机端横排），组内按加入时间从旧到新；每站 21 卡（剔除指向本站自身的那张），源码按钮仍指向本站仓库。
- 四语页 en/ja/ko 同步重建：新增的分类导航/标题文案与四张新卡片（计算机网络入门教程 / 手机被盗应急指南 / 师生冲突对比 / 家庭教育·Switch 退货讨论）译法直接沿用账号内 TSV 多语站字典，零中文兜底。
- 顺手修好本仓长期存在的 i18n 基线错位：旧 zh.json 是按 CRLF 源页扫出的位置键，CI（LF checkout）下 `verify-i18n` 必然判红（122 文本漂移 + 16 新增键 + 7 陈旧键）。本次用 LF 归一化重扫、按中文文本匹配迁移全部旧译文、只给新增键补译文，并加 `.gitattributes`（`* text=auto eol=lf`）锁定跨平台换行符，本地与 CI 全绿。
- 校验：verify-i18n（3 语 × 5 页 × 369 键，故障注入 7/7）、verify-friendlinks、verify-readme-i18n（故障注入 3/3）全绿；LF checkout 往返复验通过。

## 2026-12-10 · 新增 Android 每日打卡提醒友链

- 全站友链区新增 https://github.com/dujeongil-galaxy/android-daily-checkin-reminder，与账号下其他仓库相互挂链；多语页面按语种显示卡片文案。
- 该仓库为纯 Android 源码、无 GitHub Pages，按约定挂 GitHub 仓库页。

## 2026-12-10 · 新增 Visa / Mastercard 多币种余额账本友链

- 全站友链区新增 https://github.com/dujeongil-galaxy/visa-mastercard-balance-ledger，与账号下其他仓库相互挂链；多语页面按语种显示卡片文案。
- WorkBuddy 托管项目按站长约定只挂 GitHub 仓库页，不挂托管域名。


## 2026-12-10 · 887f560 · 全站源码按钮 + 暴力年检链接修正

- 每个网页挂指向本仓库 GitHub 的源码按钮（a[data-src-btn="1"]），四语文案；新增 verify-friendlinks.mjs 断言 + 故障注入（删按钮必判红）。
- 友链清单里暴力年检从 Pages 改 GitHub 仓库链接。

## 2026-12-10 · 5e22dae · 全站统一友链卡片

- 所有网页页脚统一为卡片式友链（17 个账号内项目互推，按页面语言显示四语文案，跳过本站自身）。
- 删除此前批量插入的纯文字链区块；全站禁止 qpet，新增 scripts/verify-friendlinks.mjs 机器断言（含故障注入）。
# CHANGELOG · jp-attacks

## 2026-12-07 · `409ceaf` · 合并远端并修复 index 字典错位基线

- **起因**：本地功能分支推不上去——远端 main 多了 7 个提交（友链「隧道 · 九十秒」+ README CI 规则）。合并后发现远端自身校验就是红的：加了友链却没重扫 `zh.json`，index 页键位整体错位一位，`verify-i18n.mjs` 故障注入自检直接判红（同 PITFALLS 位置编号坑）。
- **改动**：以远端中文源页重扫字典（224→225 键）；旧译文按中文文本匹配迁移；新增友链 `index.html.028` 的译文从远端已重建的四语页原样提取；重建 15 页。校验恢复全绿后才继续。
- **验证**：`verify-i18n.mjs` 225 键 × 3 语言、注入 7/7；`verify-readme-i18n.mjs` 注入 3/3。

## 2026-12-07 · `b51973d` · debt.html 加读前引导与延伸阅读链接

- **改动**：中文源页 `debt.html` 顶部（crumb 后、h1 前）新增 `.foreword` 读前引导块三段——告知本页原样保留了针对特定人群的极端表述、划清「经历只解释成因不产生豁免」、点明这些话落在具体的人身上；末尾新增 `.foreword__note` 延伸阅读备注，链接到 shuangxiugou 的 notes.html，并澄清与重庆工作室开发的同名微信小程序无关。配套 CSS（含深色模式变量沿用）。
- **i18n**：`extract-i18n.mjs` 重扫（223→224 键）；旧译文按中文文本匹配迁移（不按键位数字，见 PITFALLS）；新增 5 条译文（引导三段 + 末尾两点合并进备注段），含 `<a href>` 外链标签四语原样保留；`build-i18n.mjs` 重建 15 页。
- **验证**：`verify-i18n.mjs` 224 键 × 3 语言全绿、故障注入 7/7；`verify-readme-i18n.mjs` 四语 README 全绿、注入 3/3。
- **备份**：`D:/WorkBuddy-Cache/tmp/backup-jp-pre-note/`。

## 2026-12-06 02:38 · `d482a7d` · 全站检查：修复源页与字典脱节导致的重建退化

- **起因**：站长要求全站巡检，不能只修发现问题的哈韩站。本站中文源页 12 月 5 日新增 2 段口径说明与 8 条友链，但 `assets/zh.json` 未重扫；从源页重建 en/ja/ko 首页会产出 `<div class="note">undefined</div>`，友链标题和条目整段退回中文。
- **根因**：原 `verify-i18n.mjs` 只读 `assets/zh.json`，不实时扫描中文源页。源页改了、字典没改，校验照样全绿（3/3 注入），CI/本地都拦不住。字典按位置编号（`index.html.001`…），源页加内容必然错位。
- **改动**：重扫 zh.json（209→219 键），补 10 条译文（2 段口径 + 8 条友链），构建器 EXTRA 补友链标题三语；重建 15 页。校验器新增 4 类断言：源页键位与 zh.json 双向一致、生成页不得出现 undefined、不得残留中文友链标题、译文不得整段仍是中文。故障注入 3→7 组。
- **验证**：`node scripts/verify-i18n.mjs` → 3 语言 × 5 页 / 219 键全绿，7/7 注入判红；另实际注入「源页新增中文但字典未更新」与「译文改回中文」两种故障，均判红后恢复。
- **补充**：`verify-readme-i18n.mjs` 3/3 判红通过。

## 2026-12-05 · 友链加入 internet-addiction-camps
- 中文源页友链区新增网瘾学校记录站，四语页同步重建。
