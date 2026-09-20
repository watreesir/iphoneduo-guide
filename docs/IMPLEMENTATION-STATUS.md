# 首版实现与验收记录

> 2026-09-16 更新：四篇新内页及五种译文已发布至 https://iphoneduo.io，共 102 个内容 URL。线上 SEO 全量核对与页面交互验收已通过，但 Studio 视频导出时长不稳定，尚未通过该项功能验收；最新发布和验收详情见根目录 `PROJECT_KNOWLEDGE.md` 的“正式发布与线上验收”记录，以下旧记录保留为历史。

日期：2026-09-10。当前状态：本地开发完成，尚未部署到 Vercel。

以下首版记录保留作历史；最新内容与验收以文末第二轮记录为准。

## 已交付

- 英文默认站与 `/zh` 中文站，共 24 个实际内容页面。
- 首页、名称、价格、上市时间、规格、购买指南、发布会、新闻列表及一篇新闻。
- 关于、编辑准则、隐私说明。
- 响应式编辑型布局、独立图标、原创建模示意图、分享图片。
- 本地站内搜索、键盘快捷键、Escape 关闭和焦点恢复、移动导航。
- 文章目录、可横向滚动的参数表、问答展开、相关指南。
- 服务端 HTML、静态预生成、canonical、hreflang、文章 JSON-LD、sitemap、robots。
- Vercel 配置，正式域名 `https://iphoneduo.io`。
- 旧账号、支付、后台、测试与上传 API 已退出 App Router，实际请求返回 404。

## 验收结果

- `pnpm content`：通过。
- `pnpm typecheck`：通过；最终生产构建内的 TypeScript 检查也通过。
- `pnpm lint:check`：0 错误。4 条警告来自保留的 starter 代码，本次新增页面无 lint 错误。
- `VERCEL_ENV=production NEXT_PUBLIC_BASE_URL=https://iphoneduo.io pnpm build`：通过，30 个静态输出（包含框架/元数据输出），24 个双语内容 URL。
- `pnpm e2e`：8 项全部通过，最终用时 24.7 秒。
- 验证正式构建输出：24 条 sitemap URL 均使用正式域名；robots 允许抓取；价格与发布会页面含可解析的 JSON-LD。
- 本地/preview 验证：noindex 生效；分享图片返回 PNG；旧 SaaS 路由与 API 返回 404。
- 浏览器人工检查：英文桌面首页、价格文章、中文 390px 移动首页与内容卡片、发布会页面。

测试过程中修复了：搜索框 Escape 被浏览器原生清空操作吞掉的问题、分享图片被国际化路由改写的问题、Next.js 16 平滑滚动标记缺失。

## 当前不能声称已经完成的事项

1. **Vercel 部署**：CLI 已安装，`vercel whoami` 返回没有登录凭据。尚未创建或绑定 Vercel 项目，未上传、未生成线上地址。
2. **域名**：用户已选定 `iphoneduo.io`，但未验证注册状态、所有权、DNS、SSL 或绑定情况。
3. **联系邮箱**：用户暂未决定。页面没有虚构邮箱或无效联系表单。
4. **最终产品数据**：名称有发布会报道来源；完整官方价格/参数/开售地区仍需逐项补证。规格页保留待核实项目。
5. **正式图片**：当前使用明确标注的示意素材，尚未获得可用的官方图片授权。
6. **流量工具**：未连接 Search Console、统计、广告或联盟计划，未虚构任何流量收益。

## 下一步部署顺序

完成 Vercel 登录 → 选择账号/团队并创建或绑定项目 → 部署 preview → 检查实际页面 → 发布 production → 按 Vercel 给出的真实 DNS 记录绑定域名 → 验证 HTTPS、canonical、robots 和 sitemap → 提交 Search Console。

不要把本地构建通过等同于部署成功。邮箱可以后补；不需要为了上线启用数据库、登录、付款或订阅功能。

## 可恢复性

原 App Router 与素材位于 `starter-archive/`；完整改造前快照位于
`/private/tmp/iphone-duo-baseline/starter-20260910.tar.gz`。项目原本没有 `.git`；
本次未虚构 Git 提交，也未改动其他项目的运行服务。

## 第二轮：发布会后内容核查与视频（2026-09-10）

