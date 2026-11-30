# 项目知识与本轮改动报告

## 2026-12-01：/stock 库存与交期页（英文版，本地未发布）

新增 `/stock`，站内唯一的库存 / 到货页，承接 `iphone duo availability / in stock / stock`。数据集中在 `src/lib/guide/stock.ts`，表格组件在 `src/components/guide/stock-tables.tsx`，正文在 `content/guide/stock.mdx`；结构化数据只有 Article + FAQPage。四地数据来自 2026-11-30 16:58–17:04 UTC 的 Apple 官网只读核对（见 `docs/CONTENT-SOURCES.md` 同日一节与 `docs/evidence/stock-2026-12-01/`），未核对项写 not checked。暂只发布英文，`publishedLanguages` 中 `/stock` 为 `['en']`，进入 sitemap 的英文部分。6 处内链：buying-guide、price、release-date、预购售罄新闻、emulator、experience（仅英文）、首页（仅英文）。维护流程见 [STOCK-PAGE-SOP.md](docs/STOCK-PAGE-SOP.md)。阶段 A（上线前必修）已把英文首页、buying-guide、release-date 中的 11 月 30 日美英交期快照缩为一句话并链到 /stock，其他语言版本仍保留各自快照。数据戳按 UTC 日期显示，单一来源为 `stock.ts` 的 `stockCheck.checkedAt`。逐项验证记录见 `docs/evidence/stock-2026-12-01/phase-a-*`。

阶段 B（形态改造）只改模块和样式：H1 下的状态卡（`StockStatusCard`，经 `Article` 的 `lead` 插入），颜色由 `stock.ts` 的 `markets` 自动算出；`stock-filter.tsx` 的地区 × 容量筛选只在前端用 data 属性隐藏行，不改 URL，无 JS 时全部可见；补货记录改为时间线；每行 Check at Apple；手机端每国一张卡。样式变量和圆角只作用于 `main.stock-page`。验证记录见 `phase-b-checks.md`。

## 2026-09-22：七姿态独立开源版

用户确认七姿态导览与 MIT，并授权实现、审核测试、公开仓库和主站上线。本轮新写原创程序化模型、屏幕图案和 Three.js 控件，独立目录为 `open-source/duo-web-simulator/`，公开仓库为 `watreesir/duo-web-simulator`。主站六语 `/experience` 增加源码及同源演示入口；Apple 资源版原导览保留且不在公开范围内。独立演示不进入 sitemap，原 102 个可索引 URL 和核心 SEO 元数据保持。

实际实施、测试、发布证据和统计边界见 [OPEN-SOURCE-RELEASE-2026-09-22.zh.md](docs/OPEN-SOURCE-RELEASE-2026-09-22.zh.md)。历史经验及规则核验见 [GitHub 增长方案](docs/GITHUB-OPEN-SOURCE-GROWTH-PLAN-2026-09-22.zh.md)。本地 84 项单元测试、38 项主站 E2E、3 项独立版综合 E2E 均通过；线上结果以实施记录最终补记为准。开源增长仍需后续数据验证，不承诺排名、收录或 DR 增长。

## 2026-09-16：第一批英文 SEO 内容扩展

### 目标与当前状态

本轮落实 `docs/SEO-REVIEW-2026-09-16.md` 和 `docs/SEO-SOCIAL-RESEARCH-2026-09-16.md` 的首批选题：新增四篇英文内页，同时在现有相关英文页面补充入口。没有开始新文章的中文、西班牙语、俄语、韩语、日语翻译。

本轮为本地实现与验收，**尚未提交 Git、推送或部署生产站点**。开始时工作区已有大量之前任务的改动；本次保留这些内容，不将其混入一次自动发布。本文只描述本轮增量。

### 一、新增页面与内容分工

