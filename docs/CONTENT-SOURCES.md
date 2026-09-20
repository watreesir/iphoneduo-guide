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
| [Apple 中国大陆商店](https://www.apple.com.cn/shop/buy-iphone/iphone-duo) | 同容量分别 RMB 15,999 / 17,999 / 21,499 / 26,499；当地 20:00 预购 | 价格页与共享数据 `product.prices` |

价格是当地商店显示的基础标价，不是汇率换算、折抵后价格、租赁价格或所有人的最终结账总额。美国销售税、购买资格及各地条款须另看商店。

## 发布后报道与冲突处理

- [9to5Mac 发布后报道，9 月 9 日 10:57 PT](https://9to5mac.com/2026/09/09/apple-unveils-foldable-iphone-duo/)：交叉核实名称、日期、Pencil 的推出时点和 Split View；用于新闻的媒体背景。
- [9to5Mac 当日新闻汇总](https://9to5mac.com/2026/09/09/apple-event-news-hub-iphone-duo-iphone-18-pro/)：用于发现发布后的专题与官方视频入口，不能把汇总页初始发稿时间当成每条消息的时间。
- [AP 发布会报道](https://apnews.com/article/apple-foldable-iphone-ternus-fd35312e6d894d5f3b055b3d62f22cd2)：确认产品发布，但文中预购段落混合多个机型，不能将其他 iPhone 的 9 月安排套给 Duo。Duo 日期采用苹果明确的 10 月 16 日、23 日。
- 9 月 8 日的 9to5Mac 预测、发布前的 MacRumors 文章、仍写“expected”的报道不作为正式售价或规格依据。
- 搜索中出现过不同屏幕尺寸与发售说法，均回到苹果对应产品页校对。媒体的更新时间不等于其正文已全面更正。
- 本轮没有可靠依据支持“最低端折叠型号”、Duo Pro/Ultra 阵容、评测评分或无折痕等结论，未加入这些说法。

## 视频与图片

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

- **印度及其他未列入价格表的市场**：苹果将印度列入首批市场，但本站尚未像美、英、港、国行那样独立读取到稳定的当地官方价目，因此不刊登卢比或其他换算价。
- **RAM、mAh、长期折叠寿命、Camera Control**：已读取的官方规格未给出可采用数值；Camera Control 未出现在本站使用的 Duo 规格表中，故保持未知。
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
