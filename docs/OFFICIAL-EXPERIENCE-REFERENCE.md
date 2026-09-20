# Apple iPhone Duo 展示参考

## 2026-09-12：接入原版展示资源

在浏览器核对参考站并读取其公开集成脚本后，确认其使用 Apple 产品页相同
的 Lotus 模块与姿态名称。本轮已下载 Apple 的桌面、移动场景清单及递归
依赖，共 218 个文件，约 24 MB，包含原始设备几何、材质、灯光、屏幕内容、
壁纸几何和动画状态。逐文件原始 URL、大小、SHA-256 保存在
`public/experience/viewer/assets/source-manifest.json`。

`/experience` 现在默认显示七姿态导览。范围滑块仍为 0–1，初值 1/3，
在闭合、初始姿态、展开三个原始状态之间混合；七姿态及自由旋转使用原始
状态与相机。原版 Wipe 和 WallpaperRenderer 保留，创作时才替换屏幕纹理。
素材创作与影片导出也已切换到该渲染器。独立可操作 OS 保留在“打开手机”
入口，仍使用旧模型，不能将两者的准确度说明混用。

渲染器隔离在同源 iframe 内，资源由本站加载，不嵌入参考站页面，不请求
其域名或 Apple 服务器。只修改模块入口（避免执行 Apple 页面及统计初始化）
和绘图缓冲保留选项（用于真实视频导出）。详见
`public/experience/viewer/SOURCES.md`。公开可下载不代表再分发许可；本站保留
来源与独立身份说明，不宣称 Apple 授权。

已通过实际画面检查及自动化：滑块驱动真实铰链位置、七姿态生成不同画面、
自由拖动旋转、移动场景、WebGL 失败回退、素材导入和视频下载解码。
这比参数化近似模型更接近参考，但不将同资源等同于所有设备逐像素一致。

以下为 2026-09-10 的历史核查记录，当时尚未下载设备模型。

核查日期：2026-09-10。用途：校准本站 3D 体验的默认画面、界面位置和姿态说明。