| 地址 | 解决的问题 | 本轮提供的独立内容 |
| --- | --- | --- |
| `/hong-kong-vs-china` | 在香港还是大陆购买、号码能否激活 | 按购买地／使用地／号码来源的决策表；A3721 与大陆 eSIM 条件；漫游和本地激活的区别；分别链接两地退换政策；购买核对清单 |
| `/make-iphone-duo-animation` | 如何用自己的素材制作折叠动画 | 导入、分配视图、裁切、模板、比例、预览、导出的分步教程；原创输入图片、真实编辑器截图、实际导出的示例影片；解释静音和格式限制 |
| `/size-comparison` | 对角线更大是否意味着视频更大 | Duo 内外屏、iPhone 18 Pro Max、iPad mini A17 Pro 同尺度矩形图；16:9／4:3／2.39:1／9:16 切换；横竖屏切换；视频面积、有效对角线、屏幕利用率及完整计算方法 |
| `/storage` | 256GB／512GB／1TB／2TB 如何选择 | 基于当前用量、增长、离线需求和缓冲空间的预算表；明确假设的计算示例；四个地区的相邻容量升级差价；云端与本地存储的取舍 |

每篇采用现有文章布局、目录、更新时间和 Article 结构化数据。价格页仍承接具体报价，规格页仍承接官方参数，没有为同义词或每档容量批量拆页。

### 二、现有页面的必要补充

- 英文 `/price`：增加地区购买和容量预算入口。
- 英文 `/buying-guide`：增加地区、尺寸、容量三项深入阅读入口。
- 英文 `/specs`：增加尺寸比较与容量选择入口。
- 英文 `/experience`：增加动画教程和尺寸比较入口。
- 只有实际编辑的英文文章更新 `reviewedAt`；体验页 sitemap 的英文更新时间单独更新，其他语言保持原时间。
- 没有更改原页面的标题、搜索摘要、地址、默认语言或现有索引环境开关。

### 三、SEO 与多语言保护

新增 `src/lib/guide/availability.ts` 作为这四篇文章的语言发布清单，由以下位置统一使用：

1. `article.tsx`：页面和 metadata 都先检查语言可用性，未翻译版本返回 404/noindex。防止内容加载器自动回退到英文。
2. `site.ts`：新页面使用英文自指 canonical，只声明 `en` 和 `x-default`；旧页面保留六语加 `x-default`。
3. `sitemap.ts`：只枚举真实发布版本，公开 URL 从 78 增为 82，不增加 20 个未翻译地址。
4. `language-menu.tsx`：新页只提供现有英文版本；原有页面仍可在六语之间切换。
5. `[locale]/layout.tsx`：搜索结果过滤未发布的语言版本。

英文新页不加 `/en` 前缀。原有英文 canonical、13 页标题和 description 已与之前的基线比对。正文、默认尺寸计算结果和表格均在服务端 HTML 中，尺寸选择只是渐进增强。示例影片不自动播放，使用 `preload="none"` 和小体积 poster；示例图片延迟加载。

这些检查用于避免技术性 SEO 回归，**不代表能保证 Google 排名、CTR 或收录时间不波动**。

### 四、事实与素材依据

本轮重新核对以下官方页面，文章在对应事实附近提供链接：

- Apple Duo 规格：`https://www.apple.com/iphone-duo/specs/`
- 18 Pro／Pro Max 规格：`https://www.apple.com/iphone-18-pro/specs/`
- iPad mini 规格：`https://www.apple.com/ipad-mini/specs/`
- 大陆商店：`https://www.apple.com.cn/shop/buy-iphone/iphone-duo`
- 香港商店：`https://www.apple.com/hk/shop/buy-iphone/iphone-duo`
- 大陆 eSIM 支持：`https://support.apple.com/zh-cn/123879`
- 香港在线订单退换政策：`https://www.apple.com/hk/shop/help/exchange_return`
- 大陆退货退款政策：`https://www.apple.com.cn/shop/help/returns_refund`

尺寸工具使用官方标准矩形对角线及像素比例，不把几何估算写成真机 App 或握持测试。容量预算的示例数字为显式假设。差价直接由现有 `product.prices` 计算，避免复制维护第二套报价；价格核验日期仍是原数据的 2026-09-13。