- 根路径固定英文，禁用浏览器语言自动重定向；显式 `/zh` 及中英文切换保留当前文章。
- 首页产品图换成 Apple 新闻稿照片；新增 16:9 官方发布会播放器、官方短片和官网备用入口。播放器按需加载，隐私说明同步更新。
- 中英文价格、上市日期、规格、名称、购买指南、发布会和新闻全面重写；价格与规格表采用共享数据；增加复核时间、修订说明与来源链接。
- 采用官方新闻稿、技术规格、US/UK/HK 商店，交叉检查发布后媒体报道。详细来源及排除事项见 `CONTENT-SOURCES.md`。
- 不填未经核实的国行价格、RAM/mAh；不把 Pencil 稍后推出写成首发功能；不把视频播放标称续航写成日常续航实测。
- 本轮仅更新本地项目，未进行 Vercel 部署。

### 第二轮验收

- `pnpm content`、TypeScript 检查、生产构建均通过。
- `pnpm lint`：0 错误，4 条 starter 旧代码警告；本轮修改文件独立检查通过。
- `pnpm e2e -- tests/e2e/specs/guide.spec.ts`：10 项通过（35.9 秒）。
- 实际浏览器检查：英文首页、官方视频播放、390px 中英文价格文章与表格。视频自动化测试仅验证按需加载与布局，实际外部播放另外通过浏览器验证。
- 英文预览入口为 `http://localhost:3001/`；`/zh` 是用户显式选择的中文版本。

## 正式部署配置（2026-09-10）

- 私有仓库：https://github.com/watreesir/iphoneduo-guide
- 正式站点：https://iphoneduo.io
- Vercel 项目：https://vercel.com/watreesirs-projects/iphoneduo-guide
- GitHub `main` 已连接 Vercel 自动部署。
- Spaceship 保留原名称服务器，添加 `@` 与 `www` 两条 A 记录到 Vercel 给出的 `76.76.21.21`，TTL 30 分钟。
- `www` 在 Vercel 中设为 308 跳转到主域名，保留路径。
- 初次公网验收发现静态页面没有拿到构建时域名变量，导致 noindex 与空 sitemap。已在 Vercel Production Environment Variables 显式配置 `NEXT_PUBLIC_BASE_URL=https://iphoneduo.io`，随后重新构建验证。
- 模板的每日积分 GitHub Actions 已归档，避免资讯站运行无关任务。
- 此节覆盖早期“尚未部署、尚未绑定域名”的历史状态。Search Console 与统计尚未配置，联系邮箱仍待定。

## 搜索引擎提交（2026-09-10）

- Google Search Console：`sc-domain:iphoneduo.io` 域名资源已通过 DNS TXT 所有权验证，验证记录保留在 Spaceship。
- Google 已成功处理 `https://iphoneduo.io/sitemap.xml`，识别到全部 24 个页面。首次显示“无法抓取”随后更新为成功，公网 XML 响应为 HTTP 200。
- 英文首页 `/` 和价格页 `/price` 均收到“已请求编入索引”确认，已进入优先抓取队列。
- Bing Webmaster Tools：`https://iphoneduo.io/` 已添加并完成 CNAME 验证。Spaceship 中验证子域名指向 `verify.bing.com`，公共 DNS 已确认生效。
- Bing 已接收同一 sitemap，目前状态为 `Processing`，尚未返回已发现 URL 数量；首页已显示 `Indexing requested.`。
- 公网验收：24 个页面、7 个素材通过，canonical、语言切换、robots、HTTPS 与 www 308 跳转正常。
- 上述为验证、发现和索引请求状态，不代表页面已经收录。后续在两个后台检查地图处理、网页索引和搜索表现。未配置定时监控或统计服务。

## Duo Studio 第二版生产部署（2026-09-11）

- 按用户明确授权，通过 `vercel deploy --prod --yes` 发布当前工作区；未执行 Git 提交或推送。
- Vercel 生产构建、TypeScript 与 34 个静态输出生成全部通过，正式域名别名已切换至新版本。
- 部署地址：https://iphoneduo-guide-8ifzqacp3-watreesirs-projects.vercel.app
- 部署详情：https://vercel.com/watreesirs-projects/iphoneduo-guide/81FAKDxa6JvRDPkxwQ2W9Rw2vP4R
- 默认英文配置保持 `defaultLocale: 'en'`、`localeDetection: false` 和 `localePrefix: 'as-needed'`。
  正式 `/` 与 `/experience` 为英文；中文仅在 `/zh` 路径。实际切换到中文后再次访问根路径仍为英文。
