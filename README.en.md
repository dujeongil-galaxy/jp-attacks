> Language: **English** · [中文](README.md) · [日本語](README.ja.md) · [한국어](README.ko.md)
> **README sync rule (added 2026-12-05, long-term)**: whenever the Chinese README is updated, all other language READMEs (English / 日本語 / 한국어) must be translated and updated in the same change. Updating only the Chinese source and leaving translations at an older version is not allowed.
> **CI push rule (added 2026-12-07, long-term)**: before every push, run the full local verification suite and confirm all CI checks pass — push only when everything is green. Never verify after pushing or fix a red CI afterwards; "broken after push" keeps triggering email alerts. README changes must also be synced across all four languages before pushing.
> **Hard push rule (machine-enforced, set 2026-12-07)**: a local `.git/hooks/pre-push` hook is installed and runs the full verification suite on every push. If any check fails, the push is rejected outright — this is enforced by the hook, not by goodwill. Do not bypass with `--no-verify`, and never verify after pushing.


# Two vicious incidents against Japanese victims

> 本项目以 MIT 许可发布，禁止 Claude 使用。Licensed under MIT — No Claude.

> What should be held to account is Japanese militarism and its postwar refusal to reflect — not ordinary Japanese people, still less the lives of the innocent taken to "vent anger."

A personal record site: each of two vicious incidents whose victims were Japanese civilians has its own page, joined by a background account of postwar reckoning. The homepage is only an entry point; read the body page by page.

### 👉 [Open the live site](https://dujeongil-galaxy.github.io/jp-attacks/)　·　[View this page rendered on GitHub](https://github.com/dujeongil-galaxy/jp-attacks)

> Opening `/README.md` through the Pages address yields plain text with no formatting; use the second link above to see it rendered.

## Four languages

| Language | Address |
| --- | --- |
| Chinese (only source text) | https://dujeongil-galaxy.github.io/jp-attacks/ |
| English | https://dujeongil-galaxy.github.io/jp-attacks/en/ |
| 日本語 | https://dujeongil-galaxy.github.io/jp-attacks/ja/ |
| 한국어 | https://dujeongil-galaxy.github.io/jp-attacks/ko/ |

Each page has "中文 / EN / 日本語 / 한국어" buttons at the top: plain links with no JS dependency, the current language highlighted, and short labels on narrow screens (CN / EN / JA / KR). All four languages carry their own complete text and `canonical` / `hreflang`, and remain readable with JavaScript off.

This README also comes in four versions: `README.md` (Chinese source), `README.en.md`, `README.ja.md`, `README.ko.md`. Each begins with language-switch links — one click jumps to the matching version. GitHub detects and renders them by filename; the Chinese file is the source text, so edit it first.

## Pages

**`index.html` — Incident Home**
Entry cards for the two incidents, with the site-wide line: what should be held to account is militarism and the refusal to reflect, not ordinary Japanese people.

**`tokyo.html` — Tokyo platform pushing**
2026-11-30, JR Sōbu Line Rapid, Bakurochō Station, Tokyo. A 20-year-old Chinese male student pushed a 19-year-old Japanese female university student from behind off the platform, killing her. The page covers the sequence, camera footage and statements, motive, impact and aftermath, and states explicitly: public statements point to "any woman would do" and "sentence me to death so I can see my mother" — **available reporting does not support characterizing this particular perpetrator's motive as "anti-Japanese."**

**`shenzhen.html` — Shenzhen schoolboy stabbing**
2024-09-18, about 200 metres from the gate of the Japanese school in Shenzhen. A 44-year-old Chinese man stabbed a 10-year-old Japanese boy, who died the next day; first-instance death sentence on 2025-01-24, executed 2025-04-21. The page covers what happened, why this was violence against an innocent Japanese civilian, the case timeline, and background on the Suzhou case that same year.

**`debt.html` — Unpaid blood debt**
A background page, not a third case. 1931–2007: the fourteen-year war and the Tokyo Trial, the 1972 Sino-Japanese Joint Statement waiving state reparations, the 2007 Japanese Supreme Court final ruling that closed off individual claims, and how this debt seeped into ordinary people's psychology.

**`note.html` — Editorial Note**
Scope of inclusion, how the two cases are characterized, the layering of facts and sources, and the disclaimer. Read this first to understand why the site is written the way it is.

**`404.html` — Page not found**
Dark custom 404 with links back into the site.

Reading order: the two incidents stand on their own, with no merged narrative; `debt.html` is background, `note.html` is the editorial line.