`public/guide/animation-*` 为本轮教程资源：原创输入图约 104KB、实际编辑器截图约 137KB、poster 约 31KB、实际导出 MP4 4,330,042 字节、视觉说明 VTT。示例由现有工具生成并重新解码检查：1080×1080，时长 11.977 秒，对应选择的 12 秒模板。图文明确说明工具采用 Apple 产品展示资产及相应权利归属，没有下载或分发 Reddit/X/TikTok 用户模板。

### 五、实现范围

新增：

- 四个明确的 Next.js page 路由及四篇英文 MDX。
- `src/lib/guide/availability.ts`、`src/lib/guide/screen-size.ts`。
- `size-comparison.tsx`、`storage-price-steps.tsx`、`animation-example.tsx` 三个文章组件。
- `src/styles/guide-comparison.css`，及仅匹配教程示例的少量样式。
- 尺寸几何单元测试、必要的页面/语言 E2E 检查和测试目录说明。
- `scripts/verify-content-expansion-build.py`：本轮的只读 SEO 构建验证脚本。

既有改动限于文章组件注册、语言可用性接入、sitemap、四个英文页面的内链和对应测试。没有改变创作渲染器、素材导入/导出实现、模拟器应用逻辑、API、数据库、支付、依赖版本或全站设计。

### 六、验证记录

- `pnpm content`：通过。
- `pnpm test -- tests/unit/guide`：本项目的命令实际运行全部单元测试，11 个文件、77 项通过。
- `pnpm lint` / `pnpm lint:check`：通过；保留原有 credits 文件中 4 个可选链警告，没有顺便修改无关业务代码。
- 生产构建：`NEXT_DIST_DIR=.next-production-e2e NEXT_PUBLIC_BASE_URL=https://iphoneduo.io VERCEL_ENV=production pnpm build --webpack` 通过，包括 TypeScript 与静态页面生成。默认 Turbopack 构建在本地长时间停滞后中止，使用项目同版本 Next.js 的 webpack 构建完成验收；没有修改默认构建脚本。
- `python3 scripts/verify-content-expansion-build.py`：通过。检查 82 个公开 HTML、原有 13 个英文页面标题/摘要、canonical/hreflang 对应关系、sitemap 集合、所有公开页面内链及锚点、未翻译页面不被索引。
- 与本轮开始前的工作区快照比对：103 个既有非英文 MDX 文件字节级不变（包含项目其他已有内容）。
- 浏览器手动检查：尺寸比较的图表、默认计算结果及教程资源在内置浏览器中正常显示；实际创作导出和影片解码已通过。
- 完整 E2E：37 项全部通过（2.3 分钟），包括既有六语页面、搜索、默认英文、不存在路由、目录锚点、移动端、模拟器状态持久化、素材导入、视频导出、WebGL 回退，以及新增四页和 20 个未翻译地址的 404/noindex。执行：`E2E_USE_BUILD=true E2E_EXPECT_INDEX=true pnpm e2e -c /tmp/duo-seo-playwright.config.ts`。

测试环境说明：默认 headless-shell 的软件 WebGL 在本机造成导入/操作超时。临时测试配置改用已安装 Chromium 的 Metal 图形渲染，原有创作测试和真实影片导出已恢复正常；该配置只位于 `/tmp`，没有改动仓库的 Playwright 配置或为了通过测试修改产品逻辑。

### 七、上线与后续维护

1. 发布时只带入经过确认的项目工作区版本；上线后再检查生产 HTTP 状态、robots、sitemap、canonical、hreflang 及资源加载。本轮不声称已完成生产发布。
2. 后续增加译文时，先完成正文、交互组件文案及来源核对，再把 `availability.ts` 扩为相应页面的实际语言列表，同步验收搜索、菜单、sitemap 和双向 hreflang。不能仅移除英文限定而继续依赖英文回退。
3. 第一轮复盘记录四个新 URL 的发现、抓取、收录和首次展示；原有英文价格等页面单独看查询、地区、设备与排名区间。小样本的总 CTR 变化不直接归因于本轮。
4. 屏幕尺寸页仍是标准矩形近似；动画教程没有音轨混合、透明背景或 CapCut 项目导出承诺。地区激活/退换政策和价格随官方更新复核。
5. `scripts/verify-multilingual-build.py` 是此前 78 URL、英文正文完全不变的历史多语言阶段检查；本轮新增内容后的验收使用 `scripts/verify-content-expansion-build.py`，不要把有意新增的正文和 URL 当作旧阶段失败而回滚。

