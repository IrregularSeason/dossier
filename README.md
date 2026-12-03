# 档案 / Dossier

一页式个人档案。Astro 静态输出，**页面 0 行 JS**，字体自托管并子集化。

**线上**：https://irregularseason.github.io/dossier/ （推 `main` 自动部署）

```bash
npm install
npm run dev        # localhost:4321
npm run build      # → dist/（含字体子集化）
npm run preview
npm run pdf        # → out/dossier.pdf（A4 单页，用本机 Chrome 打印）
```

## 改内容

只改 `src/content/dossiers/no-037.md`，布局不用碰：

| 字段 | 作用 |
|---|---|
| `headline` | 首屏那句话。`\n` 分行，`**…**` 渲染成强调（带红色下划线） |
| `evidence[]` | 三件物证。`tag` 是「做成了 / 搞砸了 / 正在做」，`cost` 那一行是代价，别省 |
| `timeline[]` | `state: now` 高亮最新一条，`state: dropped` 显示删除线 |
| `updated` | 最后校对时间，手动改——这是设计的一部分，不要自动生成 |

正文（frontmatter 后的 markdown）是首屏下面那段自我介绍。

边栏那两行（`共 3 件，3 件附卷宗` / `共 6 条，1 条已划去`）是**由数据数出来的**，不要手写进 md——写了会跟内容对不上。

改完文案后需要重新生成字体子集：`npm run fonts`（`npm run build` 已包含）。

## 卷宗（物证详情页）

索引页只放结论，过程放卷宗。`src/content/evidence/<slug>.md` → `/evidence/<slug>/`。

**索引页要不要链过去，由数据决定**：物证的 frontmatter 里写了 `slug` 才渲染链接（标题 + 末尾那行「卷宗 No. 037-01 · 完整材料 →」）。没写 slug 就是死条目——不会给访客一个 404 的期待。时间线同理，写了 `href` 才可点：

```yaml
timeline:
  - date: "2024-03"
    label: "2024.03"
    text: "库存系统全量上线，交给客户自己维护"
    href: "/evidence/inventory-system/"
```

卷宗页结构：卷首（标签 / 标题 / 副标题 / 登记表：时间·角色·规模·结果）→ 正文（markdown，`##` 渲染成等宽小节标签）→ 附件（第一条默认展开）→ 返回档案。

报头上那句「附属卷宗 N 份」是数出来的，加了卷宗自动变。

## 加第二份档案

1. 新建 `src/content/dossiers/no-038.md`；
2. 新建 `src/pages/no-038.astro`：

```astro
---
import { getEntry } from 'astro:content';
import Dossier from '../layouts/Dossier.astro';
const entry = await getEntry('dossiers', 'no-038');
---
<Dossier entry={entry!} />
```

要批量生成就用 `src/pages/[...slug].astro` + `getCollection('dossiers')`。布局与组件完全复用。

## 字体（唯一有工程量的部分）

全量 Noto Serif SC 变量字体是 **25 MB**，直接自托管等于放弃首屏。所以流程是：

```bash
# 1. 下载源字体（24 MB，不进仓库）
curl -L -o fonts/src/NotoSerifSC-VF.ttf \
  "https://raw.githubusercontent.com/google/fonts/main/ofl/notoserifsc/NotoSerifSC%5Bwght%5D.ttf"

# 2. 子集化：扫描 src/ 里真正用到的字符，裁成 woff2
npm run fonts
```

产物 `public/fonts/noto-serif-sc.woff2`（约 **155 KB / 416 字形**）**要提交进仓库**——CI 上没有源字体，构建会跳过子集化、直接使用仓库里这份。

`scripts/subset-fonts.mjs` 做的事：去掉注释与标签 → 收字 → 补 ASCII 与中文标点 → harfbuzz 子集化（wght 只保留 400–700）。找不到源字体时只警告，不报错，页面回落到系统宋体（macOS 的 Songti SC / Windows 的 SimSun）。

> 加了很多文案后字体不变大？那是漏跑了 `npm run fonts`。字体文件里没有的字会掉回系统字体，混排一眼能看出来。

## 部署

### GitHub Pages（当前，自动）

推到 `main` 即触发 `.github/workflows/deploy.yml` → `https://irregularseason.github.io/dossier/`

- 站点是**子路径**部署，所以 `astro.config.mjs` 里 `base: '/dossier'`；所有站内绝对路径都过 `withBase()`（`src/lib/url.ts`），直接写 `/evidence/...` 会在线上 404。
- 换自定义域名时，把 `site` 和 `base: '/'` 一起改掉。
- 私有仓库**不能**用 Pages（免费计划），这个仓库已设为 public。

### Cloudflare Pages（备选）

连 Git 仓库即可：Build command `npm run build`，输出目录 `dist`，Node 20+。
私有仓库也支持；届时 `base` 要改回 `'/'`。

`public/_headers` 已经写好安全头（CSP 里 `script-src 'none'`，因为这页真的没有 JS）、字体缓存策略。改完记得把 `astro.config.mjs` 里的 `site` 换成正式域名——它决定 canonical。

## 实测数字

| 项 | 值 |
|---|---|
| `dist/index.html` | 12 KB（gzip 4.9 KB，CSS 已内联） |
| 字体 | 155 KB（一次请求，缓存 1 天 + SWR） |
| JS | 0 |
| 图片 | 0 |
| 布局验证 | 1440 / 1024 / 768 / 390 四档无横向溢出，标题恒为两行 |
| 页面数 | 4（索引 1 + 卷宗 3），内部链接 6 条全部 200 |
| 交互 | 附件折叠 + 脚注锚点 + 索引↔卷宗跳转，**仍然 0 行 JS** |
| 打印 | A4 单页 PDF，351 KB，与网页同源 |

## 交互

只有两类，都是 HTML/CSS 原生，页面依然 0 JS：

**1. 脚注双向跳转（P0，修缺陷）**
正文里的 `†` 是 `#fn-1` 锚点，页底脚注带「↑ 回到正文」跳回 `#fnref-1`。命中 `:target` 时脚注顶部规则线变红、用 `box-shadow` 撑出一层极淡底色（不产生位移）。`scroll-margin-top` 让它在滚动后不贴屏幕边缘。

**2. 物证附件（P1，主要交互）**
每件物证挂若干 `<details>`：`▸ 附件 A — 第一版有 43 个字段`。默认收起，点开是一段过程细节——被砍掉的方案、当时的误判、原始材料。收起时它就是一张索引卡，展开就是档案袋里抽出一张纸。

键盘可操作（`<summary>` 原生支持 Tab + Enter），focus 有独立描边。**打印时附件正文不进 PDF，只保留索引行**，所以 A4 仍然是单页。

想加附件：在 md 的物证里写 `attachments: [{ label, body }]`，布局会自动编号 A / B / C。

## 刻意没做的事

- **深色模式**：纸感是这个页面的前提，反色就不是纸了。
- **统计代码**：版记里写着「不收集任何东西」，加了就得改那句话。
- **任何组件库 / 工具类框架**：300 行 CSS 就是这个设计的全部，抽象会稀释它。
- **自动生成「最后校对」**：日期得是人手写的，才像校对过。
- **滚动视差 / 光标跟随 / 卡片 3D 倾斜 / 数字滚动动画**：滚完一遍，知道的东西一个都没多——这类交互是噪音，不是信息。