- 正式浏览器验收：首页 Hero 入口到英文体验、3D 加载、屏幕解锁及应用主屏正常；
  首页和体验页 canonical 均指向正式域名，robots meta 为 `index, follow`。
- Node/curl 的直接 HTTP 抓取遇到 Vercel Security Checkpoint / 403，无法据此完成本轮
  robots.txt 和 sitemap.xml 公网内容校验。正常浏览器可自动完成检查并访问页面；未修改安全策略，
  不将此结果宣称为搜索引擎抓取或收录已验证。

## 原版 3D 导览与创作工作台上线（2026-09-12）

- 按用户授权通过 `vercel deploy --prod --yes` 发布当前工作区，未提交或推送 Git。
- 部署状态为 Ready，正式域名已切换：<https://iphoneduo.io/experience>。
- 部署地址：<https://iphoneduo-guide-3sui1r4lx-watreesirs-projects.vercel.app>。
- 部署详情：<https://vercel.com/watreesirs-projects/iphoneduo-guide/Eo3wnp2nhZMLP68Tpftuzx7kSgYD>。
- Vercel 上的默认 `pnpm build`（Turbopack）编译、TypeScript 检查及 35 个静态
  输出全部通过；本地此前的端口限制没有影响云端构建。
- 正式浏览器验证：首页 Hero 进入新版导览，模型与材质正常加载，拖动滑块后的
  实际铰链位置收敛到 0.776，横屏状态成功切换，没有浏览器运行异常。
- 在中文浏览器语言、中文 Accept-Language 和已有 `NEXT_LOCALE=zh` cookie
  下，访问正式根路径仍得到英文页面。首页及体验页 canonical 指向正式域名，
  首页 robots meta 为 `index, follow`。
- 网址生成已通过真实生产请求：输入 `https://example.com` 返回可编辑的
  Example Domain 卡片，点击应用后工作台素材数量为 1，3D 状态保持 ready。
  这覆盖此前受本地网络地址过滤影响而未能验证的公网成功路径。
- 发布前沿用本轮已完成的 29 项单元测试、27 条本地交互测试、实际影片下载与
  解码验证。此次线上验收为定向检查，没有重新在生产执行全部本地测试。

## 首页内容卡片配图上线（2026-09-12）

- 四张指南卡片及发布报道区补充 Apple 产品照片；逐张裁切主体，输出五张
  WebP，共 205,524 字节。保留来源标注，中英文替代文字和懒加载齐备。
  原图地址与裁切记录见 `CONTENT-SOURCES.md`。
- 桌面保留三列主次结构，平板使用两列，手机使用横向图文卡片；移除旧折叠
  线框和 Duo 文字占位画面。新增报道图片也可点击进入对应文章。
- 本地 `pnpm lint`、`pnpm lint:check`：0 错误，仅 4 条已有积分模块警告。
  `NEXT_DIST_DIR=.next-production-e2e pnpm build --webpack` 与 TypeScript 通过；
  `E2E_USE_BUILD=true pnpm e2e --headed --output=test-results/home-images`：
  27 项全部通过，耗时 1.8 分钟。
- 按用户已有授权执行 `vercel deploy --prod --yes`。Vercel 默认 Turbopack
  构建、TypeScript 和 35 个静态输出均通过，正式域名别名完成切换。
- 正式站：<https://iphoneduo.io/#essentials>。
- 部署地址：<https://iphoneduo-guide-ep68ra1ml-watreesirs-projects.vercel.app>。
- 部署详情：<https://vercel.com/watreesirs-projects/iphoneduo-guide/DbCZ97kDUbhJiUZasLE1S3TBUWF8>。
- 正式浏览器实测 1322px 桌面、820px 平板及 390px 中英文手机版：五张图片
  全部加载成功，无横向溢出、文字越界或页面运行异常。应用内浏览器再次确认
  正式首页语言为英文、五张新图均加载成功；已打开配图区供用户查看。

## 同页网址生成、上传与导出上线（2026-09-12）

- `/experience` 的 From a website 改为当前页面弹窗，Add your media 直接打开
  文件选择器；复用当前 ReferenceCanvas，不切换 URL、不重建 iframe。