## 2026-09-16：多语言关键词方法学习与交接

已根据负责人提供的哥飞文章全文、完整长图和分段截图，整理 [多语言关键词调研、译写与维护手册](docs/MULTILINGUAL-KEYWORD-PLAYBOOK.md)。包含全部可操作知识点、韩语案例、工具比较条件、证据边界、主辅词落地、已验证用词保护、GSC 观察、可复制模板和本站四篇新页的实施前检查。

原文经验、案例观察、执行补充与项目约束在文档中分开标注。未重新执行文章中的趋势/搜索量实验，不将原文案例当成本站关键词研究成果。本轮只新增指导文档及本条索引，没有修改代码、现有译文、语言发布范围或生产站点。

## 2026-09-16：四篇新内页五语补齐（本地实现）

### 交付范围

四篇英文先行内页现已补齐简体中文、西班牙语、俄语、韩语、日语，共新增 **20 篇完整 MDX**。连同英文，每篇均有六种语言，本地公开内容 URL 从 82 个增加至 **102 个**：

- `/hong-kong-vs-china`：地区购买、号码和 eSIM 资格、成本、退换与维修检查。
- `/storage`：容量选择、五项预算、完整算例、相邻容量差价、云空间与备份。
- `/size-comparison`：视频显示面积、黑边、计算参数和公式、机身尺寸、模拟边界。
- `/make-iphone-duo-animation`：素材准备、导入与分配、裁切、编排、导出、示例、故障排查及隐私说明。

新增页面位于 `content/guide/<slug>.<locale>.mdx`。正文保留英文所有二级／三级章节、表格行和编号步骤，译文链接指向对应语言。没有新增相同意图的重复关键词页。

### 本地化依据与边界

按 [多语言关键词手册](docs/MULTILINGUAL-KEYWORD-PLAYBOOK.md) 执行，具体候选、中文含义、公开来源、采用位置、排除意图及保护规则见 [本轮研究记录](docs/MULTILINGUAL-CONTENT-EXPANSION-2026-09-16.md)。

核对了 Apple 与 Adobe 的当地表达以及现有工具按钮名称。部分语言的 Apple 支持页型号清单未同步更新，故只将其用作表达参考，地区激活等事实继续使用英文页已经核验的对应来源。没有因翻译语言变更价格地区、币种、设备型号或能力承诺。

本轮未取得 Ads 搜索量，也未取得 Trends 曲线；一次韩国同图比较读取受限。所采用的是有语料依据的自然表达和明确意图的长尾试用方案，**不称作高搜索量已验证**。未进行外部母语人工审校，未抓取新的 GSC 数据，尚无这些译文的生产搜索表现。

### 组件与内链

- `src/lib/guide/article-tools-copy.ts`：类型约束的六语文章组件文案。互动组件只接收当前语言文案。
- 尺寸组件翻译选择器、方向选项、图例、内外屏名称、表头、说明和 SVG 无障碍描述；数字按语言习惯格式化。几何计算未改。
- 容量差价组件翻译表头及说明；继续直接使用原有地区价格，未创建第二套价格数据。
- 示例组件翻译图注、alt、下载链接、视频名称；新增五份 `public/guide/animation-example.<locale>.vtt` 视觉说明。
- 演示素材和编辑器截图保留原始英文画面，各译文明确标注这一点。没有声称原示例视频的内嵌画面已被翻译。
- 原有价格、规格、购买指南的五语版本各追加一段相关链接，共 15 页；体验页加入五语动画教程和尺寸对比入口。没有改写旧页面主体或原标题／摘要。
- 手机窄屏初测发现韩语容量标题中连续的容量串溢出，已改成带空格的逗号分隔；日语使用日文顿号。只调整新译文，未修改全站 CSS。

