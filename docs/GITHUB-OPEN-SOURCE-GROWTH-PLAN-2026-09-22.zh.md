# iPhone Duo：3D 模拟器开源与 GitHub 增长方案

调研日期：2026-09-22（Asia/Shanghai）。本文保留第一阶段调研、备选方案与草稿，下面部分实施设想已被后续决策替代。实际交付与上线验收见 [实施记录](./OPEN-SOURCE-RELEASE-2026-09-22.zh.md)。

## 后续已确认的决策

- 用户选择默认七姿态导览，接受 MIT，包括修改、商用及搭建类似工具，并授权实现、自动 review、测试、发布 GitHub 与部署主站。
- 因原七姿态依赖 Apple 展示素材，最终采用全新独立实现：原创程序化模型、屏幕图案和控制代码。不是抽取原 Apple runtime，也不是本稿最初建议的可操作手机 App 方案。
- 仓库为 `watreesir/duo-web-simulator`，首版提供七姿态、开合、旋转、配色与 PNG 导出；不承诺真实 iOS、视频导出或公开 API。
- 下文第 1、5–8 节的旧架构、目录、README 仅作为调研阶段备选，实际源码、README、许可清单以 `open-source/duo-web-simulator/` 和实施记录为准。第 13 节所列范围、许可证问题已解决。
- 首版不使用 GitHub Pages；主站提供与仓库同源的独立演示和六语源码入口，既有体验继续作为可索引落地页。未向外部社区发帖。

## 1. 建议与需要补齐的需求

**优先做一个可独立运行的 3D 折叠手机模拟器仓库。** 核心是本站的参数化机身、开合与旋转、可交互屏幕和示例应用。把它做成开发者能下载、修改和学习的完整小项目，再自然引向 iphoneduo.io 的对应体验与说明页。

用户在本轮补充：希望开源网站有特色的 3D 模拟器，只要整体安全，可以考虑独立打包。这个方向比只整理资源链接更符合用户意图。屏幕面积计算可作为同仓库的后续示例，不另建 SEO 仓库。

但“3D 模拟器”目前包含两套不同实现：

| 部分 | 现在是什么 | 本方案处理 |
| --- | --- | --- |
| 默认七姿态导览及影片创作 | 使用 Apple 产品展示的 Lotus 运行时、模型、材质、壁纸与动画；本站编写控制与创作集成 | 首版不打包，不提供自动下载这些资产的脚本；没有找到可开源再分发的授权 |
| “打开手机”后的可操作模拟器 | 本站参数化机身、Three.js 场景和 React 示例应用，但仍混有 Apple 壁纸与程序绘制的 Apple 标志 | 作为首版基础；替换壁纸、移除标志、独立拆分后再验收 |
| 整个业务仓库 | 内容站加商业 starter 残留，根 LICENSE 为 MkSaaS 商业许可 | 保持私有；不整体改许可证、不复制整个仓库或历史 |

**最需要补充的不是外链数量，而是开源交付的边界：** 哪些代码有权许可、下载后能否独立运行、演示与源码是否一致、开发者为什么会复用、谁负责维护、什么行为算增长成果。

“安全”拆为四个可验收目标：资产和许可证来源清楚；没有私有代码/凭据/个人数据外泄；浏览器权限及本地存储行为可解释；公开能力经过独立验收。不能承诺绝对无风险。

## 2. 阅读范围与证据分级

### 2.1 历史资料

以下四个指定本地文件均可访问。短文与冷启动草稿已全文读取；交接文档已全文读取；长篇 progress 先检索全部 GitHub、站外、awesome、保活等匹配，再完整读取相关 2026-07-09、07-16 章节与 SOP，不把无关支付/客户内容纳入研究。