- 上传后在同一场景应用素材并打开调整面板。桌面右侧编辑，平板与手机上下
  排列，七种姿态分别分配与裁切，支持应用全部和恢复原始屏幕。
- 不常用的故事选项默认收起，预览与导出固定在面板底部。关闭弹窗恢复入口
  焦点，关闭面板保留姿态与折叠角度；当前素材视频静音循环预览。
- 本地 TypeScript、生产 webpack 构建、lint 均通过，lint 仅有 4 条既有积分
  模块警告。完整 29 项 E2E 通过；面板精简后 10 项创作与原始模型定向回归
  再次通过，包含真实影片下载。同页行为新增 2 项测试并更新测试目录。
- 按已有授权执行 `vercel deploy --prod --yes`，Vercel Turbopack 构建及
  35 个静态输出通过，正式域名已切换。
- 部署地址：<https://iphoneduo-guide-qbilriq76-watreesirs-projects.vercel.app>。
- 部署详情：<https://vercel.com/watreesirs-projects/iphoneduo-guide/84P74HFriGFy6CoWRmFGaEHTpwLW>。
- 正式环境 820px 中文平板与 320px 英文手机验证：弹窗打开与关闭、上传应用
  正常，没有横向溢出、浏览器异常或重复 iframe。
- 应用内浏览器真实读取 `https://example.com` 并应用成功，URL 始终为
  `https://iphoneduo.io/experience`，场景 ready，素材数量 1，iframe 数量 1，
  默认语言 en。随后清空测试素材、关闭设置并恢复默认展示供用户使用。

## GSC 驱动的第一批 SEO 优化（2026-09-13）

- 实际读取 `iphoneduo.io` GSC：17 点击、5,811 展示、CTR 0.3%、平均排名 8.6；仅 9 月 9–10 日有非零数据。读取全部 201 条可见查询、页面与设备表，以及国家样本；两条重点地区查询实际落地 `/price`。完整记录见 `GSC-BASELINE-2026-09-13.md`。
- 复核 Apple 大陆、香港、美国、英国商店。共享数据补齐四档人民币价格；双语价格页加入香港／大陆分节和地区导航、四地价格表、当地购买入口及激活条件。
- 首页与价格页 title/description 按真实内容更新，价格页首屏展示两地起售价。购买指南、上市时间和价格页互链；体验页加入工具用途、操作步骤和原创使用示例。
- 按实际内容改动维护 sitemap lastmod，未统一刷新未修改文章日期；保留所有现有内容 URL。没有为 HK/Hong Kong/Hongkong 建立重复页面。
- 本地最终 webpack 生产构建、TypeScript 通过，输出 35 路由项、26 个双语内容 URL。`pnpm lint` 通过，保留 4 条既有积分模块警告，无自动修复；`git diff --check` 通过。
- 生产构建下 headed Chromium 27 项现有功能测试全部通过（4.5 分钟），包括实际 3D 创作与导出。最终地区链接样式调整后，4 项导航、搜索、语言与目录回归再次通过。两项针对 preview noindex 的用例不适用于本次生产构建，改为核实 26 个生产页面 canonical、hreflang、indexability、价格、锚点、robots 和 sitemap。
- 初始沙箱 Turbopack 构建被停止，改用本地 webpack；早期 headless WebGL 测试超时，最终以上述 headed 测试结果为准。Vercel 云端默认 Turbopack 构建成功。
- 已执行 `vercel deploy --prod --yes`，正式域名 https://iphoneduo.io 切换成功。
- 部署地址：https://iphoneduo-guide-nq8ok8ryg-watreesirs-projects.vercel.app
- 部署详情：https://vercel.com/watreesirs-projects/iphoneduo-guide/7TUgVUEQwursmLd2m734KhuZnCJT
- 线上中文 390px、英文 320px 价格页人工验收通过：首屏价格与地区入口可读，无横向溢出；地区链接触控高度 44px。实际读取双语标题、description、self-canonical、hreflang、index/follow；正式 robots 允许公开页面，sitemap 仍含 26 URL，并采用本轮实际修改日期。
- 未作 Git 提交；保留原有工作区改动。后续观察应以本次部署后的抓取与完整数据周期为依据，不把部署成功或索引请求当作排名提升。
- 发布后 `/zh/price`、`/experience`、`/price` 各提交一次索引请求，GSC 均确认加入优先抓取队列。核心网页指标在移动与桌面均样本不足，未声称真实用户性能已达标。每周复盘自动化未创建，等待用户明确授权。
- PageSpeed 移动端单次补测：首页性能 87、LCP 3.7s，价格页性能 100、LCP 1.8s，两页 CLS 0；体验页 Lighthouse 服务发生 Target closed 驱动错误，未获得有效分数。详细条件与限制见基线文档；首页响应式图片和体验页可复现性能测量留作下一轮专项。

