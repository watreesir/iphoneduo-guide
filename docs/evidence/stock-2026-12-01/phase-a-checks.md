# /stock 阶段 A 验证记录（2026-11-30 UTC）

两次构建均为 `VERCEL_ENV=production NEXT_PUBLIC_BASE_URL=https://iphoneduo.io next build --webpack`：改动前取 HEAD `ecaf3e9`（临时 worktree），改动后取阶段 A 工作区。每次抓取 22 个路径 × 6 种语言 = 132 个 URL。

## A1 导航与语言切换器

- 语言菜单（`language-menu.tsx`）与页头搜索列表（`[locale]/layout.tsx`）都按 `availableLanguages()` 过滤；`/stock` 只登记 `['en']`。/stock 页的语言菜单只渲染 `language-option-en` → `/stock`。
- 正文内链：7 处所在页面里，emulator 无译本且只开英文；experience 与首页的链接限 `locale === 'en'`；buying-guide、price、release-date、预购新闻均有 5 种译本 MDX，不会回退渲染英文正文。
- 抽查：/zh、/ja、/ko、/es、/ru 的首页、/experience、/price（15 页）中 `href` 含 stock 的链接数均为 0。另对这 5 种语言的首页、experience、price、buying-guide、release-date、预购新闻共 30 页的原始 HTML（含 RSC 内嵌数据）搜索 `/<语言>/stock`、`"/stock"`、`iphoneduo.io/stock`，命中 0。
- 全部 132 个 URL 中出现的 stock 相关链接逐个 curl：`/stock` 200（21 个英文页面引用）；3 个页内锚点；`https://iphoneduo.io/stock` 仅出现在 /stock 自身的 canonical/hreflang（尚未上线）；另有 2 个 URL 中恰好含 “stock” 的外部来源（AppleInsider、Investing.com，改动前就有，curl 返回 403 为对方拦截脚本请求）。
- `/zh/stock`、`/es/stock`、`/ru/stock`、`/ko/stock`、`/ja/stock` 均为 404，且无任何页面链向它们。

## A2 共用 Table 组件

`/price`、`/price/china-price`、`/price/hong-kong`、`/specs`、`/size-comparison`、`/storage` 的纯文本 diff 只有两类变化：页头搜索列表新增 /stock 一条（6 行，所有英文页相同），以及 /price 新增内链句 “Before you order, check stock and delivery times for your region.”。各语言版本这 6 页文本零变化。完整 diff 见 `phase-a-text-diff.txt`。

## A3 lint

仓库没有 GitHub Actions 工作流；`vercel.json` 的 buildCommand 是 `pnpm build`，不跑 `pnpm lint:check`。`src/lib/guide/copy.ts:93` 的格式报错 CI 不拦，仅本地告警，未修改。

## A4 数据戳

`stock.ts` 只存 `stockCheck.checkedAt = 2026-11-30T17:04:00Z`，组件按 UTC 格式化，渲染为 “Stock data last checked: November 30, 2026 (UTC) · Updates every 2–3 days”。FAQ 中未注明时区的 “2026-12-01” 改为 “November 30, 2026 (UTC)”；“How fast” 一节去掉了按 12 月 1 日起算的天数，只保留 Apple 报的日期窗口。

## A6 meta description

“Is iPhone Duo in stock? Apple delivery times and store pickup in the US, UK, China and Hong Kong, checked by hand every 2–3 days. Not a real-time tracker.”（154 字符）。站点的 meta description 取 frontmatter `summary`，所以 `summary` 与 `description` 同步修改。

## A7 交期去重

英文首页、/buying-guide、/release-date 的文本 diff 见 `phase-a-text-diff.txt`。删除的只有 11 月 30 日快照（美英日期窗口、配送方式、门店自提状态及其限定说明）；发布日期、开卖日期、第二波 28 个市场、Get Ready、价格、机型句子全部保留。

## A5 手机端（390×844，Chrome，Playwright）

| 表格 | 容器宽 | 内容宽 | 超出视口 | 被裁单元格 |
| --- | --- | --- | --- | --- |
| 分国家交期 | 350 | 350 | 否 | 0 |
| 补货记录 | 350 | 350 | 否 | 0 |
| 交期历史 | 350 | 350 | 否 | 0 |

页面 `scrollWidth` = 390 = 视口宽。截图：`phase-a-mobile-390-table-1.png` 至 `-3.png`、`phase-a-mobile-390x844.png`、`phase-a-desktop-1440x900.png`（逐表截图时隐藏了吸顶页头，避免拼接重叠）。

## A8

本轮新增和修改的文件都不在 `public/` 下；本地服务器请求 `/docs/STOCK-PAGE-SOP.md`、`/docs/evidence/.../apple-store-check.json` 返回 404。

## 附带发现（未修改）

任何以 `.md` 结尾的根路径（如 `/PROJECT_KNOWLEDGE.md`、`/foo.md`）改动前后都返回 500 而不是 404，响应中不含文件内容。