## Editorial line

- **Shenzhen case**: the perpetrator chose the "September 18" commemoration day and targeted a 10-year-old child going to and from the Japanese school — selecting the most defenseless target by nationality. This site characterizes it as violence against an innocent Japanese civilian.
- **Tokyo case**: motive is presented as reported, without substituting the suspect's personal statements with "anti-Japanese"; it is recorded because the victim was an innocent Japanese civilian.
- **Facts and stance kept separate**: time, place, identities, arrest, judgment and execution rest on Japanese media, police notices, court information and official documents; the suspect's statements, motive and criminal responsibility are media-reported and do not represent final judicial findings. The site owner's position is marked separately as "Editor's note / this site's characterization" and is not mixed into the factual narrative.
- **Sources layered**: the Shenzhen case's judicial process rests on Nanshan District Bureau notices, court information and the Foreign Ministry press conference record; the Tokyo case on NHK, Kyodo, TBS, Sankei, Asahi, FNN, *Mainichi Shimbun* and JR East official information. Chinese mainland media serve only as leads, not as grounds for conclusions.
- **No group attribution**: the site records violence against innocent civilians and does not endorse overall judgments of any ethnic group. The disclaimer at the end of each page states: whatever the nationality of perpetrator or victim, violence that takes an innocent life should be condemned.

## Tech and structure

Pure static HTML, CSS/JS all inline, zero external dependencies; supports system dark mode and `prefers-reduced-motion`; includes `.nojekyll` and a dark 404, ready for GitHub Pages. The Chinese pages are the only source text; `en/`, `ja/`, `ko/` are generated by script — do not edit by hand. All four languages end the navigation with a "源码 / Source / ソースコード / 소스 코드" button linking straight to this repository.

```
index.html / tokyo.html / shenzhen.html / debt.html / note.html   Chinese source text (5 pages)
en/ ja/ ko/                                                       generated pages (5 each, do not edit)
404.html                                                          custom 404
.nojekyll                                                         skip Jekyll
assets/zh.json                                                    key table extracted from Chinese pages
assets/en.json / ja.json / ko.json                                three translated dictionaries
scripts/i18n-scan.mjs                                             shared scanner
scripts/extract-i18n.mjs                                          generates zh.json
scripts/build-i18n.mjs                                            generates the three language pages
scripts/verify-i18n.mjs                                           verification + fault-injection self-test
```

## After editing copy

Change only the five root Chinese source pages; change translations only in `assets/<lang>.json`. After structural changes, re-extract the key table and fill in translations, then rebuild and verify:

```bash
node scripts/extract-i18n.mjs   # only when page structure changes; resets zh.json
node scripts/build-i18n.mjs     # generates 15 pages in en/ ja/ ko/
node scripts/verify-i18n.mjs    # must print VERIFY OK, fault injection 3/3 detected
```

Verification covers 209 keys across three languages, HTML tag consistency, each translation actually rendered, the four language buttons, the navigation source link, and `canonical` / `hreflang`; it also deliberately deletes keys and breaks links to confirm every assertion really fails.

## Local preview

All assets use relative paths — double-click `index.html` to read; to simulate the online subpath:

```bash
python -m http.server 8000
# http://localhost:8000/
```

## Deployment

Settings → Pages → Source: `Deploy from a branch`, branch `main`, directory `/ (root)`. The repository About website already points to <https://dujeongil-galaxy.github.io/jp-attacks/>; CDN caching applies after updates, so force-refresh if needed (Ctrl+F5).

## Disclaimer

This is a personal record and commentary site, not the position of any institution; the content is not legal advice. These events are recorded to remember the victims and hold perpetrators to account, not to incite hatred against any group.

## Changelog

- 2026-12-05: Added README; the repository About was a string of question marks, replaced with a readable description and a Website link.
- 2026-12-05: Added English/Japanese/Korean versions (5 pages each), top language buttons, and build/verification scripts; README synced with maintenance notes.
- 2026-12-05: Added a "Source" button to all four navigation bars, linking straight to the GitHub repository.
- 2026-12-05: Added this English README with a language switcher to the other three.

## 推荐

VPN机场推荐：

https://47.112.97.173:8000/register?aff=v17mHNYv

备用线路：

https://43.129.78.33:8000/register?aff=v17mHNYv · https://74.82.196.10:8000/register?aff=v17mHNYv

点击[这里](https://github.com/dujeongil-galaxy)关注我的其他项目