## 2026-09-13 四种语言扩展（发布验收中）

用户确认目标 iphoneduo.io，新增西班牙语 `/es`、俄语 `/ru`、韩语 `/ko`、日语 `/ja`。保留无前缀英文与 `/zh`；每种语言 13 个公开内容页面，共 78 个。

- 新增 40 篇完整 MDX 译文和四份各 450 条 UI 字典，覆盖资讯、法律说明、导航、搜索、FAQ、表格、404、3D 导览、模拟器、照片与相机状态、视频创作与导出提示。
- 当前语言字典随页面传递，不向每个客户端发送全部四份字典。品牌名、用户内容和第三方素材内嵌文字保持原样。
- 语言菜单使用语言自称，保持对应页面；英文默认 URL 不根据浏览器或 cookie 重定向。每页自 canonical，六语双向 hreflang，x-default 为对应英文页；sitemap 共 78 条。关闭 next-intl 重复的 HTTP alternate links，由 HTML 与 sitemap 统一输出。
- 英文 13 页标题、描述、canonical 与 10 篇正文 SHA-256 均通过原生产基线比对；不将新增语言当作地区报价，不改原有价格事实。
- `pnpm content`、生产 build、TypeScript 与 lint 通过。lint 仍有 4 条既有 credits 模块警告，无本次新增警告。
- 翻译与体验相关单元测试 33 项通过。首轮 31 项 E2E 中视频时长一次异常，单独复测通过；下一轮完整 34 项中视频再次通过，33 项通过，1 项仍使用已替换的旧语言控件选择器，已修正，待补跑。四语导览、搜索、跨页链接及手机窄屏检查通过。
- 校验命令：`python3 scripts/verify-multilingual-build.py`。生产 E2E：先以 `NEXT_DIST_DIR=.next-production-e2e VERCEL_ENV=production NEXT_PUBLIC_BASE_URL=https://iphoneduo.io pnpm build --webpack` 构建，再用 `E2E_USE_BUILD=true E2E_EXPECT_INDEX=true pnpm exec playwright test --headed`。

术语依据：[MULTILINGUAL-KEYWORD-RESEARCH.md](MULTILINGUAL-KEYWORD-RESEARCH.md)。翻译经过模型译写、语义复核和技术验收，未声称经过母语人工审校。线上发布结果另行记录。

最终补跑结果：语言相关 7 项 E2E 全部通过（56.4 秒），包含已修正的中英导览入口、78 URL 响应、四语搜索与链接、四语 3D 导览及移动布局。最终规格／数字格式调整后的生产构建、33 项单元测试和英文保护脚本再次通过。之前完整回归的其余 33 项已通过，视频导出连续两次复测通过。当前没有未解决的测试失败。

### 多语言正式发布结果

2026-09-13 已部署并绑定 `https://iphoneduo.io`。部署地址：https://iphoneduo-guide-arhkjtmfm-watreesirs-projects.vercel.app；Vercel 记录：https://vercel.com/watreesirs-projects/iphoneduo-guide/2epqR9u68WNVX362XWU14hZWpRtP。线上 Turbopack build 与 TypeScript 通过，87 项静态输出含 78 个公开内容页面。

线上逐页请求核查全部 78 URL：六种语言、self canonical、7 项互相对应的 hreflang、index/follow、78 条 sitemap 均通过；英文 13 页标题和描述保持原生产基线。日语偏好的 Accept-Language 和 NEXT_LOCALE cookie 不改变英文根页面。西语未知地址返回 404/noindex，浏览器显示西语错误提示。已人工查看线上日语规格页，内外屏说明已翻译。

注意：线上 404 的 Next.js 初始响应是流式错误 shell，译文通过框架恢复后呈现；其 HTTP 状态为 404 且包含 noindex，不是可索引正文页。原有英文内容、日期与路径未迁移。英文排名是否波动仍需按 GSC 真实数据观察，不能用构建和标签检查代替排名结果。