本轮读取了 [Apple 产品页](https://www.apple.com/iphone-duo/)、页面实际引用的图片、公开页面脚本及纹理清单。图片经过本地目视检查。CUA 两次尝试均没有可用浏览器，因此本轮没有实际拖动官网控件，也没有重新验证动画时序；不能把下述静态素材或源码观察写成真机实测。

## 默认锁屏与其他模式要分清

| 参考 | 实际观察 | 官方图片 |
| --- | --- | --- |
| 展示初始画面 / 外屏锁屏 | 米白色沙丘在前，褐色群山在中景，天空为浅蓝至暖白；大号、高而窄的浅色 9:41，日期在其上方；右下方竖排手电筒和相机，底部有横条。 | [display，1440 × 760](https://www.apple.com/v/iphone-duo/a/images/overview/product-viewer/display__bx48n0ntsgvm_large.jpg) |
| Foldable 的静态回退图 | 白底 Mail，左侧收件箱，右侧打开邮件，蓝色选中项。这张图不是动态锁屏壁纸。 | [foldable，1440 × 760](https://www.apple.com/v/iphone-duo/a/images/overview/product-viewer/foldable__iybtpzlhgj6u_large.jpg) |
| 展开横屏 | 左侧带照片的 Preview 文档，右侧白底 Siri，中央分隔；部分工具位于屏幕侧边。 | [landscape，1440 × 760](https://www.apple.com/v/iphone-duo/a/images/overview/product-viewer/landscape__f7x2oe1oxemy_large.jpg) |
| 展开竖屏 | 上方固定视频，下方 Messages；输入框和对话气泡可见。 | [portrait，1440 × 760](https://www.apple.com/v/iphone-duo/a/images/overview/product-viewer/portrait__15lry9l2g8ye_large.jpg) |
| Closed 模式 | 显示洋红色专辑背景的 Music，右侧竖排控件，底部播放器；不能把它误认为初始锁屏。 | [closed，1440 × 760](https://www.apple.com/v/iphone-duo/a/images/overview/product-viewer/closed__3le61imm1w2e_large.jpg) |
| Seated 模式 | 上半屏播放影视内容，下半屏黑底播放控制。 | [laptop，1440 × 760](https://www.apple.com/v/iphone-duo/a/images/overview/product-viewer/laptop__c7kl6vmsqd6q_large.jpg) |
| Standing 模式 | 外屏横向显示浅底日历，蓝色日期、红色月份与大数字，手机呈帐篷形态。 | [tent，1440 × 760](https://www.apple.com/v/iphone-duo/a/images/overview/product-viewer/tent__68ysumotbs2m_large.jpg) |

上述展示使用 9:41、April 1 等固定演示内容，不说明真机日期或系统时钟行为。当前素材也不足以确认完整主屏幕图标排列、解锁手势、所有 App 内部行为或逐帧开合阈值。

## 公开页面里的交互依据

页面源码提供 Foldable、Landscape、Portrait、Closed、Seated、Standing 和 Durability 姿态入口，以及前后切换按钮。开合控件是范围 0–1、初值 0.333 的 range input，端点对应闭合和展开。Foldable 的无障碍描述明确说动态展示在内外屏保留沙漠景观和时间；其静态回退图则是 Mail，因此两个画面不能混用。

[页面实际加载的主脚本](https://www.apple.com/v/iphone-duo/a/built/scripts/overview/main.built.js) 包含 WallpaperRenderer、WallpaperCamera、独立远近沙丘层及屏幕 UI 合成。源码依据支持“官网壁纸随姿态变化的分层场景”，不支持把它描述成一张固定 JPG，也不能据此声称我们已复刻其动画。

## 已找到并保存的官方壁纸图片

找到的不是从产品照片裁出的背景，而是官网渲染器实际使用的独立图像层。原始 AVIF 已按原字节保存至 `public/experience/wallpaper/`，未下载 USDZ 或设备模型几何。

发现链路：产品页的 viewer 配置 → [公开 JSON 场景清单](https://www.apple.com/v/iphone-duo/a/static/scenes/iPhoneDuo_US_L_avif.lsd) → [壁纸纹理清单](https://www.apple.com/v/iphone-duo/a/static/uploads/dIFKSKvliUSYOBw/MszYeqEKDgnBqxc/CRqwzvoYesuhNwK/wallpaper-shader-assets.lsd)和[锁屏 UI 清单](https://www.apple.com/v/iphone-duo/a/static/uploads/dIFKSKvliUSYOBw/MszYeqEKDgnBqxc/CRqwzvoYesuhNwK/wallpaper-ui-plates-assets.lsd)。清单及下列图片均直接通过公开 HTTPS 地址成功读取。

| 层 / 本地文件名 | 实际像素 | 文件大小 | 官方原始文件 |
| --- | --- | --- | --- |
| 天空 `sky_3k_cropped-wallpaper_png.avif` | 500 × 185 | 62,875 B | [Apple AVIF](https://www.apple.com/v/iphone-duo/a/static/uploads/dIFKSKvliUSYOBw/MszYeqEKDgnBqxc/CRqwzvoYesuhNwK/sky_3k_cropped-wallpaper_png.avif) |
| 群山 `hills_5k_cropped-wallpaper_png.avif` | 747 × 137 | 103,178 B | [Apple AVIF](https://www.apple.com/v/iphone-duo/a/static/uploads/dIFKSKvliUSYOBw/MszYeqEKDgnBqxc/CRqwzvoYesuhNwK/hills_5k_cropped-wallpaper_png.avif) |
| 远处沙丘 `dune_far_3k_cropped-wallpaper_png.avif` | 397 × 75 | 26,898 B | [Apple AVIF](https://www.apple.com/v/iphone-duo/a/static/uploads/dIFKSKvliUSYOBw/MszYeqEKDgnBqxc/CRqwzvoYesuhNwK/dune_far_3k_cropped-wallpaper_png.avif) |
| 前景沙丘 `dune_close_3k_cropped-wallpaper_png.avif` | 747 × 398 | 406,821 B | [Apple AVIF](https://www.apple.com/v/iphone-duo/a/static/uploads/dIFKSKvliUSYOBw/MszYeqEKDgnBqxc/CRqwzvoYesuhNwK/dune_close_3k_cropped-wallpaper_png.avif) |
| 内屏锁屏 UI `lockscreen_ui_inner-wallpaper_png.avif` | 2048 × 1441 | 112,805 B | [Apple AVIF](https://www.apple.com/v/iphone-duo/a/static/uploads/dIFKSKvliUSYOBw/MszYeqEKDgnBqxc/CRqwzvoYesuhNwK/lockscreen_ui_inner-wallpaper_png.avif) |
| 外屏锁屏 UI `lockscreen_ui_outer-wallpaper_png.avif` | 1398 × 2034 | 162,124 B | [Apple AVIF](https://www.apple.com/v/iphone-duo/a/static/uploads/dIFKSKvliUSYOBw/MszYeqEKDgnBqxc/CRqwzvoYesuhNwK/lockscreen_ui_outer-wallpaper_png.avif) |

文件名里的 3k / 5k 不是当前下载文件的像素尺寸；上表来自实际文件元数据。UI 图层包含日期、时间和图标，本身没有沙漠背景。

## 合成方法与准确度边界

从后到前的层序是：天空 → 群山 → 远处沙丘 → 前景沙丘 → 锁屏 UI。CSS 可以采用同一个 `position: relative; overflow: hidden` 容器，把各层设为绝对定位；但这些图片并不是已经抠出完整山脊与沙丘轮廓的透明贴纸。不要让每层都单独 `cover`，否则群山和狭窄远沙丘会被拉伸。

若做二维版本，应使用同一虚拟画布坐标、等比缩放各图片，先按外屏锁屏参考校准天空、山脊和前景交界，再整体裁切为内外屏比例。尚未验证的定位百分比不在这里写成精确常量。官网使用 3D 壁纸网格、相机姿态和颜色查找表，所以简单 CSS 图层只能复用相同的官方图像，不能保证不同开合角度下的裁切、视差和色彩与官网逐像素一致。

AVIF 解码要保留辅助 alpha。部分图片使用 identity GBR 声明，但本机 ffmpeg 把主视频流报告为 `yuv444p`；直接转换会出现假性的粉绿偏色。按声明将三个存储平面解释为 G/B/R，并合入第二个灰度 alpha 流后，可得到正常的米色沙丘。不能以错误的临时转换图校色。

第二版集成时，四张壁纸图层已解码为同目录、同文件名的 `.png`，保留原尺寸、RGBA 像素和嵌入 ICC 色彩配置，没有重绘、生成或修改原始 AVIF。PNG 与解码像素逐字节核对，近沙丘与先前目视确认的参考解码一致。文件分别为 70,603、121,586、29,223、464,376 字节（天空、群山、远沙丘、近沙丘）。

进一步核查显示，辅助 alpha 的实际范围依次为 244–255、238–255、245–255、245–255，几乎全不透明；Pillow 原生 AVIF 解码与 FFmpeg 分流解码结果一致。因此不能把浏览器显示矩形边界归因于“丢失透明通道”，也不能说改成 PNG 就能恢复山脊轮廓。官网脚本把群山、远沙丘和近沙丘分别应用到独立网格，部分层另有曲线和颜色 LUT。轮廓依赖几何或着色器是据此作出的判断，尚未逐帧复验。本站如使用 CSS 遮罩或裁切，应记录为近似合成，不称为官方图像自带的透明轮廓。

## 归属与使用记录

素材来源为 Apple 官网 iPhone Duo 产品展示。保留上述原始链接及文件名，页面应说明官方图像来源和本站独立模拟的身份。本轮没有发现或确认允许任意再分发的许可，公开可下载不应被写成授权声明。本站交互、布局和近似行为也不能被标为 Apple 官方模拟器或完整 iOS。

研究临时副本位于 `/tmp/duo-official-reference/`。产品默认画面的最终合成与浏览器验证由体验组件的实现任务完成；本轮未把官网设备照片裁切成壁纸，也未使用生成图片冒充官方壁纸。
