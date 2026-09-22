# 七姿态开源导览：实施与上线验收

日期：2026-09-22，Asia/Shanghai。本文记录实际实现；历史研究与证据边界见 [增长方案](./GITHUB-OPEN-SOURCE-GROWTH-PLAN-2026-09-22.zh.md)。

## 交付范围

- 用户确认：默认七姿态导览；MIT，允许修改、商用及搭建类似工具；自动 review、测试、创建公开仓库、推送与部署。不包含向外部社区发帖。
- 公开项目：[watreesir/duo-web-simulator](https://github.com/watreesir/duo-web-simulator)。首版独立源码提交 `101e42d`。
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

发布前可回滚生产版本：`dpl_8DRDQdbLHijgEpywLC4vo6Hyjqav`，`https://iphoneduo-guide-i9bpyapbj-watreesirs-projects.vercel.app`。后续上线结果在完成后填写，不能用本地通过替代线上结果。

## 后续维护

1. 以复现 bug、浏览器/依赖变化、无障碍问题或真实用户需求触发更新，不为保活造 commit。
2. 维护源码只改 `open-source/duo-web-simulator/`；`npm run build` 与行为测试通过后，用 `node scripts/sync-open-source-viewer.mjs` 同步主站产物。公开仓库保留独立历史，逐文件同步，不推送主站根目录。
3. 新素材必须写明作者、来源、许可和是否允许再分发；引入远程内容/权限/存储时重新审查隐私与依赖。
4. 每周人工保留 GitHub 最近 14 天 views、unique visitors、clones、referrers、popular content 的 UTC 窗口；滚动窗口不要相加。没有承诺后台自动周期任务。
5. Plausible 按 source/campaign/landing page 与动作分组；GSC 按相同完整日期、页面、查询、国家、设备比较。第三方自然引用保存 URL、首次发现时间与上下文。
6. stars/forks 是互动线索，DR/DA 是第三方指标；不把同步变化直接归因于 GitHub。后续是否扩展示例，以实际使用和维护负担决定。
7. 社区推广草稿保留在原方案中，发布前需按最终独立版能力重写并重核渠道规则。本轮未发帖、未自动提交目录站。
