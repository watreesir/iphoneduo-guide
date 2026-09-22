# 七姿态开源导览：实施与上线验收

日期：2026-09-22，Asia/Shanghai。本文记录实际实现；历史研究与证据边界见 [增长方案](./GITHUB-OPEN-SOURCE-GROWTH-PLAN-2026-09-22.zh.md)。

## 交付范围

- 用户确认：默认七姿态导览；MIT，允许修改、商用及搭建类似工具；自动 review、测试、创建公开仓库、推送与部署。不包含向外部社区发帖。
- 公开项目：[watreesir/duo-web-simulator](https://github.com/watreesir/duo-web-simulator)。首版独立源码提交 `101e42d`，测试稳定性维护提交 `2ddaa05`。
- 同源演示地址：`https://iphoneduo.io/open-source/duo-viewer/index.html`。
- 本地源码：[open-source/duo-web-simulator](../open-source/duo-web-simulator/README.md)。Three.js + TypeScript + Vite；不依赖主站的 Next.js、商业模板、API 或环境变量。
- 七种姿态：展开、横屏、竖屏、闭合、坐姿、站立、细节；支持 0–180° 开合、自由旋转、缩放、三种机框配色与透明 PNG 导出。
- 模型是新写的程序化示意几何，屏幕内容是原创 Canvas 图案；不宣称官方模型、真机尺寸/CAD、iOS、硬件/耐久测试、视频导出或公开 SDK。
- 现有主站导览和创作功能保留原实现；源码入口明确区分两者。七姿态的“耐用性”改为“细节”，避免把示意模型包装成测试结论。

## 公开包与许可审查

只复制明确列出的 20 个项目文件到独立发布目录，建立全新 Git 历史。发布前总大小 354,264 字节；未包含 node_modules、构建缓存、测试输出和主站 Git 历史。

- 原创代码、几何、屏幕图案、截图及文档采用 MIT。允许商用和竞争性复用，不把强制可见外链作为许可证条件。
- Three.js 及 addons 为 MIT，完整许可文本随 `THIRD_PARTY_NOTICES.md` 分发。系统字体不打包；环境光由 RoomEnvironment 程序生成。
- 没有复制 Apple 运行时、模型、壁纸、纹理、标志或原创作导出示例；没有复制 MkSaaS 模板组件。
- 没有复制内部环境配置、密钥、客户资料或浏览器个人数据。文本扫描未发现本机绝对路径、私钥块、GitHub token 或生产支付 key 模式；锁文件 resolved URL 均为公开 npm registry。
- 在独立临时目录执行 `npm ci` 和 `npm run build` 通过，证明不是依靠上层主站 node_modules 才能运行。
- `npm audit --omit=dev --audit-level=high` 返回 0 vulnerabilities；这只代表查询时的已知运行时依赖公告检查，不构成绝对安全保证或完整法律审计。

公开原文件与用途详见 [provenance](../open-source/duo-web-simulator/docs/provenance.md)、[架构说明](../open-source/duo-web-simulator/docs/architecture.md)。未读取或修改 Kling 参考项目的秘密和业务配置。

## 链接与 SEO 实施

| 起点 | 目标 | 上下文和目的 |
| --- | --- | --- |
| GitHub README 首屏、About homepage | `/open-source/duo-viewer/index.html` | 与源码一致的即时演示，UTM 区分 README 与 About |
| README 架构/相关资源 | `/size-comparison` | 屏幕比例、留黑、面积与计算方法；帮助理解构图 |
| README 相关体验 | `/experience` | 明确告知主站还有另一套体验，能力与素材授权不同 |
| README 创作说明 | `/make-iphone-duo-animation` | 主站现有创作工作流，不冒充仓库支持视频导出 |
| 开源演示头部与底部 | GitHub、主站体验与尺寸说明 | 读源码或继续完成相关任务；不插入广告、隐藏链接或关键词列表 |
| 六语 `/experience` 新源码区块 | 开源演示、GitHub | 服务端 HTML 有真实 `<a href>`，可读上下文，外链不是仅 JS 点击 |

- 不创建 Pages、不批量建仓库。独立演示托管于主站，不维护另一份镜像站。
- `/experience` 原有 URL、Title、description、canonical、hreflang 与主词保留。六语增加独立版入口，明确演示界面是英文，未冒充全站新语言版本。
- 主站独立演示是工具运行入口，设 `noindex,follow`，不加入 sitemap；让既有 `/experience` 承接产品体验搜索意图，GitHub 承接源码/开发者意图。不是屏蔽 GitHub 索引；公开仓库自身未加 noindex。
- 没有为独立演示指定不等价的 canonical，也没有把它重定向回主站以索要点击。
- `/experience` 与 `/privacy` 六语 sitemap lastModified 更新到实际修改日；总 sitemap URL 集合仍应为 102。
- 用 `scripts/verify-open-source-release.py` 在发布前后比较 102 页的 HTTP、标题、摘要、canonical、robots、语言 alternate。基线见 [seo-before.json](./evidence/open-source-2026-09-22/seo-before.json)。
- GitHub 的 nofollow 与抓取、排名由相应平台决定；不以“GitHub DR 高”“commit/star/fork 多”保证主站排名或 DR 增长。

## 统计设计与数据边界

- README/仓库 About 到主站：`utm_source=github`、`utm_medium=referral`、`utm_campaign=duo_web_simulator`，`utm_content` 区分具体链接。源码中的自有站点链接如实披露关联身份，可以被 fork 作者移除。
- 公开下载版无统计 SDK、后台请求、Cookie、持久存储、相机或麦克风权限。PNG 在浏览器本地生成。
- 主站同步脚本在 HTML 中添加站点专用 Plausible 适配器，只有 `location.hostname === 'iphoneduo.io'` 才加载。独立仓库不包含此适配器；README、演示页与六语隐私页均披露差别。
- `Open Source Click`：`destination=demo/github/guide`，衡量入口点击。
- `Open Source Interaction`：`action=pose/png_generated` 与固定姿态 id；PNG 指生成成功并触发下载，不能证明文件已保存到用户磁盘。
- 不收集图像、上传内容、搜索词、自由文本或身份信息。不把自己验收时的点击当作自然增长；线上自动化验收阻断统计域名，避免污染数据。
- 统计后台目标配置和事件接收的最终状态见下方发布验收补记。埋点代码存在不等于后台已经取得有效业务数据。

上线前可用业务背景：2026-09-22 的 SEO 诊断记录了 GSC 滚动 24 小时点击 730 → 174、展示 3,554 → 1,750；Plausible 9 月 20/21 日访客 730 → 191。口径、日期和初步数据限制详见 [原诊断](./SEO-REVIEW-2026-09-22.md)。不能把这组已有波动作为 GitHub 发布后的效果，也不能混算 GSC 点击与站内访客。

新仓库发布前不存在，GitHub 历史访问数据不适用；刚上线时尚无可证明的自然引荐、第三方引用、收录/排名变化或 DR/DA 变化。发布后的测试 clone、CI 和人工验收访问需标记为内部活动。

## 本地 review 与测试记录

已完成作者自查，不宣称有独立第三方安全审计或第二位审阅者。

| 检查 | 实际结果 |
| --- | --- |
| 源码/依赖/素材来源与能力文案审查 | 通过；MIT 与 Apple 素材范围分开 |
| `pnpm lint` | 通过；保留已有 credits 文件的 4 个可选链警告 |
| `pnpm test` | 12 个文件、84 项通过 |
| 主站 production build / TypeScript | `NEXT_DIST_DIR=.next-production-e2e ... pnpm build --webpack` 通过 |
| 主站完整 Playwright | 38 项通过（2.6 分钟），包含真实影片导出、媒体导入、本地数据、七姿态、六语页面和新开源入口 |
| 独立版 Playwright | 3 项综合测试通过（最终 12.5 秒）；覆盖全部 7 姿态、折叠/重置、配色、PNG、键盘/旋转、390px 布局、离线数据边界、WebGL 回退 |
| 独立目录 `npm ci` + build | 通过；没有主站依赖 |
| 独立运行时依赖公告 | 0 vulnerabilities |
| 桌面与手机视觉审查 | 已查看实际模型、七姿态截图与长页；修正坐姿朝向和手机提示间距 |
| 发布前 102 URL SEO 基线 | 通过，issues=[] |

本机 WebGL 验收沿用 Chromium Metal 模式，临时 Playwright 配置位于 `/private/tmp/duo-open-source-playwright.config.ts`。第一次主站测试启动失败是临时配置默认工作目录落在 `/tmp`，修正 cwd 后 38 项全部通过；没有为测试通过而跳过或删除原测试。Python 原生证书存储不完整，SEO 采集脚本改用系统 curl 并保留 TLS 校验和有限重试。

## 发布与线上验收补记

已发布并完成最终功能验收：

- GitHub 公开仓库 `watreesir/duo-web-simulator`，默认分支 `main`、MIT、7 个相关 topics，homepage 指向同源演示。发布的文件树与本地白名单一致；未启用 Pages。
- [v1.0.0](https://github.com/watreesir/duo-web-simulator/releases/tag/v1.0.0) 于 2026-09-22 05:56:03 UTC 发布，非草稿、非预发行，指向 `101e42d3c392e04e24f7829d5c31ffb0b687ca25`。
- [GitHub Actions](https://github.com/watreesir/duo-web-simulator/actions/runs/35691864596) 对该提交的独立安装、构建及浏览器测试全部通过。
- 随后的 v1.0.0 标签复跑在软件 WebGL 环境中耗尽首个综合测试默认 30 秒：七姿态截图阶段已完成，尚未完成导出点击。给该综合用例设定 90 秒总预算，保留全部断言；没有改运行代码。维护提交 `2ddaa05` 的 [CI](https://github.com/watreesir/duo-web-simulator/actions/runs/35693000076) 已通过，本地 3 项复测也通过（26.7 秒）。最新维护版为 [v1.0.1](https://github.com/watreesir/duo-web-simulator/releases/tag/v1.0.1)。
- v1.0.1 重新构建的 JS/CSS 与已验收的线上产物逐字节一致；区别仅为 package/lockfile 版本和测试总时限。保留 v1.0.0 历史标签，未移动或重写已发布的版本。
- 主站实现提交 `b09d3ad`，部署修正提交 `9b951cd`，均已推送私有主站仓库 `main`。已验收的生产部署为 `dpl_6vycpviFgmNN1dGB2jTfmd4m4gd1`，`https://iphoneduo-guide-3iu92hu7o-watreesirs-projects.vercel.app`，生产域名 `iphoneduo.io` 与 `www.iphoneduo.io` 已绑定。此后文档归档提交不改运行代码或产物。
- 真实 HTTPS 演示上 3 项综合浏览器验收全部通过（20.7 秒）；包括七姿态、开合与配色、PNG、键盘/拖动、移动端及 WebGL 回退。
- 原主站导览实际渲染、铰链位置改变成功；中文主站入口 → 开源演示 → 屏幕尺寸说明完整走通，页面 JS 错误为 0。源码链接和 noindex 均正确。见 [线上流程结果](./evidence/open-source-2026-09-22/live-smoke.json)、[演示截图](./evidence/open-source-2026-09-22/live-demo.png)、[主站入口截图](./evidence/open-source-2026-09-22/live-main-entry.png)。
- 最终生产版 102 页 SEO 对照 `issues=[]`，URL 集合、状态、Title、description、canonical、robots、hreflang 与发布前一致。见 [seo-after.json](./evidence/open-source-2026-09-22/seo-after.json)。
- 主站 JS/CSS 与独立项目构建产物逐字节一致。入口 HTML 的差别仅为已披露的站点统计适配器、隐私说明与 noindex 标记。关键源文件 SHA-256 见 [source-sha256.json](./evidence/open-source-2026-09-22/source-sha256.json)。
- GitHub 实际渲染的 6 个主站 README 链接均带 `rel=nofollow`。已确认链接地址和上下文，不宣称其必然传递排名信号。
- GitHub API 首次返回 views/unique visitors/clones/unique cloners 均为 0，窗口为 2026-09-09 至 09-22 UTC；star=0、fork=0。刚创建的数据可能尚未刷新，不解释为没有访问，也不将 CI/内部验收活动算作获客。

**部署问题及修复记录：** 第一版线上测试发现独立演示 404。原因是 `.vercelignore` 中不带根锚点的 `open-source` 也排除了 `public/open-source/`。改为 `/open-source/`，验证只排除根源码目录，重新部署后全部线上测试通过。GitHub 仓库本身和原主站页面不受影响。规则依据：[Vercel .vercelignore 文档](https://vercel.com/docs/deployments/vercel-ignore)，核对日期 2026-09-22；不把本地构建通过冒充部署正确。

**统计联调：** 已成功读取正式站点公开的 Plausible 脚本，使用该真实脚本的保存响应消除网络延迟，并在浏览器中拦截全部统计 POST。验证收到了 `Open Source Click {destination: demo}`、`Open Source Interaction {action: pose, pose: standing}`、`Open Source Interaction {action: png_generated, pose: standing}`，未向实际统计后台写入测试数据。见 [analytics-contract.json](./evidence/open-source-2026-09-22/analytics-contract.json)。第一次联调因外部脚本加载拖延导致导航等待超时，换成同一公开脚本的保存响应后通过；未改变站点产品代码。

**尚未完成的后台项：** Plausible 后台当前要求重新登录；内置浏览器连接连续超时，换到 Chrome 后确认是空白登录表单。已向用户请求登录，未读取密码或新建凭据。需要登录后建立 `Open Source Click` 与 `Open Source Interaction` 两个 Custom event goals，并核验仪表盘显示。当前只证明前端事件内容/触发正确，尚未证明后台目标配置、数据入库或真实业务转化。网站发布和功能验收已经完成，此项保留待登录状态。

发布前可回滚生产版本：`dpl_8DRDQdbLHijgEpywLC4vo6Hyjqav`，`https://iphoneduo-guide-i9bpyapbj-watreesirs-projects.vercel.app`。

## 后续维护

1. 以复现 bug、浏览器/依赖变化、无障碍问题或真实用户需求触发更新，不为保活造 commit。
2. 维护源码只改 `open-source/duo-web-simulator/`；`npm run build` 与行为测试通过后，用 `node scripts/sync-open-source-viewer.mjs` 同步主站产物。公开仓库保留独立历史，逐文件同步，不推送主站根目录。
3. 新素材必须写明作者、来源、许可和是否允许再分发；引入远程内容/权限/存储时重新审查隐私与依赖。
4. 每周人工保留 GitHub 最近 14 天 views、unique visitors、clones、referrers、popular content 的 UTC 窗口；滚动窗口不要相加。没有承诺后台自动周期任务。
5. Plausible 按 source/campaign/landing page 与动作分组；GSC 按相同完整日期、页面、查询、国家、设备比较。第三方自然引用保存 URL、首次发现时间与上下文。
6. stars/forks 是互动线索，DR/DA 是第三方指标；不把同步变化直接归因于 GitHub。后续是否扩展示例，以实际使用和维护负担决定。
7. 社区推广草稿保留在原方案中，发布前需按最终独立版能力重写并重核渠道规则。本轮未发帖、未自动提交目录站。
