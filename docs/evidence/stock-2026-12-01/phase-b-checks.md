# /stock 阶段 B 验证记录（形态改造）

构建同阶段 A：`VERCEL_ENV=production NEXT_PUBLIC_BASE_URL=https://iphoneduo.io next build --webpack`，对比基准为阶段 A 提交 `3122adf` 的构建。改前截图即 `phase-a-*.png`。数据未改：四个市场的数字全部来自 `apple-store-check.json`（美 57 店 = 12+12+12+12+9，英 29 店，大陆 20/26 店仅 256GB 星光白，香港 6/6 店 3 个配置；美 31 天 = 11-30 → 12-31，英 36 天 = 11-30 → 1-5）。

## 模块

| 模块 | 位置 | 说明 |
| --- | --- | --- |
| B1 状态卡 | `StockStatusCard`（`stock-tables.tsx`），经 `Article` 的 `lead` 放在 H1 正下方，替代摘要段 | 美国为主：左句子、中间大数字（到 Apple 最早送达日的天数）、右色块；下方英港陆三个市场的状态链到表格行；底部数据戳 |
| B2 筛选条 | `StockFilterBar`（`stock-filter.tsx`，客户端） | 地区 All/US/UK/CN/HK × 容量 All/256GB/512GB/1TB/2TB，只在 `<main>` 上写 data 属性，由 CSS 隐藏不匹配的行；不改 URL、无新路由；同时筛选交期表和补货时间线 |
| B3 补货时间线 | `RestockTimeline` | 时间 → 地区 → 配置 → 状态 → 持续多久 → 来源标签（Our check / News report）+ 链接 |
| B4 Check at Apple | 交期表每行最后一列 | `target="_blank"`、`rel="nofollow noopener"`（任务原定含 `sponsored`，这些不是付费链接，经确认去掉），正文内唯一的实心按钮 |
| B5 手机卡片 | `guide.css` `@media (max-width: 767px)` | 每个国家一张卡，≥768px 才是表格 |
| B6 非实时说明 | 状态卡正下方 `.stock-note` | 两种视口的首屏都能看到 |

色块规则（由数据自动算出）：任一配置当天可取为绿 Pickup today；否则有 Apple 交期为黄 Order and wait；两者都确认没有为红 Hard to get；交期没查到、或没有交期且有配置未查为灰 Not checked（图例只在出现时显示）。当前美、英为黄，大陆、香港为绿。

## 硬约束核对

- Title `iPhone Duo In Stock: Delivery Times & Restock Tracker`、H1 `iPhone Duo stock and delivery times`：逐字一致。
- canonical `https://iphoneduo.io/stock`，robots `index, follow`，description 未变（154 字符）。
- JSON-LD 类型：`Article`、`FAQPage`，与阶段 A 相同。
- 路由：`/in-stock`、`/availability`、`/stock-tracker`、`/stock-checker`、`/zh/stock` 均 404；筛选后 URL 仍是 `/stock`，无 query。`/stock?region=uk` 返回同一页（canonical 仍为 /stock），页面不读取任何 query。
- 文案：正文无 live stock / realtime / live tracker；“real-time” 只出现在 “this page is not real-time” 和原 FAQ “Is this a real-time stock tracker? No”。独立运营、与 Apple 无关联的说明在首屏。
- 其他页面：132 个 URL 中除 /stock 外，Title、H1、canonical、robots、description、hreflang 零变化；正文按行排序后零变化。唯一的逐行差异是页头搜索列表中 “Apple September 2026 event” 一条的位置，fumadocs 生成 `.source` 的文件顺序在不同构建间不固定，与本次改动无关（阶段 B 第一次构建时没有出现这一差异）。/experience、/emulator 文本与阶段 A 相同。

## 行为验证（Playwright，系统 Chrome）

- 初始：4 个市场行、16 条容量取货、14 条时间线全部可见。
- UK：只剩 UK 行；时间线 5/14，提示 “Showing 5 of 14 entries (UK). Show all”。
- UK · 256GB：UK 行只显示 256GB 一条；时间线 5/14。
- CN · 2TB：只剩大陆行的 2TB；时间线 2/14。
- 全部重置后恢复 4 / 16 / 14。整个过程 URL 不变。
- 关闭 JavaScript：筛选条隐藏（`<noscript>` 样式），交期表 4/4 行、交期历史 8/8 行、时间线 14/14 条全部可见。
- 390px：文档宽 390，两张表 clientWidth = scrollWidth = 350，被裁切单元格 0。

## 视觉规范

- 颜色：`.stock-page` 上 6 个角色变量 `--stock-bg`、`--stock-surface`、`--stock-text`、`--stock-muted`、`--stock-accent`、`--stock-border`；另有 3 个状态数据色 `--stock-easy/wait/hard`（只用于色块和圆点）。
- 圆角：只有 `--stock-radius: 4px`。
- 字体：全站无衬线 + 衬线（`--serif`，用于 H1 与状态卡大数字），共 2 种。
- 正文 16px / 1.6；H2 40px（2.5 倍）；H2 上间距 80px。
- 无渐变、无毛玻璃、无阴影、标题无 emoji。
- 作用域只限 `/stock`（`main.stock-page`），全站其他页面样式未动。

## 截图

- 改前：`phase-a-desktop-1440x900.png`、`phase-a-mobile-390x844.png`、`phase-a-mobile-390-table-1/2/3.png`
- 改后：`phase-b-desktop-1440x900.png`、`phase-b-mobile-390x844.png`、`phase-b-mobile-390-delivery.png`、`phase-b-mobile-390-timeline.png`、`phase-b-mobile-390-history.png`
- 桌面表格与筛选：`phase-b-desktop-delivery.png`、`phase-b-desktop-filter-hk-512.png`、`phase-b-desktop-filter-hk-512-timeline.png`
- 文本 diff：`phase-b-text-diff.txt`

## lint

`pnpm lint:check` 与阶段 A 相同：仅 `src/lib/guide/copy.ts:93` 格式错误（CI 不拦，未改）和 `src/credits/` 中 4 条既有警告。