### 英文与 SEO 保护

- 英文 URL 不迁移，默认英文无语言前缀；未修改英文文章源文件、已有英文标题和摘要。
- `availability.ts` 保留逐页语言发布规则；只有在 20 篇真实译文及相关组件完成后才开放六语。没有让英文回退内容伪装成译文。
- 每页自 canonical；六语互相对应的 hreflang 和指向同篇英文的 x-default；搜索、语言菜单、sitemap 同步。
- 生产构建审计覆盖 102 个 HTML 和 102 个 sitemap URL，检查页面语言、索引指令、canonical、互链、内链及锚点。
- 新增 [本轮基线](docs/MULTILINGUAL-CONTENT-EXPANSION-BASELINE-2026-09-16.json)：14 个英文公开 MDX 的字节哈希、15 个既有译文的 title/description/summary；构建脚本检查全部保持不变。工作时另行核对了全部 67 个英文 MDX，均未改变。
- 继续检查最初 13 个英文公开页面的标题／摘要基线；新译文构建标题与摘要必须匹配真实译文源文件，防止语言回退。

这些验证说明发布实现符合既有技术约定，不等于保证未来搜索排名不波动。此次未改变生产站点，上线后仍须复核生产响应和 GSC。

### 验证结果

- `pnpm content`：通过。
- `pnpm lint` 与 `pnpm lint:check`：通过，保留原 starter credits 模块的 4 条可选链警告；未修改无关代码处理这些警告。
- `pnpm test`：11 个文件、77 项通过。
- `NEXT_DIST_DIR=.next-production-e2e NEXT_PUBLIC_BASE_URL=https://iphoneduo.io VERCEL_ENV=production pnpm build --webpack`：通过，含 TypeScript；容量标题修正后重建再次通过。
- `python3 scripts/verify-content-expansion-build.py`：通过；包含上述 SEO、基线、20 篇译文章节／表格／外部证据链接和六语 VTT 资源检查。
- E2E：初轮完整 37 项中 35 项通过；发现韩语新标题溢出和旧视频导出时长异常。标题修复后，六语尺寸交互及全部 24 个新增文章语言版本的移动布局复测通过。视频在不受窗口切换影响的独立 Chromium 运行中复测通过（1 项，1.4 分钟），包括下载、1080×1080 解码、实际时长大于 10 秒、重新导入和播放。37 项流程均已有通过记录，但并非初轮 37/37 全绿。
- 浏览器视觉抽查：俄语／日语尺寸页在 390px 窄屏、西语容量页在 1280px 桌面下均可读；宽表保留局部横向滚动，未撑宽整页。抽查未发现浏览器页面错误。截图存于 `/tmp/duo-ru-size-mobile.png`、`/tmp/duo-ja-size-mobile.png`、`/tmp/duo-es-storage-desktop.png`（临时验收资源）。

可见模式的视频复测出现下载等待超时；错误快照明确显示 `Recording cancelled. No incomplete film was exported.`，对应产品既有的后台取消行为，不能把它当作一次有效的完整录制。

测试使用本地生产构建、已安装 Chromium 与 Metal 图形后端，临时配置仍位于 `/tmp/duo-seo-playwright.config.ts`，没有为了测试改变产品导出逻辑或项目默认构建配置。初轮视频能导出并解码为 1080×1080，但时长仅 4.7098 秒（测试选择 12 秒，要求大于 10 秒）；不能将该次失败隐藏为初轮全部通过。独立复测成功说明导出流程可用，但首次短时长的根因没有被完全确认；保留为运行稳定性观察项，发布后仍应在实际浏览器检查成片时长。未为消除测试失败修改录制器或放宽断言。

### 发布状态与后续

**本轮未部署、未提交或推送。** 工作区含之前多个阶段的既有改动，本轮未回滚它们，也未把整个工作区发布。正式上线前须以最终验收结果决定是否就绪；上线后检查生产 102 URL、robots、sitemap、语言切换、资源与已有功能。

