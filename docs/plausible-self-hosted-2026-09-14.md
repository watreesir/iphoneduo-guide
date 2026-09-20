# Plausible 自托管接入（2026-09-14）

后台：https://plausible.disney-sora.ai/sites 。对应站点已在后台创建，时区 Asia/Shanghai。
接入文件：`src/components/guide/analytics.tsx`。

iPhone Duo / Kling 使用后台生成的独立脚本，替换原 plausible.io 官方托管脚本。
1980s Photo Prompt 使用浏览器直连 Events API，沿用现有同意开关，只发送脱敏后的 pageview。
既有 Google Analytics 保留；不同网站的数据互相独立。没有新增付费分析服务。

本地代码配置不代表线上已生效：必须部署后检查实际请求和后台入库。
官方托管版历史数据不会因更换脚本自动迁移到自托管版。

## 发布与验收

- 已发布正式域名 https://iphoneduo.io，Vercel 部署 `dpl_5byy3bfDB7gJkEERL899UUvDzW6U`。
- 回退基线 `dpl_2epqR9u68WNVX362XWU14hZWpRtP`；必要时通过 Vercel Promote 恢复此基线。
- 发布副本以已上线源码为基线，只添加本次统计修改；未夹带工作区其他开发变更。
- 本地统计文件检查通过；三个项目云端生产构建与类型检查通过。
- 正式域名部署ID匹配，线上HTML包含正确自托管脚本；最后后台浏览器连续超时，尚未确认该站实际访问入库数。
- 本地隔离构建在会话中断时未完成，完成验证的是云端生产构建，不应声称本地构建通过。
- 原项目中的本次改动仍在工作区，尚未提交Git。后续提交/发布需保留这些统计修改，避免恢复到旧官方托管地址。