| 编号 | 材料 | 采用范围 |
| --- | --- | --- |
| H1 | `/Users/zhangdeyuan/Documents/笔记日更/笔记/产品/产品 idea/HappyHorse 竞品分析.md` | 趋势窗口、GitHub/Pages 和站外评测建议；没有附流量归因原始数据 |
| H2 | `/Users/zhangdeyuan/Documents/Kling 4.0/docs/kling-4-ai-frontend-handoff.md` | 2.4 站外矩阵、上线顺序；是规划而非矩阵全部上线证明 |
| H3 | `/Users/zhangdeyuan/Documents/Kling 4.0/docs/kling-4-ai-progress.md` | 07-09 仓库上线与互链、持续运营 SOP；07-16 三次提交、冷启动草稿和后续待办 |
| H4 | `/Users/zhangdeyuan/Documents/Kling 4.0/docs/offsite/cold-start-posts.md` | Reddit 两帖、X 线程和未勾选的发布清单；不是已发布记录 |
| H5 | [awesome-kling-4](https://github.com/watreesir/awesome-kling-4) | 当前公开 README、目录、About、topics、许可证标识和可见计数；另读下述指南及脚本 |

顺着引用补读了 Kling 开发计划中的 Phase I 站外范围，以及公开仓库的 [prompt 调试指南](https://github.com/watreesir/awesome-kling-4/blob/main/guides/fix-your-prompt.md) 和 [shell 示例](https://github.com/watreesir/awesome-kling-4/blob/main/examples/generate-video.sh)。阅读了代码，但未调用生成 API 或独立复现实测视频。

进度文件另提到 `~/Documents/AI工具外链3月31号.xlsx` 目录站手册。本轮不做目录站批量提交，未读取该表，不将其 100+ 站点写成本站已核验渠道。没有读取参考项目的环境文件、密钥、客户数据或内部配置，没有修改参考项目。

### 2.2 当前项目资料与代码

已读 `AGENTS.md`、`PROJECT_KNOWLEDGE.md`、`README.md`；查看产品规格、实施记录、模拟器与创作说明、素材来源、最新 SEO 诊断和社媒研究。对实际 App Router、模拟器组件、几何计算、统计组件、语言发布清单及根许可证进行了交叉核对。主要依据：

- [项目知识](../PROJECT_KNOWLEDGE.md)、[产品规格](./IPHONE-DUO-DEVELOPMENT.md)、[实施记录](./IMPLEMENTATION-STATUS.md)。
- [模拟器](./IPHONE-DUO-SIMULATOR.md)、[创作工作台](./DUO-STUDIO-CREATIVE.md)、[官方展示资源](./OFFICIAL-EXPERIENCE-REFERENCE.md)、[viewer 来源声明](../public/experience/viewer/SOURCES.md)。
- [内容来源](./CONTENT-SOURCES.md)、[最新 SEO 诊断](./SEO-REVIEW-2026-09-22.md)、[社媒需求记录](./SEO-SOCIAL-RESEARCH-2026-09-16.md)。
- 完整读取[多语言关键词手册](./MULTILINGUAL-KEYWORD-PLAYBOOK.md)，本轮不改既有多语言文案。后续入口译文要遵守术语保护与完整发布规则。

旧 README 仍写双语和没有统计；AGENTS 架构介绍还保留 SaaS 模板功能。当前代码及最新记录已是六语内容站，不把支付、积分、认证、AI SDK 依赖当作网站真实公开能力。

访问限制：命令行访问 GitHub 遇到 DNS 失败，网页工具读取部分 raw 文件、账号仓库列表失败；通过浏览器补读了上述公开指南、脚本及账号筛选页。没有缺失的指定本地路径。Reddit 子版规则页仅返回框架，未取得规则正文，不能宣称已获该社区许可。

### 2.3 历史经验：什么成立、什么没有证明

| 历史内容 | 证据等级 | 可复用结论／边界 |
| --- | --- | --- |
| tracker + SDK + awesome + Pages 仓库矩阵 | 设想 | H2 列入站外计划；H3 仍把 SDK、Pages 列为第二阶段，不能算全部实施 |
| awesome 仓库、六条 prompt、Node/Python/shell 示例、调试指南、站内互链 | 有实施记录，部分当前公开可核验 | “完整资源 + 操作示例 + 对应主站解释页”是值得复用的结构 |
| `fb78407`、`cfbf140`、`c900db6` 三次更新 | H3 记录的已推送动作 | 当前页面显示 4 commits，不能由提交数量推断 Google 排名贡献 |
| prompt 均为真实生成案例 | 项目记录和仓库自述 | 本轮未独立生成复测，不升级为本站的实测成果 |
| 仓库带来搜索点击、引荐转化、外部自然引用或 DR 增长 | 未验证 | 材料中没有带基线、周期、来源的效果数据；上线与文件存在不等于增长成功 |
| 当前公开计数 | 本轮观察 | 浏览器显示 1 star、0 forks；只是一刻的互动量，不证明有或没有业务效果 |
| Reddit、X 发布 | 草稿 | 未见发布 URL 和复盘数据，不能当作已完成推广 |
| GitHub 链接比商业域名更易存活、前两小时回复有算法收益 | 未验证 | 不拿它们当规避社区规则的方法；真实回复是服务读者，不是排名技巧 |
| AI 引荐转化 16%、9 倍、81% 组织增长等旧数字 | 当前材料缺少可复核研究口径 | 不引用为本站预期收益，也不凭这些数字推算预算 |

公开案例还暴露维护问题：README 的日期口径停在 July 2026，含未发布能力目标；shell 注释仍指向自助 API key 页，而历史记录曾改为联系开通。这里只确认文本存在与历史口径冲突，不断言当前 API 已坏或产品承诺必然失效。本站应建立“来源变化→代码/README/主站一起复核”的流程。

## 3. 官方规则核验与旧说法修正

本节官方资料查询日期均为 **2026-09-22**。政策可变化，实际发布当天再核对。完整来源见第 14 节。

| 旧说法／容易产生的误解 | 修正后的执行原则 | 依据 |
| --- | --- | --- |
| GitHub DR 高，新仓库能快速给主站注入高权重 | DR 是 Ahrefs 的域级第三方指标；Google 按页面等多种信号排名，不能将 github.com 的分数直接赋给每个仓库与出链 | G1、M1 |
| README/homepage 都是能传权的普通外链 | 本轮浏览器检查 H5：4 个匹配站名的 README 链接为 `rel="nofollow"`，About homepage 为 `noopener noreferrer nofollow`。这是该页面该时点的样本，不能推广到 GitHub 所有区域 | H5、G2、G3 |
| nofollow 就完全没有任何价值／一定没有任何影响 | Google 将相关属性作为提示处理，不能据此保证排名贡献，也不能否认读者点击、传播与后续自然引用 | G2、G3 |
| 每个 star/fork、频繁 commit 都是 Google 排名信号 | 本轮官方材料不支持这种确定性结论。真实贡献利于产品与社区；不设刷提交、互 star 或 fork KPI | G1、GH1 |
| 多建同义词仓库和 Pages 就能扩大排名 | 不复制薄内容或做只把访客送到主站的入口矩阵；Google 明确限制以操纵排名为目的的链接及低价值规模化内容 | G4 |
| 仓库和主站双向互链就是“互喂权重” | 只在读者确实需要源码、演示或解释处互链；不以交换链接数量作为目的 | G4、G5 |
| 免费资源必须带可传权回链 | MIT 不要求营销回链；引用规范服务复现与署名，不额外强制 dofollow | L1、G4 |
| 改日期、修 typo 保活是必需 | 定期检查可以无变更；事实不变不伪造更新，不为 commit 指标制造修改 | 本方案维护规则 |

GitHub 允许与项目相关的 README/描述宣传，但内容主旨不能成为广告，禁止垃圾推广、虚假互动和自动 starring 等滥用。本方案只做一个能独立使用的项目，不到他人 issue/PR 批量贴链接。[GH1]

这里的引用采用资料代号，均对应第 14 节可点击的原始官方页面；本节不构成对具体排名结果的预测。

## 4. 五种效果分开衡量

| 效果 | 成立需要什么 | 能收集什么证据 | 不能据此声称什么 |
| --- | --- | --- | --- |
| 仓库自身搜索曝光 | 内容可抓取、能回答明确任务、有独立价值；是否排名由搜索系统决定 | 定点人工检索记录查询/地区/设备/日期；第三方结果只作补充 | 主站 GSC 看不到 github.com 仓库的所有曝光，不能将 star 换算为展示 |
| GitHub→主站点击 | 用户需要在线试用或进一步解释、链接位置自然、落地体验可用 | Plausible 来源及统一 UTM 的落地访问 | 访问不是成交；仓库 Traffic 不是出站点击统计 |
| 第三方自然引用 | 代码/教程能被复用，结果可复现，有清楚许可证 | 真实引用页面、链接目的地、首次发现时间、引用上下文 | 我们自己的 README、镜像和批量转载不是多个独立编辑推荐 |
| 主站抓取/索引/搜索变化 | 页面本身可索引、质量合适、来源相关；还受需求与竞争影响 | 精确 URL 检查、完整日 GSC 页面/查询/地区/设备数据 | 上线后增长不能直接归因于 GitHub，更不能承诺收录日期 |
| DR/DA 变化 | 第三方工具重新抓取并更新其模型 | 同工具、同域、同口径的前后快照；没有账号则“未采集” | 不等同于 Google 权重、排名或收入；DR 与 DA 不混算 |

首版主要目标：开发者成功运行/复用，以及可识别的相关引荐使用。自然引用和搜索变化是后续观察，DR/DA 只作可选记录。

## 5. 当前产品适配与首个仓库定位

### 5.1 产品事实

- 主域名：[iphoneduo.io](https://iphoneduo.io)。内容站、购买信息、比较工具与浏览器体验；最新发布记录为 en/zh/es/ru/ko/ja 六语，每语 17 个内容 URL，共 102 个。
- 现有主仓库：`watreesir/iphoneduo-guide`，README/实施记录标为私有。本轮浏览器筛选 `watreesir` 的 public 仓库、关键词 `duo`，结果为 0；这不排除其他账号或不同名称的公开项目，发布前应确认最终 owner 与名称是否可用。
- 公开路由包括 `/experience`、`/size-comparison`、`/make-iphone-duo-animation`、`/specs`、`/buying-guide`、`/price`、`/release-date`、`/storage`、`/hong-kong-vs-china` 等，不能照搬规划中尚未实现的 `/compare/*`。
- App Router 存在 website/asset 体验辅助端点；可请求的网页内部端点不等于有版本、鉴权、配额、文档和支持承诺的公开开发者 API。因此不建 SDK，不把它宣传为截图 API。
- 本轮打开主站体验与尺寸页确认内容；没有重新执行线上导出和手机完整 E2E。旧导出失败与后续代码变化并存，状态是“当前版本需复测”，不能直接断言今天仍失败，也不能宣称已修复。
- 当前有自托管 Plausible 页面统计；源码关闭自动出站、下载、表单追踪，未发现模拟器/尺寸交互的自定义统计调用。不可把计划事件当成现有转化数据。

### 5.2 谁会用，以及不点主站也有什么价值

| 用户 | 具体任务 | 仓库内直接得到的价值 |
| --- | --- | --- |
| Three.js / React Three Fiber 开发者 | 做折叠设备展示、理解 DOM 屏幕与 3D 几何联动 | 可运行场景、参数化机身、屏幕投影实现及说明 |
| 前端学习者、创意开发者 | 学习动画、状态管理、输入和本地持久化 | 小型完整项目、Notes/Calculator/Photos 示例、可复现交互测试 |
| 产品设计原型作者 | 修改机身、画面和交互，展示一个概念 | 自有素材示例、尺寸与相机参数、离线可运行演示 |
| 技术作者、课程作者 | 讲解浏览器 3D UI 的实现与限制 | 可引用源码、原创截图和架构解释，明确版本与许可证 |

不针对“运行真实 iOS/App Store 应用”“验证 iOS App 兼容性”“获得官方 CAD”用户。消费端搜索量不等于 GitHub 开发者需求：已有 GSC 证明 simulator 查询带来过访问，但尚无开发者访谈、下载量或复用数据。本方案是有产品基础的验证实验。

### 5.3 名称与范围选择

| 名称候选 | 优点 | 取舍 |
| --- | --- | --- |
| `duo-web-simulator`（建议） | 与本站关联且强调浏览器模拟 | README 首屏必须解释独立身份与非 iOS 运行时 |
| `foldable-phone-playground` | 更偏通用复用，弱化官方产品误解 | 产品关联需在描述与起源说明中表达 |
| `iphone-duo-web-demo` | 主题明确 | 产品商标更突出，不代表官方项目；名称和呈现需更谨慎 |

名称尚未占用核验，不承诺可用。建议先用 `duo-web-simulator` 作本地工作名。

候选表达 `foldable phone simulator`、`React Three Fiber phone demo`、`interactive 3D phone` 仅是功能匹配候选，搜索量未验证；不为覆盖词变体再开仓库。`iphone duo simulator` 是已有主站查询，保留主站既有表达，但仓库不能借此暗示 Xcode/iOS 模拟器。

首版定位：**可运行的开源浏览器 3D 手机交互示例**。不做 awesome 大合集、发布追踪站或 SDK。先把一个核心体验讲透，屏幕面积计算作为后续相关案例纳入同仓库。

## 6. 拆包方案与安全边界

### 6.1 文件级迁移清单（候选，不是已批准许可的文件清单）

| 当前文件/区域 | 建议 | 必要处理 |
| --- | --- | --- |
| `src/components/experience/duo-model.tsx` | 抽取参数化模型与开合 | 删除 `appleMark()` 及引用，机身改中性标记；审核几何/材质代码来源 |
| `studio-scene.tsx` | 抽取灯光、相机和场景 | 保留程序化 Lightformer 光场，去掉创作 FilmPose 耦合和站点 locale 依赖 |
| `screen-projection.ts`、`screen-textures.ts` | 提供屏幕投影与原创 Canvas 示例 | 审核文字、图像与依赖；只带自有示例，不带产品图片 |
| `phone-os.tsx` | 精简为 Notes、Calculator、Photos 三个可操作应用与 Home | 替换分层 Apple 壁纸；中性图标/命名，不把 Safari 当浏览器兼容功能 |
| `phone-system.ts` | 抽取状态与本地持久化 | 换默认壁纸、存储命名空间；提供清空本地数据入口；不导出现有 IndexedDB/localStorage |
| `use-screen-capture.ts` | 作为 DOM→纹理方案候选 | 验证本地图片、字体和纹理更新，记录浏览器差异；摄像头截图分支首版可删除 |
| `experience.tsx` | 重写独立入口壳，复用必要交互 | 去掉 `next/link`、`next/dynamic`、guide 导航/locale、Creator 分支；避免依赖整个 Next.js 内容站 |
| `src/styles/experience.css`、`phone-os.css` | 提取所需样式 | 去掉站点选择器/资产引用，不复制全站样式 |
| `tests/unit/experience/*`、`tests/e2e/specs/experience.spec.ts` | 挑选投影、计算器、手机交互行为 | 调整为独立运行；不把 creator/reference 测试成功当作开源版通过 |
| `public/experience/viewer/**` | 整体排除首版 | 包含 Apple vendor、模型、材质、动画及来源清单；不能仅排除大文件而仍依赖它们 |
| `public/experience/wallpaper/**` | 排除并替换 | AVIF 解码为 PNG 仍是原素材，不因格式变化变原创 |
| `reference-canvas.tsx`、`reference-showcase.tsx`、`creator-studio.tsx` | 首版不迁移 | 去掉 Apple runtime 依赖后才有条件单独评估；视频导出另需稳定性验收 |
| `src/app/api/experience/**`、`src/lib/experience/read-website.ts` 等 | 排除 | 首版不提供远程网页代理，减少后端、SSRF 和运维依赖 |
| starter、auth、payment、db、mail、analytics、部署配置 | 排除 | 与 3D 示例无关；尤其不能将 MkSaaS 组件和模板改名后再许可 |

本轮确认的真实耦合点：`phone-system.ts` 默认壁纸路径、`phone-os.tsx` 的三个背景层、`duo-model.tsx` 的 Apple 标志、`experience.tsx` 动态加载 Creator 和 guide 文案依赖。只复制 `duo-model.tsx` 不会得到可运行模拟器。

### 6.2 首版架构

建议新建干净的 React + TypeScript + Vite 小项目，保留 Three.js / R3F，不搬 Next.js 站点壳。它是后续实施方案，本轮未创建该项目。这样源码与静态构建都可以独立运行，无数据库、密钥、账号、主站服务端请求。

默认应用：Home、Notes、Calculator、Photos。保留折叠、旋转、光线、内外屏联动、本地图片导入、笔记持久化、重置和纯场景参数分享。截图在实际验证完成后列为支持；相机、视频导出、网址生成和七姿态 Apple 导览不列入 v0.1。

首版只提供英文 UI 和完整英文 README；中文维护文档可同时提供。不把主站六语字典整体复制；后续有维护能力再补完整中文 UI。用户界面中的“Open source”入口需要按主站现有六语规范完成翻译。

### 6.3 发布前必须完成的实际核查

1. 在全新目录按白名单迁移，**不复制 `.git` 历史、整个 public、整个 src 或现有 package.json**。不需要读取任何 `.env` 的值来做这件事。
2. 为每个拟公开文件记录“作者/来源、是否含第三方内容、许可依据、迁移处理”。根 MkSaaS 许可不自动覆盖新写的代码，也不能证明所有新增代码都已可再许可；来源不明的部分重写或排除。
3. 自制中性壁纸、示例照片/图案、图标与 WebGL 回退图；不要用原导览截图作为开源版演示。移除 Apple 标志，不承诺“只移标志就法律无风险”。[A1、A2]
4. 新 package.json 只列实际依赖；本机直接依赖元数据初查：React、Three.js、R3F、Drei、html-to-image、Vite 为 MIT，lucide-react 为 ISC，TypeScript 为 Apache-2.0。**这不是完整传递依赖许可证审计**；发布时记录锁定版本及所有必要通知。
5. 对选定源码、静态输出、压缩包与初始提交做 secret/私有路径检查，只报告命中位置，不打印疑似密钥。排除构建缓存、调试日志、真实用户图片和测试账户记录。
6. 干净浏览器验证：默认无第三方网络请求；本地运行不请求 iphoneduo.io、Apple CDN、统计服务；除用户点击外链外，所有运行资源来自自身。检查纹理/字体是否暗中远程加载。
7. 导入图片限制类型/体积；释放 object URL、纹理和监听器；清空本地数据；私密图片与笔记不进分享 URL/统计/报错截图。首版没有远程网页代理。
8. 独立验收：全新安装与构建、无密钥启动、折叠端点与中间角、旋转、屏幕点击、笔记刷新保存、照片导入/删除、计算器、清空数据、WebGL 降级、移动触摸、键盘/reduced-motion、后台恢复。断言行为，不逐句测试营销文案。

完成这些条件再决定公开，不能用本方案代替验证报告。本轮范围仍为调研与草稿；用户关于安全打包的偏好不自动取消“不发布”的边界。

## 7. 仓库内容与 README 首版草稿

### 7.1 建议目录

```text
duo-web-simulator/
├── README.md
├── LICENSE
├── THIRD_PARTY_NOTICES.md
├── CONTRIBUTING.md
├── SECURITY.md
├── CHANGELOG.md
├── package.json / pnpm-lock.yaml
├── index.html / vite.config.ts / tsconfig.json
├── src/
│   ├── App.tsx
│   ├── model/       # 机身、屏幕投影、开合
│   ├── scene/       # 灯光与相机
│   ├── phone/       # 状态、本地存储、示例应用
│   └── styles/
├── public/original/ # 原创中性壁纸和示例图
├── examples/
│   ├── custom-screen.md
│   └── fold-state.md
├── docs/
│   ├── architecture.md
│   ├── limitations.md
│   ├── privacy.md
│   └── asset-provenance.md
├── tests/           # 纯函数 + 核心浏览器行为
└── .github/
    ├── workflows/check.yml
    └── ISSUE_TEMPLATE/bug_report.yml
```

不要第一版就发布 npm/PyPI 包；先提供可克隆的独立应用。CI 只安装锁定依赖、检查、构建与必要测试；不创建自动“每日保活”提交、不要求生产密钥。

### 7.2 README 结构与核心英文文案

下列是**实现完成并验收后才能对外使用**的目标稿。当前没有独立仓库、安装命令或许可证生效的事实；不得原样发布后让读者面对缺失文件。仓库地址最终确认后再补 clone URL。

````markdown
# Duo Web Simulator

An independent, browser-based folding phone demo built with React,
Three.js and React Three Fiber. Explore a procedural device, interact
with sample apps, and adapt the code for your own experiments.

This project grew out of iPhone Duo Guide, which we maintain.
It does not run iOS or App Store apps and is not an Apple development
simulator. It is not affiliated with or endorsed by Apple Inc.

## What you can do

- Fold and rotate a procedural phone with linked inner and outer screens.
- Try Notes, Calculator and a local photo gallery.
- Replace the example screen content and study how screen projection works.
- Run the project locally without an account, API key or backend.

## Run locally

Use the Node and pnpm versions recorded in package.json.
From the repository directory:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

To check and build:

```sh
pnpm check
pnpm build
```

## How it works

The procedural model, scene controls and sample apps share phone state.
The screen projection layer connects interactive DOM content with the
folding geometry. Start with docs/architecture.md, then try
examples/custom-screen.md and examples/fold-state.md.

## Privacy and limits

Photos and notes are stored in your browser in this demo. Use Reset local
data to remove them. Scene links contain display settings, not personal
photos or notes. Downloaded screenshots, if enabled in your version,
can contain whatever is visible on screen.

This is a visual and interaction experiment, not a device emulator,
hardware measurement or app-compatibility test. The open-source version
does not include Apple's product-tour assets or the site's film editor.
See docs/limitations.md for tested browsers and known issues.

## Related experience and guides

[Try the phone mode on iPhone Duo Guide](https://iphoneduo.io/experience?mode=phone&utm_source=github&utm_medium=referral&utm_campaign=duo_web_simulator&utm_content=readme_demo).
The hosted product includes additional modes and assets that are not part
of this repository; the local demo defines the open-source scope.

[Compare screen proportions and video area](https://iphoneduo.io/size-comparison?utm_source=github&utm_medium=referral&utm_campaign=duo_web_simulator&utm_content=readme_geometry).

## Contributing

Bug reports should include browser, device, steps and expected behavior.
Use original or explicitly licensed assets. Do not attach private photos,
notes or credentials. Focused fixes and reproducible examples are welcome.

## License

Original code and included original demo assets: MIT.
Third-party dependencies retain their own licenses; see
THIRD_PARTY_NOTICES.md. Product names and trademarks remain with their owners.
````

第一张预览图必须来自完成替换后的独立开源版，并用自己生成的示例笔记/图片。展示一个真实交互流程即可，不放 star 数字徽章或未经测量的性能宣称。

### 7.3 首批有价值的内容

| 内容 | 必须交付的具体信息 | 独立价值 |
| --- | --- | --- |
| `architecture.md` | 机身→场景→状态→DOM/纹理投影的数据流；何时只显示一个可操作屏幕；暂停与资源释放 | 读者能定位实现，避免复制黑盒 |
| `custom-screen.md` | 用原创颜色卡/文字替换内外屏；显示切换与点击行为；输入素材限制 | 能实际修改成自己的原型 |
| `fold-state.md` | 0/90/180° 的视觉与状态边界；内外屏切换；分享字段 | 可复现开合，不声称真机铰链物理仿真 |
| `limitations.md` | 非 iOS、非兼容性测试；浏览器/显卡测试矩阵；已知 WebGL 降级；不含影片编辑器 | 减少错误期待与维护工单 |
| `asset-provenance.md` | 每个默认资产作者、生成方式、许可证、路径；所有第三方依赖归属 | 复用者知道哪些内容可再分发 |
| 后续 `screen-area.md` | 现有几何公式、单位、来源、横竖屏/视频比例；不涉及图片版权 | 补充设计与尺寸实验，不额外开仓库 |

示例交付规格（不是现有 SDK）：`custom-screen.md` 应给出一个无网络的 React 颜色卡组件，演示如何接入拆分后公开的屏幕插槽；接口名以实际实现为准，不能先在 README 发布一个尚不存在的 `<DuoSimulator>` npm API。

现有可核对的体验链接示例为 `/experience?mode=phone&angle=90&app=notes`；代码识别 `mode=phone`、angle、app。该链接只是浏览器状态参数，不是远程程序调用 API；未承诺指定姿态在所有设备一致。

## 8. 元数据、许可证与身份

建议描述：`Independent 3D folding phone demo with React and Three.js. Procedural geometry, interactive sample apps, and local-only media experiments.`

Homepage 首期指向 `https://iphoneduo.io/experience?mode=phone`；公开前确认可用，明确它是主站相关体验、不是与开源包逐字节一致的演示。后续若主站托管开源版精确构建，再改为该构建地址。

Topics 建议：`threejs`、`react-three-fiber`、`react`、`typescript`、`webgl`、`foldable`、`interactive-demo`、`phone-simulator`。它们用于相关发现，不是排名指标；不加 `ios-emulator`、`apple-official`、`sdk` 或无关热门词。[GH5]

**MIT 为建议而非本轮已授权发布的许可。** 适合希望别人修改、分发、商用的原创代码与原创示例资产；保留版权及许可声明，但不强制网站回链。确认 copyright holder 的真实名称，不虚构公司。依赖各自许可保留；README、图像与代码的许可范围写清。[L1]

若希望禁止商用或禁止竞争者使用，不能在 MIT 后附加这些限制再称标准 MIT；应另选 source-available 方案，也不能宣传为符合 OSI 定义的开源。若期望衍生版本也开放，可另评估 copyleft，但它同样不等于禁止商业竞争。[L2]

根 `LICENSE` 明确限制 MkSaaS 组件/模板单独再分发。因此不整体开源主站，不将根许可证替换为 MIT。独立身份声明也不能代替 Apple 素材许可；Apple 官网条款并未给出任意再分发网页代码和素材的授权。[A1、A2]

## 9. 主站链接分工与 Pages 决策

### 9.1 仓库到主站

| 仓库位置 | 目标页 | 读者需要的上下文 |
| --- | --- | --- |
| README 相关体验、About homepage | `/experience?mode=phone` | 不安装先尝试站内可操作手机；说明站点和仓库差异 |
| 模型比例与来源说明 | `/specs` + Apple 原始规格链接 | 本站解释与一手事实分开，不能只回链自己 |
| 后续屏幕面积示例 | `/size-comparison` | 可视化视频比例和计算假设 |
| 限制/站点额外功能说明，必要时才加 | `/make-iphone-duo-animation` | 这是主站另一个工具的教程，视频导出需复测，不能当开源功能 |
| README 起源/维护者 | `/about`（可选） | 关联身份与编辑原则，不反复重复首页 CTA |

不为了覆盖整站，把价格、容量、地区购买、上市页硬塞进技术示例。首版主要一个体验链接、一个深入解释链接；这是编辑取舍，不是 Google 对链接数量的规则。

UTM 统一：`utm_source=github`、`utm_medium=referral`、`utm_campaign=duo_web_simulator`；`utm_content` 区分 `readme_demo`、`readme_geometry`、`about_homepage`。与 `mode=phone` 并存，不把参数页加入 sitemap，不新增可索引同义词页面。Homepage 若带参数使用同一规范。主站 canonical 继续指向干净 `/experience`。[M2]

### 9.2 主站必要配套改动（本轮未实施）

1. 在 `/experience` 说明区加“可操作手机模拟器的源代码”入口，旁边解释开源版不包含默认 Apple 导览和影片编辑器。入口不要冒充“整个 Duo Studio 已开源”。
2. 对应六语完成该小段与链接文本，不改已有 title、H1、URL、核心 simulator 表达、canonical 和语言发布清单。参考 `src/app/[locale]/(guide)/experience/page.tsx`。
3. `/about` 增加维护者与开源范围说明。页脚链接可后加，不是发布前必须新增的全站广告位。
4. README 默认暂用已存在的 phone-mode 入口。后续更佳方案是主站托管同版本、无 Apple 资产的开源 demo，明确版本号；不要为此复制整篇体验 SEO 正文。
5. 落实最小统计与基线，见第 12 节；测试 UTM 与 mode 参数并存。当前分享逻辑会重建 query，只保留场景字段，不应依靠分享链继续携带初始 UTM，更不把用户二次分享计为直接 GitHub 点击。
6. 若实施路由/共享布局变更，按 AGENTS 完成 build、lint、相关 E2E；单段入口文案不额外造一套文案断言测试。正式发布需另获授权。

### 9.3 首版不使用 GitHub Pages

一个高质量仓库加现有主站体验已够用。Pages 首期不会补足源码本身的价值，反而增加资产、版本、统计和重复页面的维护面。

以后仅当有明确需求——独立代码需要一个与 release 一致、免安装、完全无第三方未授权素材的静态演示——才重新评估同仓库 Pages。它不应成为另一个关键词微站或商业主站。GitHub Pages 官方限制其作为经营在线业务、交易或商业 SaaS 的免费托管；开源项目演示也要符合整体规则，而不是贴“开源”就自动豁免。[GH3]

## 10. 更新触发条件与维护安排

维护预算尚未收到用户答复，以下按**每周约 1 小时**拟定，不代表已承诺或已创建自动化。

| 触发 | 动作 | 负责人/节奏建议 |
| --- | --- | --- |
| 开合、屏幕投影、本地存储 bug 有复现 | 先最小复现、修复与针对性测试，再写 changelog | 代码维护者；按严重性处理，不承诺 SLA |
| 浏览器或依赖升级破坏运行 | 在支持矩阵复测，再升级锁文件 | 每月检查；实际需要时提交 |
| 默认资产或许可证发现问题 | 暂停相关分发、移除/替换、发布纠正说明 | 项目负责人优先处理 |
| 主站 phone-mode 参数、页面或能力改变 | 检查 README 链接和“站点额外功能”描述 | 同一变更任务内同步 |
| 有人提出可复用场景并提供样例 | 添加一个能运行的示例和限制 | 按实际需求，不按关键词数量 |
| 无变化的一周 | 保存 Traffic 快照、看 issue/链接；无需 commit | 建议 15 分钟记录 + 45 分钟问题处理 |
| 维护无法继续 | 明确维护状态和最后验证版本，必要时归档 | 不通过自动提交伪装活跃 |

源码初期采用单向、人工审查的同步：私有主站中与开源核心相关的修复，经来源审核后同步到公开仓库；反向 PR 同样审查。不要自动把整个业务项目镜像出去。等接口稳定再考虑主站依赖独立包，避免首版陷入双仓库重构。

若只有每月 1–2 小时：只维护核心模型和三个应用，延后截图、相机、多语言与影片。若只有一次性投入：定位为带版本的教学快照，不称持续追踪或长期支持项目。

## 11. 社区渠道与审阅草稿

### 11.1 渠道取舍

| 渠道 | 适合内容 | 当前规则核验与发布条件 |
| --- | --- | --- |
| Three.js forum Showcase（优先） | 原创开合/屏幕投影实现、可运行代码、独立 demo 截图 | 已读官方指南与 Showcase 分类；需要版主审核，不重复发帖、不把未显示当失败重投。[C1、C2] |
| 自己的 X 账号 | 一段独立 demo 的真实交互录屏与实现说明 | 一条原创分享；本轮不自动发、不批量回复或索取 star；不宣称已有增长 |
| r/webdev（候选） | 源码拆解、DOM 与 WebGL 交互经验 | Reddit 总规则已读，子版规则正文未获得；发布前核查自推/展示时间、flair 和账号要求，否则不发。[C3] |
| Show HN（后续） | 有足够技术内容、可直接尝试的独立项目 | 列表/仅 README 不适用；不能是快速生成的一次性小样；禁止拉票。当前 HN 指南还禁止 AI 生成或 AI 编辑的帖子，因此不提供可直接粘贴的 HN 帖文，届时由作者本人独立撰写。[C4、C5] |
| awesome 上游列表 | 稳定后、与分类确实相关的项目 | 未核验具体上游仓库，不把 PR 当外链投放；先读贡献规范，只投真正匹配项 |

不沿用 Kling 的 r/aivideo/r/StableDiffusion 推广名单。开发者项目应解释技术与复用价值，消费端社区应回答具体问题，不伪装偶然发现自己的产品。

### 11.2 Three.js Showcase 草稿

**状态：独立版本完成、许可证明确、录屏来自该版本后才能使用；`[REPO_URL]` 必须替换。**

Title: `A folding phone demo with interactive screens in React Three Fiber`

> I maintain iPhone Duo Guide. I’m sharing the independent, procedural phone demo we extracted from the site so other developers can run and modify it.
>
> The part I wanted to make understandable is the transition between an interactive screen and a folding surface. The repository includes the model, screen projection code, and small Notes, Calculator and Photos examples. It runs locally without an account or backend.
>
> The included artwork is original. This release does not contain Apple’s product-tour renderer or assets, and it does not run iOS. The site has other modes outside the scope of this repository.
>
> Source and setup: [REPO_URL]
>
> I’d appreciate reproducible feedback on screen interaction during folding, especially on mobile browsers. Browser/device details and a short reproduction help more than a score.

配图：原创中性壁纸、测试笔记、90° 与展开各一帧。技术正文再补实际采用的 DOM/纹理切换方式及本次解决的一个具体问题，不能用不存在的性能优化成果填充。

### 11.3 X 草稿

> I maintain iPhone Duo Guide. I’m preparing an open-source version of its interactive 3D phone demo: procedural geometry, folding screens and small browser apps. No iOS runtime or Apple tour assets. The goal is a project you can run and change yourself.

这是准备期可审阅文本；正式发布时只有完成才将 “preparing” 改为 “releasing”，另附仓库链接和实录。若超出账号字符限制，拆成两条，不删独立身份和能力限制。

### 11.4 Reddit 条件稿

Title: `How I connected interactive DOM screens to a folding Three.js phone`

> I maintain the site this experiment came from. I’m working on a standalone version with a procedural model and original demo artwork. The interesting problem is keeping a screen usable while its surface moves in 3D.
>
> [Add a factual explanation of the finished implementation, one real limitation, and a screenshot from the standalone build.]
>
> It’s a browser interaction demo, not an iOS emulator. If sharing source is allowed in this thread, the repository is [REPO_URL]. I’m interested in how others handle pointer interaction and screen transitions on mobile.

必须先查版规再决定是否附链接；不能发无链接营销帖后在评论区偷偷补推广链接。未获允许不发布，平台删帖不换账号重发。草稿中未完成部分是明确占位，不能当成已测试的开发经验。

## 12. 衡量方法与上线前基线

### 12.1 当前已知数据与缺口

最新项目诊断记录：GSC 滚动 24 小时点击 730→174，核心 `iphone duo simulator` 点击 567→79；9 月 19 日核心词占全站点击 77.1%。Plausible 9 月 20/21 日访客为 730/191。**这些来自已读历史报告，本轮未重新登录分析后台提取。** 滚动初步数据、不同工具时区和近期热度波动，不能当作稳定上线基线。

| 基线项 | 当前状态 | 发布前采集动作 |
| --- | --- | --- |
| 新公开仓库 URL、release、公开日期 | 尚未创建 | 留存 owner/name、commit SHA、T0 时间和版本 |
| GitHub views/unique visitors/clones | 不适用，仓库未创建 | T0 起保存逐日数据；之后每周导出 |
| 主站 GitHub 引荐、campaign 访问 | 未采集，不能填 0 | 导出 T0 前 14/28 天、实际可用日期与时区 |
| 体验使用/成功转化 | 尚未建立相应事件 | 先验收事件，再记录起始日期；过去未采集不能补推 |
| GSC 精确目标页/查询完整日 | 有历史诊断，无本次基线导出 | 取 T0 前最多 28 个完整日；站龄不足记录实际范围 |
| 已存在自然引用页面 | 未采集 | 主站 Links 报告与可访问引用原页核实、去重 |
| DR/DA | 未采集 | 有既有工具再采集；不为完成表格强行采购 |

### 12.2 GitHub 数据

有 push 权限的人可看 Traffic；访客与完整 clone 的窗口为最近 14 天，fetch 不算完整 clone，数据用 UTC。Views/clones 可按官方 API 取得；referrers/popular paths 是滚动汇总，保留采集时间，不能把每周快照相加成月总数。[GH2、GH4]

每周保存逐日 views、uniques、clones、unique cloners，并按日期去重；跨日 uniques 不相加后称“月独立用户”。访客与 clone 不能识别是否成功运行，也不能当外链点击率的分母。用真实 issue/PR/使用反馈补充，但不索取 star 换下载。

GitHub 仓库的搜索曝光数据本轮没有可用的已验证接入。普通主站 GSC 权限不等于拥有 github.com 仓库资源的搜索报告权限；先用有限人工搜索快照记录发现性，不做自动抓取 Google 排名，不把 `site:` 结果当完整索引报告。

### 12.3 主站引荐与转化

沿第 9 节 UTM 分组，同时看原始 referrer 为 github.com 的访问。二者可能重叠，不能相加；复制带标签链接、隐私设置、拦截器和后续分享会影响归因。[M2]

建议最小事件（**待实现**）：

- `Phone Interaction`：phone mode ready 后第一次有效开合/屏幕应用操作，每次页面访问只记一次，不把加载成功计作使用。
- `Open Source Click`：主站源码入口被点击，参数仅 placement/locale/version。
- 可选 `Local Photo Applied`：图片实际应用成功，只记行为，不含文件名、URL、图片或笔记。

Plausible 后台配置同名 goal，并验证当前自托管版本支持与归因行为。只读云端官方文档不代表自托管实例所有功能已启用。[M3]

主指标：同一 campaign 过滤下，有 `Phone Interaction` 的独立访客 / 该 campaign 独立访客，称“体验使用率”；主站回 GitHub 的点击是另一个方向。没有收入系统就不写付费转化；浏览器触发下载也不等于用户成功保存或拿到合格影片。

### 12.4 GSC 与引用

分别追踪 `/experience`、`/size-comparison`、`/specs` 的完整日数据；主站语言路径分别比较，固定同查询/国家/设备/搜索类型；canonical query 参数不作为新 SEO 页。核心 simulator 词单列，不与泛词混成平均排名结论。[G6]

T0、T0+7、T0+28 和更长周期是**采集/复盘节点，不是收录或增长承诺**。记录同期 Apple 新闻、产品发售、页面改动、性能修复和社区推广时间；小样本没有变化写“证据不足”。自然流量变化只能表述关联，不能自动归因 GitHub。

引用台账字段：发现日期、引用页面 URL、发布者/域、链接目标（仓库或主站）、锚文本、上下文、实际 rel、是否我方提交/付费/镜像、是否仍可访问。独立编辑引用和自己发布的链接分列。GSC Links 是样本、非完整清单，也不证明某链接传递了多少信号。[G7]

### 12.5 是否继续投入

首轮 4–6 周按预算复盘：是否有人实际运行/修改、是否产生有质量的问题和外部引用、是否有相关引荐使用。没有证据先诊断“没人看到／无法运行／需求不匹配／落地体验差”，不自动扩仓。少量开发者复用可能比大量无关访问更有价值；DR 上涨本身不触发追加投入。

## 13. 执行顺序与待用户决定

| 阶段 | 交付物 | 完成定义 |
| --- | --- | --- |
| 本轮 | 中文调研、开源范围、README/推广草稿、测量方案 | 仅此本地文档；没有独立开源构建 |
| 后续 A：本地拆分 | 干净目录、原创替换素材、来源台账、最小依赖 | 无 MkSaaS/Apple 资产依赖，可独立运行 |
| 后续 B：验收与审阅 | 构建、测试、浏览器录像、许可证/文件清单、发布基线 | 实际包和文案一致，未解决问题明示 |
| 后续 C：授权公开 | 单仓库、About/topics/许可证、主站上下文入口 | 用户确认具体待发布内容后再创建/推送；不自动部署 Pages |
| 后续 D：小范围推广 | 优先一篇技术展示与真实反馈记录 | 遵守当天版规，发布后记录 URL，不批量跨社区投放 |

真正影响方案的决定：

1. **首版究竟指哪套模拟器？** 建议可操作手机版；若用户只要默认七姿态导览，应先获得明确再分发授权或独立重建场景，不能直接打包现有 Apple runtime。
2. **是否接受 MIT 的商业复用范围？** 它允许第三方修改、商用和搭建相似工具。需要限制商业使用时，应重新决定授权策略与“开源”称谓。
3. **维护预算和负责人？** 每周约一小时为建议；未答复前不承诺节奏。

owner 默认候选为现有 `watreesir`，仓库名默认候选为 `duo-web-simulator`；可在实际发布前一并确定，不阻塞本地方案。若相关原创代码由外包/其他贡献者提供，需确认再许可权；缺少来源的代码可以重写，不要求用户证明整站全部内容归属。

## 14. 官方来源目录（查询日期均为 2026-09-22）

| 代号 | 来源 | 本文用途 |
| --- | --- | --- |
| G1 | [Google 排名系统指南](https://developers.google.com/search/docs/appearance/ranking-systems-guide) | 页面级与站级信号，不能把域名信号等同每页排名 |
| G2 | [Google 出站链接属性](https://developers.google.com/search/docs/crawling-indexing/qualify-outbound-links) | sponsored/ugc/nofollow 的含义 |
| G3 | [Google nofollow 作为提示的说明](https://developers.google.com/search/blog/2019/09/evolving-nofollow-new-ways-to-identify) | 历史官方解释与现行文档对照，不承诺特定出链贡献 |
| G4 | [Google 搜索垃圾政策](https://developers.google.com/search/docs/essentials/spam-policies) | 链接垃圾、入口页与规模化低价值内容 |
| G5 | [Google 链接最佳实践](https://developers.google.com/search/docs/crawling-indexing/links-crawlable) | 可抓取链接、清楚的锚文本与上下文 |
| G6 | [GSC 效果报告](https://support.google.com/webmasters/answer/7576553) | 页面/查询筛选与数据口径 |
| G7 | [GSC Links 报告](https://support.google.com/webmasters/answer/9049606) | 链接采样与记录边界 |
| GH1 | [GitHub Acceptable Use Policies](https://docs.github.com/en/site-policy/acceptable-use-policies/github-acceptable-use-policies) | 第 3/4/10 节：知识产权、虚假互动与宣传边界 |
| GH2 | [GitHub 仓库 Traffic](https://docs.github.com/en/repositories/viewing-activity-and-data-for-your-repository/viewing-traffic-to-a-repository) | 14 天窗口、权限、UTC、完整 clone |
| GH3 | [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits) | Pages 用途与容量限制 |
| GH4 | [GitHub Traffic API](https://docs.github.com/en/rest/metrics/traffic) | 合规保存仓库流量数据 |
| GH5 | [GitHub Topics](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/classifying-your-repository-with-topics) | 主题发现与分类 |
| M1 | [Ahrefs Domain Rating 定义](https://ahrefs.com/seo/glossary/domain-rating) | DR 的第三方、域级性质 |
| M2 | [Plausible UTM 文档](https://plausible.io/docs/manual-link-tagging) | 活动参数；实际自托管支持需验证 |
| M3 | [Plausible Custom events](https://plausible.io/docs/custom-event-goals) | 事件与 goal，未声称本站已接入 |
| L1 | [MIT License](https://choosealicense.com/licenses/mit/) | 许可权利与保留声明要求 |
| L2 | [Open Source Definition](https://opensource.org/osd) | 开源与非商业限制的区别 |
| A1 | [Apple Website Terms](https://www.apple.com/legal/internet-services/terms/site.html) | 官网代码/素材不因可访问即获再分发许可 |
| A2 | [Apple 商标与版权指南](https://www.apple.com/legal/intellectual-property/guidelinesfor3rdparties.html) | 独立身份、商标、标志使用边界 |
| C1 | [Three.js forum 指南](https://discourse.threejs.org/guidelines) | 原创内容、反垃圾、Showcase 审核 |
| C2 | [Three.js Showcase](https://discourse.threejs.org/c/showcase/7) | 当前相关展示渠道 |
| C3 | [Reddit Spam](https://support.reddithelp.com/hc/en-us/articles/360043504051-Spam) | 反重复推广；具体子版规则仍需核验 |
| C4 | [Show HN](https://news.ycombinator.com/showhn.html) | 可试用、非薄内容项目要求 |
| C5 | [HN Guidelines](https://news.ycombinator.com/newsguidelines.html) | 禁拉票、勿主要用于推广、禁 AI 帖文 |

Apple [Duo 规格](https://www.apple.com/iphone-duo/specs/)、[18 Pro 规格](https://www.apple.com/iphone-18-pro/specs/)、[iPad mini 规格](https://www.apple.com/ipad-mini/specs/)也已打开作为几何资料入口；这不等于取得模型/图片授权，也不把硬件规格核对写成真机测试。

本轮未执行主站 build/lint/E2E：没有改产品代码、依赖、路由或译文。文档交付只做路径、草稿状态、来源及变更范围检查；独立开源版的构建、安全与行为验收留在后续实施的明确完成条件中。
