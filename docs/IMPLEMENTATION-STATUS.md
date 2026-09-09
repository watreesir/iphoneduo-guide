# 首版实现与验收记录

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