定期 SEO 复盘继续按语言路径／精确 URL 查看新页抓取、canonical、查询与展示，单独保留英文对照。初期不以少量点击或全站 CTR 均值决定整页重写。今后英文更新先区分事实变化与措辞润色，保护研究表中采用的本地词，再局部同步。

## 2026-09-16：正式发布与线上验收

### 发布结果

用户明确授权正式上线并要求部署后做基本验收。本轮通过既有 Vercel 项目 `iphoneduo-guide` 发布已验证的工作区，没有迁移域名、修改数据库、支付、账号或重写已有英文 URL。

- 正式站：https://iphoneduo.io
- 新部署：`dpl_dyCr9ZezvMjnUUzNnjKBVxkWHVUb`，Vercel 状态 **Ready / production**。
- 部署地址：https://iphoneduo-guide-1lzu3adph-watreesirs-projects.vercel.app
- 控制台：https://vercel.com/watreesirs-projects/iphoneduo-guide/dyCr9ZezvMjnUUzNnjKBVxkWHVUb
- 创建时间：2026-09-16 23:49:19（北京时间）；CLI 确认正式域名完成绑定，随后 `vercel inspect https://iphoneduo.io` 再次确认。
- 发布前版本：`dpl_5byy3bfDB7gJkEERL899UUvDzW6U`，地址 https://iphoneduo-guide-pddmpscim-watreesirs-projects.vercel.app 。如发现发布回归，可在 Vercel 使用此记录定位上一个生产版本；本次未执行回滚。
- 发布内容：英文、中文、西语、俄语、韩语、日语，每语 17 个内容 URL，共 102 个。新增四类指南为港版与国行对比、容量选择、屏幕尺寸比较、动画制作教程。

### 构建与 SEO 验收

云端执行锁定依赖安装、`pnpm build`，Next.js 16.3.0 / Turbopack 编译、TypeScript、111 个静态输出生成均成功（其中 102 个为公开内容页面，其余为框架／资源输出）。本地发布前审计再次通过；原有 13 个英文页面标题、描述未变。

正式域名全量访问 102 个内容 URL，全部 HTTP 200，逐页核对以下字段与已验证生产构建一致：HTML 语言、title、description、self-canonical、index/follow、六语双向 hreflang、x-default、OG URL。sitemap 有 102 个不重复 URL；robots 包含正确 sitemap 且未全站禁止抓取。六种字幕文件均可访问。教程 MP4 返回 200、video/mp4，并支持字节范围请求。HTTP 与 www 地址均 308 跳转至 HTTPS 主域名。

线上审计使用系统 CA 证书验证 HTTPS；初始本地 Python 默认 CA 缺失以及首页路径映射错误仅涉及临时审计脚本，修正后全量验证通过，未关闭 TLS 验证。

### 浏览器页面验收

正式域名执行 17 项 guide 流程：初轮 15 项通过，2 项因测试中的本地环境假设失败；修正测试后两项独立复测均通过。不能将初轮记成 17/17 全绿。

两处测试修正仅位于 `tests/e2e/specs/guide.spec.ts`：返回英文页使用配置的 baseURL 校验，替代写死 localhost；英文 HTML 语言校验允许 Vercel 插入部署标识属性。线上实际已正确返回 `https://iphoneduo.io/price` 和 `lang="en"`，没有为通过测试修改网站行为。测试文件 Biome 检查通过。

通过范围包括：多语言页面与 SEO、404 与旧 SaaS 路由隔离、搜索与无结果状态、Escape 焦点恢复、语言切换保留文章、四种新增语言本地搜索和内链、移动导航、文章目录与 FAQ、默认英文不被浏览器语言或 Cookie 改写、视频按需加载与外链后备、新内页可搜索、尺寸对比交互、全部 24 个新增文章语言版本的移动端页面宽度。

额外视觉抽查：390px 俄／日／韩尺寸比较页和 1280px 西语容量页正常，宽表在局部滚动；抽查未记录 pageerror。截图为临时文件 `/tmp/duo-live-{ru,ja,ko}-size-mobile.png`、`/tmp/duo-live-es-storage-desktop.png`。

