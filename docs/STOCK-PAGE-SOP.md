# /stock 页面维护 SOP

/stock 是站内唯一的库存 / 到货页面。不要再开 /in-stock、/availability、/tracker 等副本，也不要按城市、门店、运营商批量生成页面。

## 每 2–3 天：核对四个市场

1. 依次打开 Apple 配置页：美国 `https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked`、英国 `https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white`、中国大陆 `https://www.apple.com.cn/shop/buy-iphone/iphone-duo/mk2m4ch/a`、香港 `https://www.apple.com/hk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white`。只读，不登录、不加购物袋、不下单。
2. 交期：在 “Get delivery dates / 送货选项” 中输入固定邮编（美 10001，英 SW1A 1AA），记录全部配送方式和日期。中国大陆记录 “预计发货日期”；香港记录 “Delivers”。
3. 取货：在 “Check availability / 查看供货情况” 中按固定地点查询（美 10001、90001、60601、94103、98101；英 SW1A 1AA、M1 1AE、EH1 1YZ；大陆 上海黄浦区、北京朝阳区、深圳福田区；香港 Central），8 个配置逐一记录每家门店状态。也可以在已打开的 Apple 页面里重复该页自身的 `/shop/fulfillment-messages` 请求批量读取（方法见 `docs/evidence/stock-2026-12-01/apple-store-check.json`），但至少一个配置要在 Apple 可见浮层里目视核对。
4. 同时记下 UTC 时间与当地时间。亚洲凌晨看到的 “Today” 指当地当天。
5. 核对不到的市场或配置写 `not checked`，不留空，不按上次数据或常识推测。

## 更新哪些地方

- `src/lib/guide/stock.ts`
  - `stockCheck.checkedAt`、`stockCheck.detail`：页面顶部数据戳，每次必改。`checkedAt` 写本轮核对结束的 UTC 时间（如 `2026-11-30T17:04:00Z`），页面自动显示为 “November 30, 2026 (UTC)”；`content/guide/stock.mdx` 的 `reviewedAt` 必须与它相同。
  - `markets`：四个市场各一项。`checkedDate`、`checked`（当地核对时间）、`deliveryWindow`（Apple 原文日期窗口）、`delivery`、`earliestDelivery`（窗口第一天，`YYYY-MM-DD`；Apple 只给 “4–5 weeks” 这类相对说法时写 `null`，页面不出天数）、`pickup`（`pickupCounts(查询门店数, { '256GB Star White': 有货门店数, ... })`，没写的配置即 0 家；某配置没查到就不要用这个函数，逐项写 `available: null`，页面显示 not checked）、`storesChecked`、`notes`、`source`。交期没查到时 `delivery` 写 `'not checked'`。
    - 首屏状态卡与色块由这些字段自动算出，不要手写：任一配置有当天取货为绿（Pickup today），否则有 Apple 交期为黄（Order and wait），两者都确认没有为红（Hard to get）；交期没查到、或没有交期且有配置没查到时为灰（Not checked），不硬判颜色。状态卡大数字 = 美国 `earliestDelivery` 减 `checkedDate` 的天数。
  - `deliveryHistory`：在最上面追加一行（美 10001、英 SW1A 1AA 的首个免费配送窗口）。
  - `restockLog`：只要任一市场的取货状态有变化（出现或消失），在最上面追加一条；并回填上一条的 “How long it lasted”（只写前后两次核对能证明的范围）。每条必须填 `regions`（`us`/`uk`/`cn`/`hk`）、`capacities`（涉及的容量；全部配置写全四个）和 `origin`（自己核对为 `check`，转引媒体为 `report`），筛选条靠这三个字段工作。
- `content/guide/stock.mdx`
  - frontmatter 的 `reviewedAt`（UTC，决定 sitemap lastmod 与 dateModified）。`summary` 即 meta description，不写日期，平时不用改。
  - 第一节 “Is the iPhone Duo in stock right now?” 的结论与四条要点，“How fast can you actually get one?” 的日期窗口，以及 FAQ 前五条里的数字与日期。
- `docs/CONTENT-SOURCES.md`：新增一节，写明核对时间、方法和原始结果；需要时在 `docs/evidence/stock-<日期>/` 存原始数据。
- 英文的首页、/buying-guide、/release-date 不再保存交期数字，只链到 /stock，不要再往这三处写日期窗口或自提状态。中文、西语、俄语、韩语、日语的首页、购买指南、上市时间页仍各自保存 11 月 30 日快照，在 /stock 出对应语言版之前按原流程维护或另行决定。

## 文案规则

- 不写 real-time / live stock；页面是人工定期核对。
- 不暗示与 Apple 合作、授权或隶属。
- 不写 “sold out forever”“you can't get one” 之类判断；Title、H1 保持不变。
- 每个数字后面都能回答 “你怎么知道的”：Apple 页面 + 核对时间，或媒体报道链接。

## 发布前检查

`pnpm content`、`pnpm lint:check`、`pnpm build`；本地打开 /stock，确认数据戳日期、状态卡数字与色块、两张表和补货时间线无空格、FAQ 数字与正文一致；关闭 JavaScript 时筛选条隐藏、全部行可见。

## 30 天复盘（首次：2027-01-01 前后）

- Google Search Console 查看 /stock 是否已收录，以及 `iphone duo availability`、`iphone duo in stock`、`iphone duo stock` 是否进入前 30 / 前 10。
- 若 30 天仍未收录：先确认 /buying-guide、/price、/release-date、新闻页、/emulator、/experience 与首页上的 6 条内链仍在且可抓取，再确认 /stock 返回 200、`index, follow`、canonical 指向自身、在 sitemap 中。不要只去请求收录了事。

## 需求退潮后的复用

当 iPhone Duo 搜索需求接近零时，把同一结构（首屏状态卡与数据戳 + 结论段 + 前端筛选条 + 分国家交期表 + 补货时间线 + 交期历史 + 渠道对比 + 快速到手结论 + FAQ）复用到下一个缺货新品：复制 `stock.ts` 的数据结构与 `stock-tables.tsx`、`stock-filter.tsx` 组件，新页沿用同样的内链位置和更新节奏。
