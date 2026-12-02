# Changelog

## Unreleased — 2026-12-02

- 内容与视觉：首页文案/角标/语言切换、背景配色、字体加粗、滚动提示；履历镜头重构图；作品区改为「技能与兴趣 / 项目」并补充 AIGC 内容
- 眼球与相机：重建 `eye_L` / `eye_R` 独立眼球（球心原点、完整虹膜、统一尺寸）；合入 `sen.blend` 相机/锚点并修正位置；调整跟随幅度
- 性能：模型 Draco 压缩 67.7MB → 8.38MB；模型/Draco 解码器走 jsDelivr `model-v2`，JS/CSS/字体/HDR 走 jsDelivr `cdn-v1`
- 部署：GitHub Pages 仅托管 `index.html`，静态资源走 jsDelivr；新增维护手册 `docs/MAINTENANCE.md`，更新 README 的模型/发布/检查清单

## 1.0.0 — 2026-11-12

- 基于 [dayinji/sen-3d-resume](https://github.com/dayinji/sen-3d-resume) 的个人 3D 简历站
- 完整整理个人信息、工作经历、教育经历、技能与兴趣
- 5 段履历时间轴；履历停靠点半身取景；作品区入场时模型缓慢旋转并向左滑出
- 首屏 About Me、个人优势标签、邮箱与 Copy Me 项目链接
- 本地字体、SEO / JSON-LD / robots / sitemap、减少动态效果与 WebGL 降级
- GitHub Pages 自动部署，构建时自动注入站点地址
