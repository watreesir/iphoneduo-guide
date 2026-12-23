# iPhone Duo 内容依据与素材登记

本轮核查时间：2026-09-10 02:40（Asia/Shanghai），即 2026-09-09 18:40 UTC。

本文件替代首版登记：首版使用了发布前报道，并未拿到完整官方页面；这一版已获取苹果发布后的新闻稿、技术规格与美国、英国、香港商店页面。用户的判断不再作为产品参数的唯一依据。

## 采用的一手来源

| 来源 | 核实内容 | 网站落点 |
|---|---|---|
| [Apple 新闻稿，9 月 9 日](https://www.apple.com/newsroom/2026/09/apple-unveils-iphone-duo/) | 正式名称、首款折叠 iPhone；10 月 16 日预购、23 日首批发售（包括中国）、30 日新增 28 个市场；全球仅 eSIM；USB-C Apple Pencil 支持今年稍后推出 | 首页、名称、上市时间、发布会、新闻、购买指南 |
| [Apple 技术规格](https://www.apple.com/iphone-duo/specs/) | 7.6/5.4 英寸、A20 Pro、Touch ID、254 克、尺寸、相机、容量及标称充电/续航条件 | 规格页；共享数据 `src/lib/guide/product.ts` |
| [Apple 美国商店](https://www.apple.com/shop/buy-iphone/iphone-duo) | 256GB / 512GB / 1TB / 2TB 分别 US$1,999 / 2,199 / 2,599 / 3,199；10 月 16 日 5:00 PT 预购 | 价格表、首页 |
| [Apple 英国商店](https://www.apple.com/uk/shop/buy-iphone/iphone-duo) | 同容量分别 £1,999 / 2,199 / 2,599 / 3,199；当地 13:00 预购 | 价格、上市时间 |
| [Apple 香港商店](https://www.apple.com/hk/shop/buy-iphone/iphone-duo) | 同容量分别 HK$17,499 / 19,299 / 22,799 / 27,999；当地 20:00 预购；无实体 SIM 卡槽 | 价格、上市时间、购买指南 |

价格是当地商店显示的基础标价，不是汇率换算、折抵后价格、租赁价格或所有人的最终结账总额。美国销售税、购买资格及各地条款须另看商店。

## 发布后报道与冲突处理

- [9to5Mac 发布后报道，9 月 9 日 10:57 PT](https://9to5mac.com/2026/09/09/apple-unveils-foldable-iphone-duo/)：交叉核实名称、日期、Pencil 的推出时点和 Split View；用于新闻的媒体背景。
- [9to5Mac 当日新闻汇总](https://9to5mac.com/2026/09/09/apple-event-news-hub-iphone-duo-iphone-18-pro/)：用于发现发布后的专题与官方视频入口，不能把汇总页初始发稿时间当成每条消息的时间。
- [AP 发布会报道](https://apnews.com/article/apple-foldable-iphone-ternus-fd35312e6d894d5f3b055b3d62f22cd2)：确认产品发布，但文中预购段落混合多个机型，不能将其他 iPhone 的 9 月安排套给 Duo。Duo 日期采用苹果明确的 10 月 16 日、23 日。
- 9 月 8 日的 9to5Mac 预测、发布前的 MacRumors 文章、仍写“expected”的报道不作为正式售价或规格依据。
- 搜索中出现过不同屏幕尺寸与发售说法，均回到苹果对应产品页校对。媒体的更新时间不等于其正文已全面更正。
- 本轮没有可靠依据支持“最低端折叠型号”、Duo Pro/Ultra 阵容、评测评分或无折痕等结论，未加入这些说法。

## 视频与图片

### 首页内容卡片补图（2026-09-12）

以下素材取自 Apple 公开产品页及发布新闻稿，作为对应报道和指南的配图；
页面标注图片来源，原始素材权利归 Apple。根据用户要求，只做主体裁切和
WebP 压缩，没有生成或重绘产品细节。五张上线文件合计 205,524 字节。

| 位置 / 本地文件 | 原始图片 | 处理 |
|---|---|---|
| 价格 `public/guide/iphone-duo-colors.webp` | [两种配色](https://www.apple.com/newsroom/images/2026/09/apple-unveils-iphone-duo/article/Apple-iPhone-Duo-colors-260909_big.jpg.large_2x.jpg) | 900×506；桌面展示两种配色，手机端聚焦左侧星白色机身 |
| 上市时间 `public/guide/apple-delivery.webp` | [Apple 购物袋](https://www.apple.com/v/iphone-duo/a/images/overview/incentive/deliver__cjdtvz5o30mu_large_2x.jpg) | 原图截取 x=110、y=30、520×538 区域，再输出 520×580；突出袋身、标志和提手 |
| 规格 `public/guide/iphone-duo-hinge.webp` | [折叠结构](https://www.apple.com/v/iphone-duo/a/images/overview/product-viewer/durability__d8uh14wcv2oi_large_2x.jpg) | 原图截取 x=1080、y=80、1600×1240 区域，再输出 900×610；聚焦铰链、边框与相机 |
| 购买指南 `public/guide/iphone-duo-in-hand.webp` | [手持展开操作](https://www.apple.com/v/iphone-duo/a/images/overview/media-hero/hero__dbnzxlb3ia2q_large_2x.jpg) | 900×596；按卡片比例裁切，保留展开屏幕主体 |
| 发布报道 `public/guide/iphone-duo-launch.webp` | [多形态产品展示](https://www.apple.com/v/iphone-duo/a/images/overview/design/design_hero__gczn1e74mwa6_large_2x.jpg) | 1200×654；完整保留三组产品构图，替换原文字占位插画 |

图片从本站静态目录加载，使用懒加载、明确宽高与中英文替代文字。
价格与规格卡片保留原有底色，图片和正文分区；平板使用两列，手机使用横向
图文卡片。原首页主视觉、发布会视频缩略图和 3D 体验素材不受本轮影响。

| 素材 | 来源与处理 |
|---|---|
| 官方发布会回放 | [Apple Event September 9 2026: Introducing iPhone Duo and more](https://www.youtube.com/watch?v=39BalPDuTo0)。在浏览器核实认证 Apple 频道、标题和实际播放器；时长约 1 小时 21 分钟。首页使用 16:9 隐私增强播放器，点击后才连接 YouTube。 |
| Duo 官方短片 | [Introducing the new iPhone Duo](https://www.youtube.com/watch?v=FUfGcZ092b0)。在认证 Apple 频道核实，时长约 3 分钟。作为独立外链，不伪造视频章节时间。 |
| 发布会备用入口 | [Apple Events](https://www.apple.com/apple-events/)。若播放器受地区或网络限制，可直接访问。 |
| 首页产品图 | [Apple Newsroom 原图](https://www.apple.com/newsroom/images/2026/09/apple-unveils-iphone-duo/article/Apple-iPhone-Duo-display-sizes-260909_big.jpg.large.jpg)，本地 `public/guide/iphone-duo-official.jpg`，980×551，Apple 新闻稿展示展开与折叠形态的图片。保留原始取景，可见来源链接。 |
| 视频封面 | [官方视频缩略图](https://i.ytimg.com/vi/39BalPDuTo0/maxresdefault.jpg)，本地 `public/guide/apple-event-2026.jpg`；取自官方视频页面公开的图片地址。 |
| 旧示意图 | `public/guide/fold-study.svg` 已退出首页，不再作为产品外观呈现。 |

图片及影片权利归各自权利人。本轮仅用于报道对应产品与引用官方影片，没有声称已取得 Apple 商业授权；署名不等于许可，不把这些素材用于独立商品、再授权或暗示 Apple 认可本站。

## 明确保留的未知事项

- **国行人民币售价**：中国已被苹果列为首批发售市场，但本轮中国商店重定向页面未成功获取，不用美元换算替代人民币定价。
- **RAM、长期折叠寿命**：已读取的官方规格页仍未给出可采用数值。
- **电池额定容量**：欧盟型号 A3720 的产品信息表给出 4,883 mAh。该型号只属于这份欧盟申报，不外推到其他地区。表内其余续航与耐久数字是欧盟申报测试值，不是本站实测。
- **真实续航、发热、折痕、第三方 App 长期体验**：本站未拿到零售设备，不能把厂商标称或发布会演示当作实测。
- **库存与到货承诺**：只记录正式开售时间，不声称任意地区有现货或预购一定首日送达。

## 内容维护规则

1. 先记录来源、时间、地区与限制，再修改共享参数、中英文 MDX 和首页摘要。
2. 重要事实直接链接对应来源，不只笼统写“据报道”。
3. `reviewedAt` 为实际人工/工具复核时点，不能在构建或请求时自动刷新；结构化数据同步使用此值。
4. 实质性纠错通过 MDX 的 `correction` 字段显示，旧预测不改装成所谓准确预言。
5. 未来有独立评测时另行标明作者、设备、测试条件；不生成没有测试依据的评分。

## 品牌图标修订（2026-09-10）

导航栏、页脚、分享卡片统一使用 iPhone Duo Guide。中英文 slogan 分别为“你想知道的，都在这里。”与“Everything you want to know.”，与产品标题连读。

`public/guide/brand-mark.svg` 是本站原创矢量标记，参考上文 Apple 官方产品图片中的暖色调与双屏形态；不是 Apple 商标，也不是从产品照片裁出的官方图标。使用 `node scripts/generate-brand-icons.cjs` 从同一份 SVG 生成 `src/app/icon.svg`、包含 16/32/48px 的 `favicon.ico` 和 180px 的 `apple-icon.png`。

## 后续内容调研与 3D 体验资料（2026-09-10）

新增来源、社区需求与读取限制见[内容增长记录](./SEO-CONTENT-EXPANSION.md)。
本轮发现国行价格报道线索，但大陆商店直接读取未成功，未自动变更共享价格。
社区评论只作为选题依据，不验证参数、兼容、故障或购买条件。

[3D 体验规格](./IPHONE-DUO-SIMULATOR.md)要求进一步登记模型和纹理的使用依据，
以及官方视频中每条屏幕转换的时间点和前置条件。现有来源登记并不表示已经
取得可重用的 3D 模型或完成行为核验。本次不刷新公开文章的 reviewedAt。


## Duo Studio 第二版资源与参考（2026-09-10）

- 外形比例、两种配色、摄像头布局参考 [Apple 产品页](https://www.apple.com/iphone-duo/)
  与 [技术规格](https://www.apple.com/iphone-duo/specs/)。后盖照片核对为横向双摄。
- 机身、镜头、柔性屏、杯子、笔记本、空间布景均由本站程序化建模生成；
  没有下载或托管 Apple GLB、USDZ 或 CAD，也没有声称取得官方模型授权。
- 默认沙丘壁纸使用 Apple 官网展示实际加载的天空、群山、远沙丘、近沙丘
  图层，原始 AVIF 位于 `public/experience/wallpaper/`；内外屏锁屏 UI 图层
  也保留作为参考。完整源地址、发现链路、尺寸和解码注意事项登记在
  [官方展示参考](./OFFICIAL-EXPERIENCE-REFERENCE.md)。这些图像属于 Apple，
  不再把默认壁纸统称为本站原创；公开访问与署名不表示取得再分发许可。
- 四张壁纸图层另存同名 PNG，用正确的 GBR 通道顺序与辅助 alpha 解码，
  保留原像素尺寸和 ICC 配置，未修改原始 AVIF，也未重绘素材。图像本身
  接近全不透明，若采用 CSS 遮罩获得轮廓，该遮罩属于本站近似合成。
- 图层来自同一套官方素材，不等于本站合成的裁切、颜色、视差和开合动画
  与官网逐像素一致。本轮官方界面研究读取了图片和公开页面资源，没有
  成功启动浏览器拖动官网控件，不以静态素材代替动画或真机行为验证。
- 锁屏、主屏、照片、备忘录、计算器、时钟、设置、本地指南和相机的可操作
  界面由本站重建。日期时间采用浏览器时钟，应用状态与布局是独立演示，
  不运行真实 iOS，不代表 Apple App 的完整功能或适配结果。反射光场和
  道具材质由本站程序生成。
- 用户导入或主动拍摄的照片属于用户提供的内容，在其浏览器内缩放并存入
  本地图库，不纳入本站公开素材库，不上传服务器或统计服务。笔记和偏好
  也保存在本机；具体行为见[体验规格](./IPHONE-DUO-SIMULATOR.md)与双语隐私页。
- WebGL 不可用时复用已登记的 Apple 官方产品照片，沿用原图来源记录。
- 音效是用户操作后在浏览器合成的提示，可静音，非真机录音。分享链接只
  保存角度、配色、场景和应用四项参数；本地 PNG 导出会包含屏幕可见的
  用户照片或文字，不能把分享链接的数据边界套用于导出图片。
- 本次新增体验不修改新闻与参数文章的 reviewedAt。模型细节待真机校准。
# 2026-09-13：地区价格与购买条件复核

本节为新增复核记录，覆盖历史记录中“大陆价格尚未读取”的状态。

- 直接读取 Apple 中国大陆、香港、美国、英国商店，四地价格与当地预购时间均取得页面依据。
- 国行四档人民币价格已写入共享数据：15,999 / 17,999 / 21,499 / 26,499；香港四档港币价仍为 17,499 / 19,299 / 22,799 / 27,999。
- 中国大陆商店保留“机型将在获得批准后发售”条件；当地 eSIM 激活指引指定 A3721。购买指南区分本地号码激活与境外号码漫游。
- 本次更新的价格复核时间独立记录为 `pricesReviewedAt`，不把所有旧规格宣称为本轮重新核实。
- 来源：<https://www.apple.com.cn/shop/buy-iphone/iphone-duo>、<https://www.apple.com/hk/shop/buy-iphone/iphone-duo>、<https://www.apple.com/shop/buy-iphone/iphone-duo>、<https://www.apple.com/uk/shop/buy-iphone/iphone-duo>。

# 2026-10-05：美国 AppleCare+ 维修费与内屏覆盖层

核查时间：2026-10-05 02:01 UTC。只写入能与苹果维修页对上的美元金额。香港与中国大陆的 AppleCare+ 费用不写具体数字。

苹果维修页 <https://support.apple.com/iphone/repair?services=applecare> 的估价由接口 `/ols/api/pricing/products/services/pricing-estimate?locale=en-us&pricing_type=AC%2B&parent_tag_id=TAG_1754518739895` 提供。iPhone Duo 在美国 AppleCare+ 下的条目是：

- Cover layer：$19
- Front display damage：$29
- Back glass damage：$29
- Inner display damage：$99
- Other accidental damage：$99
- Theft or loss：$149

同一接口的保外列表（`pricing_type=OOW`）没有 iPhone Duo，因此不写保外价格。页面文案称这些是预估服务费，检修后才确定最终金额。

媒体核对：

- [MacRumors，2026-10-01](https://www.macrumors.com/2026/10/01/iphone-duo-cover-layer-is-replaceable/)：Kate Bergeron 称覆盖层可揭下更换；美国 AppleCare+ 更换覆盖层为 19 美元，并链到上述维修页；保外价格未公布；更换预计限于 Apple Store 与授权服务商。
- [AppleInsider，2026-10-01](https://appleinsider.com/articles/26/10/01/iphone-duo-inner-display-has-a-replaceable-29-top-layer)：正文为覆盖层 19 美元、正面屏幕或背面玻璃 29 美元、内屏 99 美元、其他意外损坏 99 美元、失窃或丢失 149 美元。金额与苹果两条 29 美元条目一致。网址里的 “29” 指的不是覆盖层。苹果标签是 “Front display damage” 与 “Back glass damage”，不是 “outer display”。
- [9to5Mac，2026-10-01](https://9to5mac.com/2026/10/01/apple-says-iphone-duo-has-replaceable-folding-display-layer-to-minimize-crease/)：Bergeron 引语与 AppleCare 下覆盖层 19 美元；保外未知。引语把哑光涂层和其上的 cover layer 分开说。
- [Macworld，2026-10-02](https://www.macworld.com/article/3249513/apple-is-selling-a-19-fix-for-iphone-duo-creasing.html)：AppleCare+ 下覆盖层 19 美元；这不是用户自己贴的保护膜。未列出其他价目。

# 2026-10-07：现有 App 在内屏上的显示方式

核查时间：2026-10-07 01:54 UTC。只写购买指南「笔记或平板用途」一节，以及首页「能否替代手机和平板」问答中的同一事实。规格页 FAQ 与尺寸对比页的视频黑边不改。

采用苹果自己的说法，不把媒体的 “black borders” 写成苹果已确认的黑边或 letterbox：

- [Apple Developer News，2026-10-05](https://developer.apple.com/news/?id=kkphp5qo) “Prepare and submit your apps for iPhone Duo”：Duo 于 2026-10-23 向顾客提供；用 Xcode 27.1 重新编译可为 Duo 增加开发支持；Device Hub 可预览各种姿态与方向；截图与 app preview 规格已更新；现在就可以在 App Store Connect 提交为 Duo 优化的 App。自 2027 年 4 月起，提交的 App 或游戏需要包含 iPhone Duo 截图。该新闻未描述未适配 App 在内屏上的留白。
- 新闻所链的 [Three steps to make your app shine on iPhone Duo](https://developer.apple.com/iphone-duo/prepare/)：所有 App 都会在 Duo 上运行。iOS 26 SDK 或更早：展开后显示在屏幕中央，窗口周围留有空白。iOS 27 SDK：铺满内屏的大部分，但仍避开右侧状态栏，空白被缩小。iOS 27.1 SDK 或更新：为 Duo 优化，延伸到整个屏幕。页面没有使用 “black bars” 或 “letterboxing”。
- [MacRumors，2026-10-05](https://www.macrumors.com/2026/10/05/apple-opens-iphone-duo-app-submissions/)：现有 App 会自动运行；只有 iOS 27.1 SDK 或更新版本构建的 App 能动态铺满内屏；未优化 App 会有 black borders。这与苹果的三档说法不一致（苹果写明 iOS 27 SDK 已能铺满大部分内屏）。正文不采用 black borders，也不把「未用 27.1 SDK」一律写成留白。
- [AppleInsider，2026-10-06](https://appleinsider.com/articles/26/10/06/developers-can-now-submit-iphone-duo-apps-hope-for-approved-in-time)：确认已可提交、Xcode 27.1、Device Hub，以及 2027 年 4 月起需要 Duo 截图。未描述内屏留白。不把审核快慢或「某个 App 已适配」写进页面。

未点名任何日常 App 已适配或未适配。价格、尺寸与发售日期未改。

# 2026-10-15：美国保外维修费与 AppleCare+ 计划价格

核查时间：2026-10-15 02:01 UTC。只写入能对上苹果维修页估价接口和美国商店标价的美元金额。香港与中国大陆的保外价格仍不写具体数字；港陆对比页保持「另行核对」。

苹果维修页 <https://support.apple.com/iphone/repair> 的估价仍由 `/ols/api/pricing/products/services/pricing-estimate?locale=en-us&parent_tag_id=TAG_1754518739895` 提供。iPhone Duo（`TAG_1789624549749`）在美国 `pricing_type=OOW` 下的条目是：

- Cover layer damage：$49
- Back glass damage：$199
- Battery service：$229
- Rear camera damage：$229
- Outer display damage：$379
- Outer display and back glass damage：$509
- Inner display damage：$999
- Other damage：$1,499

同一接口 `pricing_type=AC%2B` 的 iPhone Duo 条目是：

- Battery service：$0
- Cover layer damage：$19
- Back glass damage：$29
- Outer display damage：$29
- Inner display damage：$99
- Other accidental damage：$99
- Theft or loss：$149

2026-10-05 记录里的「Front display damage」已不在当前接口中。29 美元金额未变，标签改为「Outer display damage」。购买指南因此改用外屏，不再写正面屏幕。其余已上线的 AppleCare+ 事故费金额未改。电池服务 0 美元这次写入正文；维修页 AppleCare 说明称容量低于 80% 时更换电池不另收费。页面仍称这些是预估服务费，检修后才确定最终金额。

AppleCare+ 计划价格来自美国商店，不是维修页：

- `SHPG3LL/A`：AppleCare+ with Theft and Loss for iPhone Duo，每月 19.99 美元，持续至取消。
- `SHPH3LL/A`：同上，每年 199.99 美元，持续至取消。
- `SHN23LL/A`：同上，商店标价 399.00 美元，不是按月或按年价格。商品页没有写明这段一次性价格覆盖两年还是其他固定期限，因此正文只写一次性价格，不写年限。

媒体核对（金额与上述接口一致；计划价格与商店一致）：

- [MacRumors，2026-10-14](https://www.macrumors.com/2026/10/14/iphone-duo-repair-fees/)：保外八项与接口一致；AppleCare+ 事故费含电池 0 美元，并把 29 美元写成 outer display。计划价格写每月 19.99、每年 199.99 或一次付清 399 美元。
- [MacRumors，2026-10-14](https://www.macrumors.com/2026/10/14/iphone-duo-cover-layer-and-battery-fees/)：无 AppleCare+ 时覆盖层 49 美元、电池 229 美元。
- [9to5Mac，2026-10-14](https://9to5mac.com/2026/10/14/heres-how-much-iphone-duo-costs-to-repair-out-of-warranty/)：保外八项与接口一致，并注明授权服务商可自定费用。
- [The Verge，2026-10-14](https://www.theverge.com/tech/1011245/iphone-duo-repair-costs-applecare)：保外列表与接口一致；计划价格写每月 19.99、每年 199.99 或一次 399 美元。
- [PhoneArena，2026-10-14](https://www.phonearena.com/news/foldable-iphone-repairs-are-confirmed-to-reach-up-to-1499_id184065)：保外列表与接口一致。文中把 399 美元写成两年固定计划；苹果商品页未写年限，正文不采用这一说法。

规格页没有「保外价格尚未公布」这句，本次不改。设备售价、尺寸与发售日期未改。

# 2026-10-22：首发日到店库存与 iOS 27.2 上的 Apple Pencil

核查时间：2026-10-22 02:00 UTC。到店购买写入上市时间、购买指南和港陆对比。首页「发布了就能立刻买到吗」没有写到店购买，这次不另加一段。Apple Pencil 只改首页「能否替代手机和平板」里的那一句，以及规格页 FAQ。发布新闻页仍保留发布当时「今年稍后」的说法。购买指南里关于手写要再等等的那一句不在这次范围内。价格、保修费、内屏留白和电池容量未改。

到店库存。10 月 21 日，苹果发言人向 MacRumors 表示：“Apple Stores will have limited iPhone Duo available for walk-in customers.” 苹果预计，这些有限库存会在 10 月 23 日周五很快售罄。苹果没有公布台数。

- 首发日有限到店库存：美国、澳大利亚、奥地利、比利时、加拿大、墨西哥、德国、荷兰、新加坡、西班牙、瑞典、瑞士、土耳其、英国，以及意大利的部分门店。苹果没有点名意大利的哪些店。
- 澳门：只在首发日接受未预约到店购买，库存有限。
- 首发日不提供到店购买，需先在苹果网站预约取货：法国、中国大陆、香港、印度、日本、马来西亚、韩国、台湾、泰国、阿联酋。
- 苹果网站仍请顾客 10 月 24 日再查看取货预约，因此 10 月 23 日当天未必能完成预约。
- AppleInsider 称，美国新订单的送达预计仍是 2027 年 1 月 25 日。10 月 16 日的八种配置快照表不改，只补上 10 月 21 日报道里这句话。
- 10 月 17 日「部分门店员工被告知很可能没有现货、范围不清、苹果尚未证实」已从正文和更正说明里换掉。

10 月 20 日，苹果日本与韩国的 iPhone 页面有横幅。日文和韩文的上市时间、购买指南引用原文：

- 日文页面：「しばらくの期間、お近くのApple Storeでは、最新のiPhone Duoと iPhone 18 Pro Maxを予約せずに購入することはできません。」
- 韩文页面：「iPhone Duo 및 iPhone 18 Pro Max는 현재 Apple Store에서 현장 구매를 할 수 없습니다.」

来源：

- [MacRumors，2026-10-21，到店库存](https://www.macrumors.com/2026/10/21/apple-stores-limited-iphone-duo-for-walk-in/)：声明原文、国家与地区名单、网站仍请 10 月 24 日再查看取货预约。正文把声明归于苹果，经由 MacRumors 引述。
- [AppleInsider，2026-10-21，到店库存](https://appleinsider.com/articles/26/10/21/there-will-be-extremely-limited-iphone-duo-stock-in-store-on-friday)：同一则声明，并称新订单仍显示 2027 年 1 月 25 日。文中写明 MacRumors 首先报道了这则声明。国家名单以 MacRumors 对苹果说明的转述为准，不把 AppleInsider 没有列出的国家算成它的报道。

Apple Pencil。iOS 27.2 的候选发布版于 10 月 19 日释出。Creative Strategies 分析师 Max Weinbach 的上手测试发现，USB-C Apple Pencil 可在 iPhone Duo 的内屏和外屏上使用。这不是苹果的正式宣布。MacRumors 称公开版预计在接下来一周推出，因此正文写成 10 月底前后。苹果原先的说法仍是 2026 年稍后。首发随附的 iOS 在 27.2 正式发布前不包含这项支持。没有 Apple Pencil Pro 的依据。

来源：

- [MacRumors，2026-10-21，Pencil](https://www.macrumors.com/2026/10/21/iphone-duo-apple-pencil-support-ios-27-2/)：Weinbach 指出支持随 iOS 27.2 到来；他安装 10 月 19 日的 RC 后，USB-C 款可在内外屏上书写、标注和滚动；公开版预计下周发布。
- [AppleInsider，2026-10-21，Pencil](https://appleinsider.com/articles/26/10/21/apple-pencil-support-arrives-on-iphone-duo-with-ios-272)：苹果原来说 2026 年结束前支持；USB-C Pencil 可用于内外屏；引用 Weinbach 10 月 21 日的帖，RC 于周一释出。

# 2026-10-22：购买指南与发布新闻里的 Pencil 旧句

核查时间：2026-10-22 02:15 UTC。上一节写明，当时没有改购买指南里「手写要再等等」的那一句，发布新闻页也保留了「今年稍后」。这两处现在与首页、规格页对齐：iOS 27.2 候选发布版已在 Max Weinbach 的上手测试中支持 USB-C Apple Pencil，内外屏都可以用，不是苹果宣布；正式版预计 10 月底前后；首发随附的 iOS 在 27.2 发布前不包含这项支持。

规格页里「苹果原先说 2026 年稍后」保留，因为后面已经接上 27.2。`docs/evidence/` 与 `docs/MULTILINGUAL-ENGLISH-BASELINE-2026-09-13.json` 是当时的页面快照，不改。上面登记表里苹果 9 月 9 日新闻稿的「今年稍后」仍指新闻稿原文，不是现在的页面结论。

# 2026-10-23：App Store 的 “Made for iPhone Duo” 标签

核查时间：2026-10-23 02:00 UTC。只在首页「能否替代手机和平板」和购买指南「笔记或平板用途」已有的 SDK 三档说明之后加一句。到店库存、Apple Pencil、保修费、价格、尺寸和已有三档措辞未改。

MacRumors 在 2026-10-22 引述苹果新闻稿：

- App Store 会给符合 “Made for iPhone Duo” 的 App 加标签。要为 iPhone Duo 优化，开发者需要用 iOS 27.1 SDK 或更新版本构建。正文因此写成：该标签用于以 iOS 27.1 SDK 或更新版本构建、并为 Duo 优化的 App。
- 苹果点出超过 50 款已经或即将为 iPhone Duo 完全优化的第三方 App。正文只举 Netflix、Prime Video、Zoom 和 Slack。同一篇还提到 MLB、Lyft 以及其他应用，页面不逐一列出。
- 苹果称，未来几周 Microsoft Word 和 Outlook 会推出 “desktop-class experience”。正文写成桌面级体验，不另写功能细节。
- 这两篇也重述了 iOS 26 / 27 / 27.1 SDK 的显示差别。正文不改已有三档说明，也不采用评论区的 black bar 说法。

来源：

- [MacRumors，2026-10-22，标签](https://www.macrumors.com/2026/10/22/made-for-iphone-duo-app-store-label/)：苹果说 App Store 会标注 “Made for iPhone Duo”；为 Duo 优化需要用 iOS 27.1 SDK 或更新版本构建。
- [MacRumors，2026-10-22，App 名单](https://www.macrumors.com/2026/10/22/apple-highlights-iphone-duo-apps/)：超过 50 款已经或即将优化；点名 Netflix、Prime Video、MLB、Zoom、Slack、Lyft 等；Word 与 Outlook 将在未来几周提供 desktop-class experience。

# 2026-10-24：取货预约重新开放，以及 10 月 23 日上市改为过去时

核查时间：2026-10-24 02:00 UTC。只替换各页里“苹果网站仍请 10 月 24 日再查看取货预约”这句当前说明，以及仍把 10 月 23 日首发写成尚未发生的句子。10 月 21 日到店购买的原话、国家与地区名单、iOS 27.2 候选版上的 Apple Pencil、App Store 的 “Made for iPhone Duo” 标签都不改写。10 月 16 日预购当天“页面当时请顾客 10 月 24 日再查看”的经过保留，那是当天发生的事，不是现在的指引。不写入美国每名顾客限购两台。

取货预约。10 月 23 日，MacRumors 抽查苹果在线商店：

- 澳大利亚、中国、日本、韩国的取货预约已经重新开放。各种配置都只有很少或没有可预约时段。正文把 MacRumors 写的 China 记为中国大陆，不把它套到香港。
- 美国、加拿大、英国、新加坡的商店当时仍显示请在 10 月 24 日（星期六）再查看。报道预计，预约会随着各地进入星期六而开放。正文只写当时的预计，不写这些地方已经开放。
- 时段非常少，读者可能需要刷新订单页。
- 美国新订单的送达报价仍是 2027 年 1 月 25 日。同一天较早的 MacRumors 购买指南也把预购开始后约 30 分钟内推到的日期写成 1 月 25 日；恢复预约的报道则写成 1 月下旬。正文沿用本站已有的 1 月 25 日报价，并写明它当时仍是这个日期。
- 香港的取货预约状态两篇都没有单独报道，正文写为不能确认。

上市日。10 月 23 日当天的 MacRumors 购买指南写明 iPhone Duo 于当天正式上市，首批预购正在送达。首页摘要、上市时间页的 summary，以及仍用将来时写 10 月 23 日首发的句子，改为：iPhone Duo 已于 10 月 23 日上市，首批预购订单已经送达。10 月 30 日的后续 28 个市场仍是尚未到来的日期，不改成过去时。

来源：

- [MacRumors，2026-10-23 13:16 PDT，取货预约恢复](https://www.macrumors.com/2026/10/23/iphone-duo-apple-store-pickup-resuming/)：澳、中、日、韩重新开放且时段极少；美、加、英、新加坡仍显示 10 月 24 日再查看，并预计随各地进入星期六而开放；送达预计仍在 1 月下旬。
- [MacRumors，2026-10-23 04:27 PDT，当天哪里能买](https://www.macrumors.com/2026/10/23/iphone-duo-apple-store-pickup-available-today/)：当天正式上市，首批预购正在送达；预购开始后约 30 分钟内美国新订单被推到 2027 年 1 月 25 日。文中的到店库存和美国限购两台不写入本轮正文。

# 2026-10-27：iOS 27.2 已正式发布

核查时间：2026-10-27 02:00 UTC。只改首页、发布新闻、规格页和购买指南里仍把 iOS 27.2 写成候选发布版、或写成预计 10 月底前后推出的当前句子。上面 2026-10-22 与 2026-10-24 两节保留，它们记录的是当时的来源和当时的页面结论，不回写。标题没有这句过时说法，不改。规格页和购买指南的 title、description、summary 没有这句，不改。发布新闻的 description 与 summary 本身写着候选版，只替换那一句；页面的 meta description 用的是 summary。路由、robots、sitemap 文件不改。改过的 mdx 把 reviewedAt 改为 2026-10-27T02:00:00Z，页面的 dateModified 会跟着这一个字段变。

iOS 27.2 已于 2026 年 10 月 26 日正式发布。MacRumors 引述 Apple 单独给出的 iPhone Duo 发布说明，原文是：“iPhone Duo gets support for Apple Pencil, as well as Edge Light to illuminate your face during video calls.” Apple 只写了 “Apple Pencil”，没有写型号。正文因此同时写下 Edge Light，不把任何 Pencil 型号写成苹果已经确认。同一篇写明，可以在 Settings > General > Software Update 通过空中下载安装。

USB-C 款能在内屏和外屏上使用，仍只来自 Max Weinbach 对 10 月 19 日候选发布版的上手测试，不是这次正式发布说明，也不把它升级成正式版已经复测。Apple Pencil Pro 仍未确认。首发随附的 iOS 不包含这项支持，这句话改为过去时。

来源：

- [MacRumors，2026-10-26，iOS 27.2 发布](https://www.macrumors.com/2026/10/26/apple-releases-ios-27-2/)：发布日期、上面这句 iPhone Duo 发布说明原文，以及 Settings > General > Software Update。本站没有另开 Apple 的发布说明原页。文中的 Siri 语言、Apple TV 档案和其他非 Duo 手写功能不写入正文。
- [MacRumors，2026-10-21，Pencil](https://www.macrumors.com/2026/10/21/iphone-duo-apple-pencil-support-ios-27-2/) 与 [AppleInsider，2026-10-21](https://appleinsider.com/articles/26/10/21/apple-pencil-support-arrives-on-iphone-duo-with-ios-272)：仍只支撑 Weinbach 在候选发布版上的 USB-C 上手测试，不支撑型号或 Pencil Pro。

# 2026-11-03：Ternus 对 Reuters 的供货与退货表态，以及 Display Zoom

核查时间：2026-11-03 02:00 UTC。购买指南与上市时间页的 title、headline、description、summary 不改。新闻 `iphone-duo-announced*` 不改。价格、模拟器、路由和组件结构不改。

供货。2026 年 11 月 2 日财报后，Apple CEO John Ternus 接受 Reuters 采访。MacRumors 与 9to5Mac 转述的原话是：“Duo is constrained as of today. The ramp is going well, and we’re working hard to get it to as many customers as quickly as possible, but at this point, we’re not able to predict when supply and demand will be in balance.” 正文只把这句放在引号里，不改写成 Apple 承诺会改善或会补货。当天新订单，MacRumors 仍写 1 月，9to5Mac 仍写 1 月下旬，并写明自 10 月 16 日预购售罄后一直如此。Apple 9 月季度营收为创纪录的 $114.5 billion（1145 亿美元）。Duo 销量不在该季度业绩里，因为 Duo 在季度结束后才开售。不写同比增幅、股价、内存成本、UBS 89 天，也不写 Gurman 原先的 11 月发售计划。AppleInsider 这篇打不开，不引用。

内屏。同一采访里，Ternus 说 “a very small percentage” 的机器被退回。9to5Mac 写道：“Apple is replacing those units with new models.” 不把这个比例换算成数字。这句话加在购买指南已有的 10 月 26 日声明和 10 月 30 日备忘之后。截至 2026 年 10 月 30 日 Apple 称没有召回、官网暂无面向公众的维修计划，这两句保持为截至该日的陈述，不改写。

Display Zoom。MacRumors 2026 年 11 月 2 日报道：开机设置的 Appearance 页可选 Default、Medium、Large；与其他 iPhone 不同，设置里没有事后再改的 Display Zoom。MacRumors 确认 iOS 27.2 上仍缺失，并已联系 Apple，截至报道未获回应。正文写成媒体报道的现象，并提醒开机时选好文字大小，不写成 Apple 确认的限制。论坛用户转述客服“只能抹掉重设”的说法不写入。放在购买指南「下单前」清单末尾，不并进内屏裂纹那段。

首页 “When can you get one?” 卡片写入上面这句供货原话，以及 1 月 / 1 月下旬的区分；卡片是纯文本，来源链接放在购买指南和上市时间页。首页 “Another 28 markets follow on October 30” 改为过去时 “followed”。上市时间页里仍用现在时转述 9 月 9 日新闻稿日程的句子这次不改。

来源：

- [MacRumors，2026-11-02，供货](https://www.macrumors.com/2026/11/02/iphone-duo-shortages-no-end/)：Ternus 对 Reuters 的供货原话；“a very small percentage” 被退回且 Apple 提供更换；当天订单交期在 1 月；9 月季度营收纪录 $114.5 billion，Duo 销量不在该季度。
- [9to5Mac，2026-11-02，供货与内屏](https://9to5mac.com/2026/11/02/john-ternus-addresses-iphone-duo-supply-constraints-display-issue/)：同一原话；交期仍是 1 月下旬，自 10 月 16 日预购售罄后未变；“Apple is replacing those units with new models.”
- [MacRumors，2026-11-02，Display Zoom](https://www.macrumors.com/2026/11/02/iphone-duo-missing-display-zoom-option/)：Appearance 的 Default / Medium / Large；设置中没有 Display Zoom；iOS 27.2 上仍缺失；已联系 Apple，截至报道未回应。

# 2026-11-04：iOS 27.3 开发者测试版的 Reachability，以及 10 月 30 日第二批改为过去时

核查时间：2026-11-04 02:00 UTC。购买指南与上市时间页的 title、headline、description、summary 不改。新闻 `iphone-duo-announced*` 不改。价格、模拟器、路由和组件结构不改。没有在真机上打开 iOS 27.3。

Reachability。2026 年 11 月 3 日，MacRumors 报道 iOS 27.3 beta 把 Reachability 扩展到 iPhone Duo：合上时，在左边缘向左短滑，或在右边缘向右短滑，外屏内容向左或向右平移，让那一侧更容易用拇指够到。路径是 Settings > Accessibility > Touch > Reachability，更新后默认开启。9to5Mac 称这是当天发布的开发者测试版 beta 1；与其他 iPhone 纵向下移不同，Duo 是横向。11 月 5 日首个公开测试版与 11 月 19 日公开测试版 beta 2 的来源见下方 11 月 22 日记录。正文放在购买指南「合上之后 / 触及键盘」一段之后，写明尚未进入正式版，且本站未在真机核实。不写成已经解决外屏单手问题。9to5Mac 的路径少了 Touch（Settings ⇾ Accessibility ⇾ Reachability），页面采用 MacRumors 的完整路径，不把两种写法并成已核实的菜单。规格页只有 Safari 外屏宽度和方向锁定，没有单手使用说明，不加。体验页的外屏文字是音乐和桌面一瞥，不是单手使用，不加。首批评测抱怨外屏过宽、Apple 当时说会在后续更新加入，这两句不写入正文，避免读成这个问题已经被解决。

10 月 30 日。上市时间页里、页面自己叙述第二批 28 个市场的将来或现在时，改为与首页一致的过去时。9 月 9 日新闻稿对 10 月 16 日预购和 10 月 23 日首发的转述保持原句。里程碑表格的日期格子不改。不补充这 28 个市场已经开售之外的新事实。

来源：

- [MacRumors，2026-11-03，Reachability](https://www.macrumors.com/2026/11/03/iphone-duo-reachability-ios-27-3/)：iOS 27.3 beta；外屏左右平移；Settings > Accessibility > Touch > Reachability；更新后默认开启；合上后左缘向左短滑或右缘向右短滑。
- [9to5Mac，2026-11-03，Reachability](https://9to5mac.com/2026/11/03/ios-27-3-introduces-new-iphone-duo-feature-for-one-handed-use/)：beta 1 于 11 月 3 日发布；横向，不同于其他 iPhone 的纵向下移；路径写法少了 Touch。
- [Apple 新闻稿，2026-09-09](https://www.apple.com/newsroom/2026/09/apple-unveils-iphone-duo/)：当时的日程原文仍是 “will be available in 28 other countries and regions beginning Friday, October 30.” 上市时间页只改自己的叙述时态，不回写这句原文。

# 2026-11-22：美英官网交期、优化 App、iOS 27.3 公测、自助维修与美国以旧换新

- 11 月 22 日北京时间约 10:13–10:16，观察包记录 Apple 配置页核查，未下单。[美国 256GB](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked)与[美国 1TB](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-1tb-star-white-unlocked)均为星白色无锁版、邮编 10001，免费标准配送为 2026 年 12 月 23 日至 2027 年 1 月 5 日，标价分别为 US$1,999 和 US$2,599。[英国 256GB](https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white)为星白色、邮编 SW1A 1AA，免费快递与 £7 的中午前配送均为 2026 年 12 月 22 日至 2027 年 1 月 5 日，起价 £1,999。两地所查门店分别为 Apple West 14th Street 与 Apple Brompton Road，各地最近的 12 家店当日均未显示可取货。英国 11 月 21 日曾显示 Apple Brompton Road 当日可取，11 月 22 日已变为不可取。各配置、邮编和取货日期以 Apple 商店当时显示为准。10 月 16 日的 1 月 25 日报价、11 月 2 日报道、11 月中旬媒体窗口和 11 月 21 日美国窗口均为历史记录。
- 11 月 16 日 [Greg Joswiak 原帖](https://x.com/gregjoz/status/2122393925080252469)称超过 20 万款 App 已为 iPhone Duo 优化，一周多翻倍。[MacRumors](https://www.macrumors.com/2026/11/16/apple-says-200k-apps-optimized-for-iphone-duo/)、[9to5Mac](https://9to5mac.com/2026/11/16/iphone-duo-now-has-twice-as-many-optimized-apps-as-it-did-10-days-ago/)与 [AppleInsider](https://appleinsider.com/articles/26/11/16/app-store-hits-200000-app-milestone-for-iphone-duo-support)转述。计数包含已适配的现有 App。Word 已优化，Outlook 状态未经确认。
- iOS 27.3 首个公开测试版于 11 月 5 日发布。[MacRumors](https://www.macrumors.com/2026/11/05/ios-27-3-public-beta/)、[9to5Mac](https://9to5mac.com/2026/11/05/apple-releases-first-ios-27-3-public-beta-with-redesigned-health-app-and-more/)。前置摄像头解锁与合盖锁定先进入 [11 月 16 日开发者 beta 2](https://www.macrumors.com/2026/11/16/ios-27-3-beta-2-everything-new/)，另见 [MacRumors 功能介绍](https://www.macrumors.com/2026/11/16/iphone-duo-face-unlock/)、[上手](https://www.macrumors.com/2026/11/16/iphone-duo-face-unlock-hands-on/)与 [9to5Mac](https://9to5mac.com/2026/11/16/ios-27-3-adds-new-face-unlock-feature-for-iphone-duo/)。两项功能已进入 11 月 19 日公开测试版 beta 2。[MacRumors](https://www.macrumors.com/2026/11/19/ios-27-3-public-beta-2/)、[9to5Mac](https://9to5mac.com/2026/11/19/apple-releases-ios-27-3-public-beta-2-heres-whats-new/)。MacRumors 对 12 月的预期属于媒体判断，Apple 未公布正式版日期。
- 11 月 18 日观察包核对 [Self Service Repair Store](https://selfservicerepair.com/en_US/home) 的 iPhone Duo 目录，slug 为 `iphone-duo`，目录时间为 `2026-11-17T13:37:50.877071Z`，型号 ID FPZKLK 与 [Apple 维修手册](https://support.apple.com/en-us/127682)一致。[Apple 支持页](https://support.apple.com/self-service-repair)说明保外自助维修条件。[MacRumors](https://www.macrumors.com/2026/11/17/apple-now-sells-iphone-duo-repair-parts/)报道美国、加拿大和欧洲开售，另见 [9to5Mac](https://9to5mac.com/2026/11/17/apple-now-selling-iphone-duo-replacement-parts-and-tools/)与 [AppleInsider](https://appleinsider.com/articles/26/11/17/you-can-use-apples-self-repair-program-for-iphone-duo-now)。零件实时售价未确认，正文费用仍采用 [Apple 维修服务预估](https://support.apple.com/iphone/repair)。
- 11 月 13 日观察包在 [Apple 美国 Trade In](https://www.apple.com/shop/trade-in)确认 Galaxy Z Fold7 最高 $410。新增六款三星折叠机型，其余五款最高金额来自 [MacRumors 11 月 12 日报道](https://www.macrumors.com/2026/11/12/apple-adds-samsung-foldables-to-trade-in-program/)，实际估值取决于成色。

# 2026-11-24：美英 Apple 官网交期复核（PR #30 历史记录）

这是随 PR #30 发布的上一轮交期窗口，已由 11 月 26 日的核对取代。

- 2026 年 11 月 24 日 10:08:34（Asia/Shanghai），在 Apple 第一方官方配置页核对配送选项和默认店取货状态。核对时未登录、未加购物袋、未结账或下单。以下报价直接来自这次 Apple 配置页核对；追踪网站和开发 bot 观察包均未作为此次证据。
- 美国邮编 10001：[星白色 256GB 无锁版](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked) US$1,999.00，[星白色 1TB 无锁版](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-1tb-star-white-unlocked) US$2,599.00。两档均选择 “Connect to any carrier later”。摘要、固定栏和配送选项显示同一免费标准配送窗口，仍为 2026 年 12 月 23 日至 2027 年 1 月 5 日。两小时配送不可用，两档在默认店 Apple West 14th Street 均无法取货。
- 英国邮编 SW1A 1AA：[星白色 256GB](https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white) £1,999.00。固定栏显示免费配送，配送选项为免费快递或 £7.00 的中午前配送，两者均为 2026 年 12 月 23 日至 2027 年 1 月 6 日。默认店 Apple Brompton Road 无法取货。
- 取货仅核对上述两家默认店。本次英国窗口取代 11 月 22 日的 2026 年 12 月 22 日至 2027 年 1 月 5 日；此前的窗口和附近 12 家门店记录均为 11 月 22 日历史快照。两国窗口均跨年，属于估计，下单前以 Apple 商店对相应配置和邮编的实时显示为准。

# 2026-11-26：美英 Apple 官网交期与门店取货快照（PR #31 历史记录）

这是随 PR #31 发布的上一轮交期窗口，已被 11 月 28 日的核对取代。

- 核对时间为 2026 年 11 月 26 日约 10:00–10:08（Asia/Shanghai），未下单。协调人目视确认了美英 256GB 的配送选项和英国的门店取货列表。美国 1TB、美国门店取货和英国配置页固定栏采用 IphoneDuo开发 当日对 Apple 官网的核对结果。
- 美国邮编 10001：[星白色 256GB 无锁版](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked)标价 US$1,999.00。配送选项仅显示免费 Standard Delivery，预计 2026 年 12 月 29 日至 2027 年 1 月 7 日。[星白色 1TB 无锁版](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-1tb-star-white-unlocked)标价 US$2,599.00。据 IphoneDuo开发，1TB 的免费标准配送窗口与 256GB 一致，所查配置的摘要、固定栏与配送选项一致，仅标点不同。两小时配送不可用。
- 英国邮编 SW1A 1AA：[星白色 256GB](https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white)标价 £1,999.00。免费 Express Delivery 与 £7.00 的 Pre-Noon Delivery 同为 2026 年 12 月 30 日至 2027 年 1 月 8 日。
- 据 IphoneDuo开发 11 月 26 日在 Apple 官网核对，所查美国配置在 Apple West 14th Street 无法取货。邮编 10001 与默认邮编 10014 显示的附近 12 家门店均为 “Currently unavailable”。
- 英国 SW1A 1AA 的星白色 256GB 取货列表中，Apple Covent Garden（1.09 mi）、Apple Battersea（1.34 mi）、Apple Brent Cross（6.31 mi）和 Apple Bluewater（18.2 mi）显示 “Available Today” 和 “In-Store Pickup”。最近的 Apple Brompton Road（0.83 mi），以及 Apple Regent Street（0.91 mi）和 Apple White City（3.44 mi），均显示 “Currently unavailable”。据 IphoneDuo开发 同次核对，配置页固定栏显示 “Pick up Today at Apple Battersea”。
- 两国配送窗口均跨年。交期与取货是所列配置、邮编在核对时的快照。下单前请按自己的配置和邮编在 Apple 商店重新确认。

# 2026-11-28：美英 Apple 官网交期与门店取货快照（PR #32 历史记录）

这是随 PR #32 发布的上一轮交期窗口，已被 11 月 29 日的核对取代。

- 核对时间为 2026 年 11 月 28 日（02:09 UTC / 10:09 Asia/Shanghai），未下单。交期与取货数据结合了协调人对 Apple 官方配置页和取货浮层截图的目视确认，以及 IphoneDuo开发 当日对 Apple 官网的核对结果。11 月 27 日的检查（英国曾出现 31 Dec – 11 Jan）从未发布上线，不作为站上已发布历史窗口，也不作为本次现行报价。
- 美国邮编 10001：[星白色 256GB 无锁版](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked)标价 US$1,999.00；[星白色 1TB 无锁版](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-1tb-star-white-unlocked)标价 US$2,599.00。协调人目视确认两档配置的 Delivery Options 截图：浮层均仅显示 Standard Delivery 一行，为 `Dec 30 – Jan 8, Free`（即 2026 年 12 月 30 日至 2027 年 1 月 8 日）。两小时配送不可用；本次仅核对上述两档配置，未核对所有容量与配色。
- 美国取货（以邮编 10001 为准）：协调人目视确认浮层标题 `Not available today at 12 nearest stores.`；256GB 配置页固定栏显示 `Unavailable at Apple World Trade Center`，1TB 配置页固定栏显示 `Unavailable at Apple West 14th Street`。截图中目视确认均显示 `Currently unavailable` 的门店包括：邮编 10001 下的 Apple West 14th Street、Apple Grand Central、Apple SoHo、Apple Fifth Avenue；256GB 默认浮层邮编 10007 下的 Apple World Trade Center、Apple SoHo、Apple West 14th Street；1TB 默认浮层邮编 10014 下的 Apple West 14th Street、Apple SoHo、Apple World Trade Center。截图未看全全部 12 家门店；其余附近门店按 IphoneDuo开发 11 月 28 日对 Apple 官网的核对，所查配置在所列附近 12 家门店均为 `Currently unavailable`。
- 英国邮编 SW1A 1AA：[星白色 256GB](https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white)标价 £1,999.00。协调人目视确认 Delivery Options 截图：浮层仅显示 Express Delivery 一行，`5 Jan – 12 Jan, Free`（即 2027 年 1 月 5 日至 1 月 12 日）；配置页固定栏同为 `5 Jan – 12 Jan Free`，且 `Unavailable at Apple Brompton Road`。Pre-Noon Delivery（£7）不在本次选项中，不再作为当前可选方式。
- 英国取货（以邮编 SW1A 1AA、星白色 256GB 为准）：协调人目视确认浮层标题 `Not available today at 12 nearest stores.`，以及 Apple Brompton Road、Apple Regent Street、Apple Covent Garden、Apple Battersea、Apple White City、Apple Watford、Apple Bluewater、Apple Lakeside 均为 `Currently unavailable`；配置页固定栏为 `Unavailable at Apple Brompton Road`。按 IphoneDuo开发 11 月 28 日对 Apple 官网的核对，Apple Brent Cross、Apple Stratford City、Apple Bentall Centre 与 Apple Bromley 也不可取（其中 Bromley 在 more-stores 截图顶部被裁，状态未由协调人独立看清）。上述门店包含 11 月 26 日曾显示 Available Today 的 Covent Garden、Battersea、Brent Cross 与 Bluewater。默认邮编 SW1X 9LF 浮层同样标示 12 家门店不可取，其中协调人已目视确认 Apple Brompton Road、Apple Regent Street、Apple Battersea、Apple Covent Garden 为 `Currently unavailable`。more-stores 截图底部提示 `Similar models available: No iPhone Duo models are available for pickup today`，仅记录当次所查快照，不作为全英国或全部配置的普遍取货结论。
- 美国窗口跨年，英国窗口全部落在 2027 年 1 月。交期与取货仅为所列配置、邮编在核对时的快照，不保证持续有货或年内送达；下单前请按自己的配置和邮编在 Apple 商店重新确认。

# 2026-12-23：/stock 与首页改用 12 月中旬的媒体报道（没有重新核对 Apple 官网）

- 美国门店：[Android Headlines](https://www.androidheadlines.com/2026/12/iphone-duo-is-now-in-stock-at-almost-every-us-apple-store.html) 引用 PickupChecker。文中总数有 266 和 268 两个说法（共 269 家），页面写“至少 266 家”。12 月 9 日分型号：256GB 星白 241、512GB 星白 245、256GB 夜空 32、512GB 夜空 45。
- 美国交期：[TUAW，2026-12-18](https://www.tuaw.com/2026/12/18/apple-announces-christmas-2026-order-deadlines-for-holiday-delivery)，12 月 22 日至 28 日。
- 英国：[Macworld](https://www.macworld.com/article/2629813/iphone-duo-folding-design-guide-problems-price-specs.html) 12 月 15 日核对，256GB 星白，12 月 18 日至 22 日送达，Lakeside 次日可取。
- 到店现货：[Macfolio，2026-12-11](https://macfolio.com/news/apple-ramps-up-iphone-duo-marketing-as-in-store-stock-arrives-ef88eb87) 引用 9to5Mac。
- 香港与中国大陆仍是本站 12 月 6 日的核对结果。

# 2026-12-01（10:11–10:23 北京时间 / 02:11–02:23 UTC）：/stock 页面四地 Apple 官网交期与取货核对（PR #36 历史记录）

- 核对时间：2026-12-01 10:11–10:23 Asia/Shanghai（02:11–02:23 UTC；纽约当地仍为 2026-11-30 21:11–21:23 EST；伦敦为 2026-12-01 02:11–02:23 GMT）。只读核对 Apple 官方配置页、固定栏、Delivery Options 浮层及取货浮层截图；未登录、未加购物袋、未下单。
- 美国（强制邮编 10001）：仅核对星白色无锁版 [256GB](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked)（$1,999.00）与 [1TB](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-1tb-star-white-unlocked)（$2,599.00），未核对其他容量或配色。两档配置 Delivery Options 均仅显示 Standard Delivery `Dec 15 – Dec 22`（免费，推断 2026 年；默认浮层邮编 10014 同窗口），固定栏无 2 小时达、显示 `Unavailable at Apple West 14th Street`。两档取货浮层标题均为 `Not available today at 12 nearest stores.`；目视确认 `Currently unavailable` 的门店含 West 14th Street（0.66 mi）、Grand Central（1.35）、SoHo（1.77）、Fifth Avenue、World Trade Center（2.72）、Williamsburg（3.29）、Downtown Brooklyn（4.66）、American Dream（5.29）、Queens Center（7.09）、Bay Plaza（12.07）（10001 截图中 Fifth Avenue 与 WTC 之间两家店未完全看清，10014 默认列表显示 Upper West Side 与 Upper East Side 亦为 Currently unavailable；浮层标题确认附近 12 家均不可取）。Similar models 提示 “No iPhone Duo models are available for pickup today at nearby Apple Stores. Please check back later.”。美国窗口较 00:58–01:04 快照（Dec 31 – Jan 11）提前约 16 天并包含圣诞节前日期，但仍属估计而非承诺；本次仅覆盖 10001 最近 12 家门店与 2 档配置，不覆盖 PR #35 的 57 店 / 8 配置历史扫描。
- 英国（强制邮编 SW1A 1AA）：仅核对星白色 [256GB](https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white)（£1,999.00）。Delivery Options 显示 Express Delivery `6 Jan – 13 Jan`（免费）、Pre-Noon Delivery `6 Jan – 13 Jan`（£7.00）、Sunday Delivery `10 Jan – 17 Jan`（免费），推断 2027 年 1 月（默认邮编 SW1X 9LF 同选项）；固定栏仅显示免费 `6 Jan – 13 Jan`。较上一轮 5 Jan – 12 Jan 推迟 1 天，仍在节后 / 1 月初。SW1A 1AA 取货浮层标题 `Not available today at 12 nearest stores.`，目视确认不可取门店含 Brompton Road（0.83 mi）、Regent Street（0.91）、Covent Garden（1.09）、Battersea（1.34）、White City（3.44）、Brent Cross（6.31）、Stratford City（6.51）、Bromley（9.59，店名顶部被裁、位置为 Bromley）、Watford（15.17）、Bluewater（18.2）、Lakeside（18.3）；Stratford City 与 Bromley 之间一家门店在中/下截图中未完整看清，不补写店名，标题已覆盖全部 12 家不可取。Similar models 提示附近门店当日无可取 iPhone Duo 机型。本次仅覆盖 SW1A 1AA 最近 12 家门店，不替代 11 月 30 日 16:59 GMT 的 29 店 / 8 配置历史扫描。
- 香港（仅 256GB 星白色）：配置页 <https://www.apple.com/hk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white>（HK$17,499；`/en/` 路径会 404）。送货时间未变，仍为 `31/12/2026 – 08/01/2027 Free`。搜索 Central 后，全部 6 家门店均显示 `Available Today`（香港当地 2026-12-01）：ifc mall（0.69 km）、Canton Road（2.34 km）、Causeway Bay（3.26 km）、Festival Walk（6.27 km）、apm Hong Kong（8.05 km）、New Town Plaza（11.43 km）。256GB 夜空色与 512GB 星白色本轮未复查，保留于 01:03 HKT 补货记录；当前市场表仅 256GB 星白色记为 6/6，其余记为 `not checked`。
- 中国大陆（仅 256GB 星光白色）：配置页 <https://www.apple.com.cn/shop/buy-iphone/iphone-duo/mk2m4ch/a>（RMB 15,999）。选择「北京 / 北京 / 东城区」后，仅显示 `标准送货 2026/12/30 – 2027/01/07 免费`（亦在圣诞节后），固定栏显示今日可在 Apple 王府井取货、送达东城区、`不提供 3 小时快送服务`。取货浮层全部 9 家门店均显示 `今天可取货`（当地 2026-12-01）：三里屯（1.79 km）、王府井（2.41 km，北京市东城区王府井大街 138 号北京 apm）、华贸购物中心（4.17 km）、西单大悦城（5.61 km）、朝阳大悦城（7.05 km）、北京荟聚（17.96 km）、天津大悦城（108.6 km）、天津恒隆广场（110.33 km）、天津万象城（114.44 km），共北京 6 家 + 天津 3 家。清空省份下拉框仅触发「请填写此必填字段。」错误，右侧保留了前次选定城市的日期窗口，本轮未独立复见无城市时的「4-5 周」状态；页面保留 01:01 核对的 `4-5 周` 描述与上海/北京/深圳 26 店中 20 家可取（256GB 星光白色）结果，本次 9 店仅作为有时标说明的北京周边补充，其余 7 个配置本轮未复查，市场表记为 `not checked`、历史结论保留在 01:01 补货记录。

# 2026-12-01（00:58–01:04 北京时间 / 11 月 30 日 16:58–17:04 UTC）：/stock 页面四地 Apple 官网交期与取货核对（PR #35 历史记录）

- 核对时间：2026-11-30 16:58–17:04 UTC（北京、香港 12 月 1 日 00:58–01:04；伦敦 11 月 30 日 16:58；纽约 11 月 30 日 11:58 EST）。只读：打开 Apple 配置页后，在页面内重复该页自身同源的 `/shop/fulfillment-messages` 请求，逐一查询全部 8 个零件号与下列邮编；未登录、未加购物袋、未下单。美英交期、上海黄浦区取货列表、香港 Central 取货列表另在 Apple 可见浮层中目视核对一致。原始结果见 `docs/evidence/stock-2026-12-01/apple-store-check.json`。
- 美国：8 个配置（256GB–2TB，星白色/夜空色，无锁版）在 10001 均为 `Standard Delivery: Dec 31 – Jan 11 (Free)`，无其他配送选项；90001、60601、99501 抽查 256GB 与 2TB 星白色窗口相同。取货：10001、90001、60601、94103 各 12 家，98101 共 9 家，合计 57 家门店 8 个配置全部 `Currently unavailable`，含前两次曾显示 Available Today 的 Fifth Avenue。
- 英国：8 个配置在 SW1A 1AA 均为 Express Delivery `5 Jan – 12 Jan`（免费）、Pre-Noon Delivery `5 Jan – 12 Jan`（£7.00，11 月 28–30 日曾消失后重新出现）、Sunday Delivery `10 Jan – 17 Jan`（免费，首次记录）；M1 1AE 同窗口但无 Pre-Noon。未输入邮编时显示 `Dispatched: 4-5 weeks`。取货：SW1A 1AA、M1 1AE、EH1 1YZ 共 29 家不重复门店，8 个配置全部不可取。
- 中国大陆：8 个配置交期均为 `4-5 周`，`标准送货 发货之后的 4 个工作日内 免费`，固定栏 `不提供 3 小时快送服务`。取货仅 256GB 星光白色（MK2M4CH/A）显示 `今天可取货`：上海黄浦区 12 家中 8 家（浦东、静安、五角场、七宝、苏州、无锡恒隆广场、天一广场、杭州万象城；香港广场、南京东路、上海环贸 iapm、环球港为 `暂无供应`）；北京朝阳区 9 家中 8 家（三里屯除外）；深圳福田区 5 家中 4 家（前海壹方城除外）；合计 26 家中 20 家。其余 7 个配置 26 家全部不可取。北京时间约 01:01，“今天”指 12 月 1 日。
- 香港：8 个配置交期均为 `Standard Shipping 31/12/2026 – 08/01/2027 Free`。全部 6 家 Apple Store（ifc mall、Canton Road、Causeway Bay、Festival Walk、apm Hong Kong、New Town Plaza）对 256GB 星白色（MK2D4ZA/A）、256GB 夜空色（MK2E4ZA/A）、512GB 星白色（MK2F4ZA/A）显示 `Available Today`；512GB 夜空色与 1TB、2TB 六家均不可取。这是本站首次核对香港取货。
- 未核对：运营商、Best Buy、京东/天猫等第三方渠道的现货与交期；到店未预约购买（walk-in）。页面写明 not checked，不引用 10 月中旬以后没有的数据。
- 补货记录（/stock restock log）的 11 月 21–30 日行来自本文件 2026-11-22 至 2026-11-30 各节已发布的核对；10 月 16、23、24 日行来自对应 MacRumors 报道。“持续时长”只写前后两次核对能证明的范围，例如 Fifth Avenue 256GB 星白色在纽约 11 月 28 日、29 日 21:1x 两次核对可取，11 月 30 日 11:58 不可取。

# 2026-12-06（10:09–10:22 北京时间 / 02:09–02:22 UTC）：/stock 四地 Apple 官网取货与交期复核（/stock 当前来源）

- **核对时间与时区**：2026-12-06 10:09:25–10:22:21 Asia/Shanghai（02:09:25–02:22:21 UTC；纽约当地仍为 2026-12-05 21:09:25–21:22:21 EST；伦敦为 2026-12-06 02:09:25–02:22:21 GMT；香港与北京为 2026-12-06）。只读访问五份 Apple 官方配置页，未登录、未加购物袋或结账，未覆盖未列出的配色、容量或运营商版本。四地线上交期与 12 月 5 日已发布快照一致，仍为 2026-12-22（距 12 月 6 日核对日为 16 天；仅作苹果估计，非节前送达承诺）。不虚构 12 月 4 日已发布历史行，12 月 5 日及 12 月 1 日 00:58–01:04、10:11–10:23 历史行均保留。
- **美国（强制邮编 10001）**：仅核对星白色无锁版 [256GB](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked)（$1,999.00）与 [1TB](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-1tb-star-white-unlocked)（$2,599.00）。两档 Delivery Options 均仅显示 `Express Delivery | Tue, Dec 22 | Free`（无 Standard Delivery 区间、无 Pre-Noon、无 2 小时达；256GB 默认邮编 10014 同为 `Tue, Dec 22`；年份未印出，推断为 2026-12-22）。门店取货以强制定位于 10001 的完整浮层为准（不采用仅显示 “Pick up Tomorrow at Apple West 14th Street” 的 256GB 固定栏或 “Pick up Tomorrow at Apple SoHo” 的 1TB 固定栏；无 “Similar models” 模块）：
  - **256GB 星白色**：`Available Today`（纽约当地 2026-12-05，不是北京时间 12 月 6 日库存）仅 Apple Fifth Avenue（1/12）；`Available Tomorrow`（纽约当地 2026-12-06）共 9 家（West 14th Street、Grand Central、SoHo、Upper West Side、Upper East Side、Williamsburg、Downtown Brooklyn、Queens Center、The Mall at Bay Plaza）；`Available Mon Dec 7`（年份未印出，推断为 2026-12-07）1 家（American Dream）；`Currently unavailable` 仅 1 家（World Trade Center）。
  - **1TB 星白色**：`Available Today`（纽约当地 2026-12-05）在 Apple Fifth Avenue **独立核见有货**（1/12，因此撤回此前“从未在核对中见过 1TB/2TB Available Today”的旧表述；本次未核对 2TB）；`Available Tomorrow` 共 6 家（Grand Central、SoHo、Upper West Side、Downtown Brooklyn、Queens Center、The Mall at Bay Plaza）；`Currently unavailable` 共 5 家（West 14th Street、Upper East Side、World Trade Center、Williamsburg、American Dream）。
- **英国（强制邮编 SW1A 1AA）**：仅核对星白色 [256GB](https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white)（£1,999.00）。默认邮编 SW1X 9LF 与强制 SW1A 1AA 的 Delivery Options 均完全一致：`Express Delivery | Tue 22 Dec | Free`、`Pre-Noon Delivery | Tue 22 Dec | £7.00`、`Saturday Delivery | Tue 22 Dec | Free`、`Sunday Delivery | Tue 22 Dec | Free`（Saturday/Sunday 行按页面原样引述 `Tue 22 Dec`，不改写为周末日历日期；年份未印出，推断为 2026-12-22）。SW1A 1AA 取货浮层全部 12 家门店（Brompton Road、Regent Street、Covent Garden、Battersea、White City、Brent Cross、Stratford City、Bentall Centre、Bromley、Watford、Bluewater、Lakeside）均为 `Currently unavailable`（伦敦当地 2026-12-06）；“Similar models” 显示附近门店今日无 iPhone Duo 可取，不作为本 SKU 结论。
- **香港（仅 256GB 星白色）**：<https://www.apple.com/hk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white>（`/hk/` 路径可正常打开，未 404；HK$17,499；页面写明 “Limit of two iPhone Duo per customer.” 与 “eSIM Only.”）。送货时间为 `Tue 22/12/2026 — Free`（年份已印出）。搜索 Central 后全部 6 家门店（ifc mall、Canton Road、Causeway Bay、Festival Walk、apm Hong Kong、New Town Plaza）均为 `Available Today`（香港当地 2026-12-06；以浮层为准，不采用未点名门店的固定栏）；其余 7 档未复查。
- **中国大陆（仅 256GB 星光白色）**：<https://www.apple.com.cn/shop/buy-iphone/iphone-duo/mk2m4ch/a>（RMB 15,999；限购 2 部；仅支持 eSIM 且需营业厅核验激活）。确认「北京 / 北京 / 东城区」后，送货选项仅显示 `标准送货 周二 2026/12/22 免费`（年份已印出），固定栏显示 `不提供 3 小时快送服务`。本次未见「4-5 周」字样（不据此宣称 Apple 官方已撤回该说法）。北京周边 9 店浮层（以浮层为准，不采用仅列王府井的固定栏；当地 2026-12-06）：`今天可取货` 5 家（王府井、西单大悦城、北京荟聚、天津恒隆广场、天津万象城），`暂无供应` 4 家（三里屯、华贸购物中心、朝阳大悦城、天津大悦城）。本轮未搜索上海或深圳，12 月 1 日 01:01 的 20/26 扫描仅保留于历史补货日志。

# 2026-12-05（10:13–10:23 北京时间 / 02:13–02:23 UTC）：/stock 四地 Apple 官网交期复核、400,000+ 适配应用与维修零件短缺更新（/stock 历史交期与取货记录；400,000+ 与维修段仍有效）

- **核对时间与时区**：2026-12-05 10:13:09–10:23:44 Asia/Shanghai（02:13:09–02:23:44 UTC；纽约当地仍为 2026-12-04 21:13:09–21:23:44 EST；伦敦为 2026-12-05 02:13:09–02:23:44 GMT；香港与北京为 2026-12-05）。只读访问五份 Apple 官方配置页，未登录、未加购物袋或结账，未覆盖未列出的配色、容量或运营商版本。本次不采用任何 12 月 4 日未发布核对或旧日取货列表作为现行事实，也不虚构 12 月 4 日已发布历史行；12 月 1 日 00:58–01:04 与 10:11–10:23 两节均保留为历史记录。从核对日 2026-12-05 起算至四地最早线上送达日 2026-12-22 均为 **17 天**（仅作苹果估计，非节前送达承诺）。
- **美国（强制邮编 10001）**：仅核对星白色无锁版 [256GB](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked)（$1,999.00）与 [1TB](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-1tb-star-white-unlocked)（$2,599.00）。两档 Delivery Options 均仅显示 `Express Delivery | Tue, Dec 22 | Free`（无 Standard Delivery 区间、无 Pre-Noon、无 2 小时达；默认邮编 10014 同为 `Tue, Dec 22`；年份未印出，推断为 2026-12-22）。门店取货以强制定位于 10001 的完整浮层为准（不采用仅显示 “Pick up Tomorrow at Apple SoHo” 的固定栏；此前弹窗自动填充 10012 后重设为 10001）：
  - **256GB 星白色**：`Available Today`（纽约当地 2026-12-04，不是北京时间 12 月 5 日库存）仅 Apple Fifth Avenue（1/12）；`Available Tomorrow`（纽约当地 2026-12-05）共 10 家（Grand Central、SoHo、Upper West Side、Upper East Side、World Trade Center、Williamsburg、Downtown Brooklyn、American Dream、Queens Center、The Mall at Bay Plaza）；`Currently unavailable` 1 家（West 14th Street）。
  - **1TB 星白色**：`Available Today` 为 0 家；`Available Tomorrow` 共 7 家（Grand Central、SoHo、Upper West Side、World Trade Center、Downtown Brooklyn、American Dream、The Mall at Bay Plaza）；`Currently unavailable` 共 5 家（West 14th Street、Fifth Avenue、Upper East Side、Williamsburg、Queens Center）。
- **英国（强制邮编 SW1A 1AA）**：仅核对星白色 [256GB](https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white)（£1,999.00）。默认邮编 SW1X 9LF 与强制 SW1A 1AA 的 Delivery Options 均完全一致：`Express Delivery | Tue 22 Dec | Free`、`Pre-Noon Delivery | Tue 22 Dec | £7.00`、`Saturday Delivery | Tue 22 Dec | Free`、`Sunday Delivery | Tue 22 Dec | Free`（Saturday/Sunday 行按页面原样引述 `Tue 22 Dec`，不改写为周末日历日期；年份未印出，推断为 2026-12-22）。SW1A 1AA 取货浮层全部 12 家门店（Brompton Road、Regent Street、Covent Garden、Battersea、White City、Brent Cross、Stratford City、Bentall Centre、Bromley、Watford、Bluewater、Lakeside）均为 `Currently unavailable`（伦敦当地 2026-12-05）；底部 “Similar models” 的 `256GB Night Sky Available at 1 store` 不属于本 256GB 星白色 SKU。
- **香港（仅 256GB 星白色）**：<https://www.apple.com/hk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white>（无 `/en/` 的 `/hk/` 路径可正常打开，未 404；HK$17,499；页面写明 “Limit of two iPhone Duo per customer.” 与 “eSIM Only.”）。送货时间为 `Tue 22/12/2026 — Free`（年份已印出）。搜索 Central 后全部 6 家门店（ifc mall、Canton Road、Causeway Bay、Festival Walk、apm Hong Kong、New Town Plaza）均为 `Available Today`（香港当地 2026-12-05）；其余 7 档未复查。
- **中国大陆（仅 256GB 星光白色）**：<https://www.apple.com.cn/shop/buy-iphone/iphone-duo/mk2m4ch/a>（RMB 15,999；限购 2 部；仅支持 eSIM 且需营业厅核验激活）。自动定位及重设为「北京 / 北京 / 东城区」后，送货选项仅显示 `标准送货 周二 2026/12/22 免费`（年份已印出），固定栏显示 `不提供 3 小时快送服务`。本次未见「4-5 周」状态（清空省份仅触发「请填写此必填字段。」校验错误并残留旧的标准送货行，不作为无城市交期估计）。北京周边 9 店浮层（以浮层为准，不采用仅列王府井的固定栏；当地 2026-12-05）：`今天可取货` 5 家（王府井、西单大悦城、北京荟聚、天津恒隆广场、天津万象城），`暂无供应` 4 家（三里屯、华贸购物中心、朝阳大悦城、天津大悦城）。本轮未搜索上海或深圳，12 月 1 日 01:01 的 20/26 扫描仅保留于历史补货日志。
- **已优化应用达到 400,000+**：据 [MacRumors，2026-12-03](https://www.macrumors.com/2026/12/03/400k-apps-optimized-for-iphone-duo/)（18:03 PST）与 [AppleInsider，2026-12-04](https://appleinsider.com/articles/26/12/04/number-of-iphone-duo-optimized-apps-doubles-again-in-two-weeks)，Apple 营销主管 Greg Joswiak 表示已有超过 40 万款（400,000+）以 iOS 27.1 SDK 或更新版本构建、可铺满内外屏的 App 为 iPhone Duo 优化，较 11 月 16 日的 200,000+ 在两周多内翻倍（非 Apple 新闻室发布）。首页 FAQ 与各语言 `buying-guide*.mdx` 保留 11 月 16 日 20 万款与 SDK 26 / 27 / 27.1 阶梯作为历史与背景，不点名具体应用或游戏、不写热门应用已全部适配、不写入 Duo 2 传闻。
- **维修零件短缺与当前“修或换”顺序**：2026 年 12 月 2 日，Bloomberg 经 [MacRumors](https://www.macrumors.com/2026/12/02/iphone-duo-repair-parts-shortage/) 与 [9to5Mac](https://9to5mac.com/2026/12/02/iphone-duo-repairs-shortages-cracked-screens/) 报道称，Apple 向零售店发出内部备忘，说明 iPhone Duo 维修零件存在短缺，预计将“很快”（“soon”）解决，但未公布日期；当前指引为优先在有零件时尝试零件维修（内屏开裂仍需更换带铰链的内屏组件及两块电池），缺件时提供专用替换机（dedicated replacement device），仍无货且有库存时提供全新零售机，均无货则订购替换机并让顾客等待（已有部分顾客排队等候）。[PhoneArena，2026-12-02](https://www.phonearena.com/news/apple-is-swapping-cracked-iphone-duos-again-as-repair-parts-run-short_id185320) 独立确认 Apple 拒绝了 Bloomberg 的置评请求（非 Apple 新闻室发布）；[AppleInsider，2026-12-02](https://appleinsider.com/articles/26/12/02/iphone-duo-display-shortages-are-expected-likely-not-related-to-display-cracking) 提示 12 月零件紧张属新品发售后常见周期，尚无证据确认是由裂屏潮引发。各语言 `buying-guide*.mdx` 维修段保留 10 月 26 日官方表态及 11 月 28–29 日售后实践变化作为历史记录，补充上述 12 月 2 日现行处理顺序，并提示读者向 AppleCare 或门店确认具体处理、费用与等待时间；不写入大规模裂屏潮、单日约 100 台传闻、第三方零件价目或任何节前送达/免费换机承诺，也不将 `/stock` 改为维修新闻页。

# 2026-11-30：美英 Apple 官网交期与取货核对（10:13–10:23 北京时间，PR #34 历史记录）

- 2026 年 11 月 30 日约 10:13–10:23（Asia/Shanghai；纽约当地仍为 11 月 29 日 21:13–21:23 EST，伦敦当地已是 11 月 30 日）只读核对三份 Apple 官网配置页，未下单。美英交期与 11 月 29 日已发布窗口相同：美国 10001 的星白色无锁版 256GB 和 1TB 仅免费 Standard Delivery（Dec 31, 2026 – Jan 11, 2027），无两小时配送；英国 SW1A 1AA 的星白色 256GB 仅免费 Express Delivery（5 Jan 2027 – 12 Jan 2027），无 Pre-Noon 选项。
- 美国 10001 星白色无锁版 256GB：仅 Apple Fifth Avenue（1.8 mi）显示 `Available Today`，与固定栏 `Pick up Today at Apple Fifth Avenue` 一致。这里的 Today 指纽约当地 11 月 29 日晚间，不是北京时间 11 月 30 日，也不是纽约 11 月 30 日的复查。其余 11 家均为 `Currently unavailable`，含 Apple Downtown Brooklyn 与 Apple The Mall at Bay Plaza；此次列表没有 `Available Tomorrow`，取代 11 月 29 日已发布快照。浮层脚部仍为 `Delivers: Dec 31 – Jan 11`。
- 美国同邮编的星白色无锁版 1TB：固定栏 `Unavailable at Apple West 14th Street`，附近 12 家均为 `Currently unavailable`，含 Fifth Avenue。Similar models 的 Fifth Avenue `Available Today` 只指类似机型。英国 SW1A 1AA 星白色 256GB：固定栏 `Unavailable at Apple Brompton Road`，附近 12 家均不可取，Similar models 也未显示附近门店当天可取；不代表全英国。仅记录指定邮编和配置，取货变化很快；下单前按自己的邮编和配置在 Apple 商店重新确认。

# 2026-11-29：美英 Apple 官网交期、按容量区分的取货快照与 MacRumors 维修报道（上一次已发布，PR #33；交期与取货为历史记录）

- 官网配置页核查时间为 2026 年 11 月 29 日约 10:12–10:21（Asia/Shanghai；对应 02:12 UTC），未下单。交期与取货数据来自 IphoneDuo开发 当日在 Apple 官方配置页的独立核查，以及协调人对截图的目视确认。11 月 27 日未发布的核对（英国曾见 31 Dec – 11 Jan）与 PR #32（11 月 28 日窗口：美国 Dec 30 – Jan 8、美英最近 12 家全不可取）及更早窗口均为非现行历史或未发布核对，不再作为当前报价。
- 美国邮编 10001：[星白色 256GB 无锁版](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white-unlocked)标价 $1,999.00；[星白色 1TB 无锁版](https://www.apple.com/shop/buy-iphone/iphone-duo/7.6-inch-display-1tb-star-white-unlocked)标价 $2,599.00。协调人目视确认两档配置的 Delivery Options 浮层均仅显示 Standard Delivery 一行：`Dec 31 – Jan 11, Free`（即 2026 年 12 月 31 日至 2027 年 1 月 11 日）。256GB 顶栏同为 `Dec 31 – Jan 11 (Free)` 且 `Unavailable for 2-hr delivery`；1TB 履约/固定栏为 `Dec 31 – Jan 11 — Free`，`Unavailable at Apple West 14th Street`。两小时配送不可用；未核对所有容量与配色。
- 美国 256GB 取货（邮编 10001，星白色 256GB 无锁版）：协调人目视确认配置页固定栏为 `Pick up Today at Apple Fifth Avenue`（与浮层一致，并非 Grand Central），浮层脚部交期为 `Delivers: Dec 31 – Jan 11`。协调人目视确认 Apple Fifth Avenue（1.8 mi）显示 `Available Today`，Apple The Mall at Bay Plaza（12.07 mi, Bronx）显示 `Available Tomorrow`；Apple West 14th Street（0.66 mi）、Apple Grand Central（1.35 mi）、Apple SoHo（1.77 mi）、Apple Upper West Side（1.99 mi）、Apple Upper East Side（2.55 mi）、Apple World Trade Center（2.72 mi）、Apple Williamsburg（3.29 mi）、Apple American Dream（5.29 mi, East Rutherford, NJ）和 Apple Queens Center（7.09 mi, Elmhurst）均为 `Currently unavailable`（Grand Central 并非固定栏门店，American Dream 并非 Available Mon Nov 30）。截图中 Apple Downtown Brooklyn（4.66 mi）仅见裁切的 “Apple Downtown” 而状态未完整显示，因此其 `Available Tomorrow` 归因为 IphoneDuo开发 的官方核查，而非协调人独立目视确认。
- 美国 1TB 取货（同一邮编 10001，星白色 1TB 无锁版）：协调人目视确认浮层标题 `Not available today at 12 nearest stores.`、固定栏 `Unavailable at Apple West 14th Street`，以及附近 12 家门店全部显示 `Currently unavailable`：West 14th Street、Grand Central、SoHo、Fifth Avenue（1.8 mi）、Upper West Side、Upper East Side、World Trade Center、Williamsburg、Downtown Brooklyn（4.66 mi）、American Dream、Queens Center、The Mall at Bay Plaza（12.07 mi）。浮层底部 Similar models 提示的 “Available at 1 store” 仅指类似机型，不代表本 1TB 配置可取货；发布以邮编 10001 为准，不使用默认邮编 10014 浮层。
- 英国邮编 SW1A 1AA：[星白色 256GB](https://www.apple.com/uk/shop/buy-iphone/iphone-duo/7.6-inch-display-256gb-star-white)标价 £1,999.00。协调人目视确认 Delivery Options 浮层仅显示 Express Delivery 一行：`5 Jan – 12 Jan, Free`（即 2027 年 1 月 5 日至 2027 年 1 月 12 日）；顶栏为 `5 Jan – 12 Jan (Free)` 且 `Unavailable at Apple Brompton Road`。Pre-Noon Delivery（£7）不在本次选项中。协调人目视确认取货浮层标题为 `Not available today at 12 nearest stores.`，全部 12 家门店均为 `Currently unavailable`：Brompton Road（0.83 mi）、Regent Street（0.91 mi）、Covent Garden（1.09 mi）、Battersea（1.34 mi）、White City（3.44 mi）、Brent Cross（6.31 mi）、Stratford City（6.51 mi）、Bentall Centre（9.36 mi, Kingston upon Thames）、Bromley（9.59 mi）、Watford（15.17 mi）、Bluewater（18.2 mi, Greenhithe）、Lakeside（18.3 mi, Grays）。Similar models 提示 “No iPhone Duo models are available for pickup today at nearby Apple Store locations. Please check back later.”，仅记录此次邮编 SW1A 1AA 快照（不使用默认邮编 SW1X 9LF），不作全英国普遍结论。
- 两国窗口均跨入或落在 2027 年 1 月（美国 Dec 31, 2026 – Jan 11, 2027，英国 5 Jan – 12 Jan 2027），不承诺年内或节前送达；门店取货因容量而异且变化迅速，下单前请按自己的配置和邮编在 Apple 商店重新确认。
- 内屏开裂售后实践报道：[MacRumors，2026-11-28](https://www.macrumors.com/2026/11/28/apple-now-repairs-iphone-duo-cracked-screen/)（Joe Rossignol，2026 年 11 月 28 日下午 3:50 PST，标题 “Apple Now Aims to Repair Rather Than Replace iPhone Duos With Cracked Screens”）。该报道属于售后实践变化报道，不是 Apple 新闻室声明或新的发言人原话；10 月 26 日 Apple “contact AppleCare for a replacement” 保留作历史记录。报道称 Apple 最初采取整机更换，如今零售店和授权服务商可订购零件，并建议技师对内屏开裂先尝试零件维修，整机更换不再是默认方式；文章引述论坛/Reddit 用户反馈，维修似乎是更换内屏、带铰链的内屏组件，以及两块电池。持有 AppleCare+ 的用户仍可能选择 Express Replacement，但需按已公布的意外损坏费用（美国为 $99）执行；Apple 仍未确认原因，也仍无召回。正文不引用第三方零件价格，也不改动 Self Service Repair 段落已有的官方维修服务估价。