### 3D 加载诊断（验收跨至 2026-09-17）

正式站的三个 Studio 流程初轮均在场景就绪前触发测试的 45 秒等待上限，尚未执行到素材／导出断言。独立浏览器诊断中，同源模型与贴图请求在约第 54 秒全部完成，第 59 秒观察到 `data-ready=true`，截图确认模型正常显示，未记录页面脚本错误。以上是单次本机网络环境测量，不能代表所有地区和设备的加载速度。

产品 `ReferenceCanvas` 原本的加载失败窗口为 60 秒；将 creator E2E 的两处等待从 45 秒对齐为 60 秒，再执行线上功能复测。未提高产品超时、未改模型／加载器／导出器、未降低视频分辨率或时长断言。冷启动接近加载上限是明确的性能观察项，后续应独立评估素材请求数量、体积与缓存，而不能将这次等待时间调整描述成加载性能已经优化。

### Studio 功能验收及导出稳定性

对齐场景等待窗口后，正式站素材导入与镜头分配流程通过（38.6 秒），移动工作台与返回手机流程通过（28.1 秒）。这些总耗时包含导航、加载和操作，不是单独的加载性能指标。

视频导出首次完成下载时生成 23,207 字节 MP4，测试在文件大小断言失败；用 ffprobe 独立复核，确认为 1080×1080、**0.651400 秒**，而用户选择为 12 秒。这不是单纯测试选择器问题，必须保留为导出稳定性缺陷，不能因为内容／SEO 检查通过就宣称全部功能无风险。

随后对正式站做无产品改动的独立诊断：记录到约 12 秒内 354 次导出画布绘制，生成 MP4 的独立解码时长为 **10.079833 秒**、1080×1080。该次结果说明录制可以工作，但不足以解释或消除之前短时长失败。发布前本地也曾出现短成片后独立复测通过的现象；当前不能断言问题由本次多语言内容造成，也不能断言只影响自动化浏览器。

本轮未对录制器、编码格式、帧率或用户端加载窗口做推测性修改。API 核对参考：[Canvas captureStream](https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/captureStream)、[MediaRecorder.start](https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/start)。这些 API 说明不能作为异常根因已经确认的证据。

最终单项隔离复测仍失败：12 秒设置产生 **5.082567 秒** MP4；浏览器可解码、画面颜色检查、1080×1080 分辨率检查已通过，实际时长大于 10 秒的断言失败，后续重新导入步骤未执行。故最终结论为：**内容／SEO 与 17 项页面流程通过，Studio 导入和移动工作台两项通过，视频导出稳定性未通过验收。** 不将那次 10.08 秒诊断成片当成全流程通过，也不重复重跑直到偶然变绿。

### 交付状态与待处理项

- 正式发布已完成，网站保留在本轮生产版本。未发现需要撤回多语言内容的路由、收录配置或页面回归；未执行生产回滚。
- 视频导出短时长问题为高优先级待修复项，需单独定位录制／编码时间戳、首帧与浏览器负载的关系，并在修复后验证 12 秒及其他时长、三种画幅、取消录制和导入播放。当前不能宣称全部功能验收完成。
- 3D 首次加载偏慢需另行优化，先记录冷／热缓存与不同网络条件，避免仅靠延长超时掩盖性能问题。
- 本轮产品代码未在部署后改动；部署后的本地变动是两份 E2E 测试的环境兼容修正及发布报告。未提交／推送累积工作区，也未把测试调整当作线上功能修复。
- 线上 SEO 配置通过不等于 Google 已收录或排名已提高。后续按语言和精确页面在 GSC 观察抓取、索引、查询、展示与点击，并保留英文对照；不因短期点击少而整页重写。

临时证据：`/tmp/duo-live-audit-result.json`、`/tmp/duo-production-acceptance-20260916`、`/tmp/duo-production-acceptance-retest`、`/tmp/duo-production-creator-retest`、`/tmp/duo-production-export-isolated`。临时文件可能被系统清理，本报告已保留部署 ID、结论和关键失败数值。
