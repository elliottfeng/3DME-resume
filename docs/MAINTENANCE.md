# 维护与发布手册

本文件记录当前站点的部署架构、最近修改，以及以后更新内容或模型时的完整操作路径。

---

## 1. 当前部署架构

- 站点地址：https://elliottfeng.github.io/3DME-resume/
- GitHub Pages **只托管 `index.html`**（以及 robots/sitemap）。
- JS / CSS / 字体 / `env.hdr`：从 jsDelivr tag **`cdn-v1`** 的 `web/dist/` 加载。
- 模型 `me.glb` 和 Draco 解码器：从 jsDelivr tag **`model-v2`** 加载。
- GitHub Actions：`.github/workflows/deploy.yml`，push 到 `main` 后构建 `web/dist` 并用 `actions/deploy-pages` 发布。

为什么把 `web/dist` 提交进仓库：jsDelivr 只能服务仓库里的文件；把构建产物放到 tag，Pages 的 `index.html` 才能引用 CDN 上的 JS/CSS。

| 资源 | 当前地址 |
|---|---|
| JS / CSS / 字体 / HDR | `https://testingcf.jsdelivr.net/gh/elliottfeng/3DME-resume@cdn-v1/web/dist/` |
| 模型 / Draco 解码器 | `https://testingcf.jsdelivr.net/gh/elliottfeng/3DME-resume@model-v2/` |
| 页面 | `https://elliottfeng.github.io/3DME-resume/` |

对应代码中的两个常量：

- `web/vite.config.ts` → `CDN_BASE`（构建产物 tag，当前 `cdn-v1`）
- `web/src/scene/Scene.tsx` → `CDN_BASE`（模型 tag，当前 `model-v2`）

---

## 2. 最近修改（2026-12-02）

### 内容与视觉

- 首页：About 文案、顶部角标、语言切换、背景配色、字体加粗、滚动提示。
- 履历：早期职业镜头改为露眼；下一镜头拉远露出软木板；Hero 相机拉远。
- 作品区：重排为「技能与兴趣 / 项目」，删除 AIGC 实验与独立站板块，补充 AIGC 内容与学习中条目。

### 模型与眼球

- 从原始模型重建 `eye_L` / `eye_R` 独立眼球，原点在球心。
- 补齐虹膜圆盘、统一左右大小、修复边缘杂色。
- 合入 `sen.blend` 的相机、`CameraAction` 和 `focus-*` 锚点，并修正锚点位置。
- 眼球跟随鼠标幅度调整（`Scene.tsx` 的 `const eye`）。

### 性能与发布

- 模型 Draco 压缩：**67.7MB → 8.38MB**；节点名、相机、动画、锚点、extras 全部保留。
- 模型/解码器走 jsDelivr `model-v2`；JS/CSS/字体/HDR 走 jsDelivr `cdn-v1`。
- GitHub Pages 继续作为页面入口，地址不变。
- 相关提交：`71d7f07`、`fa2959c`、`cfdee95`、`a479875`。

---

## 3. 更新内容（不改模型）

1. 修改源码（`web/src/...`，见 README「内容在哪里改」）。
2. **先**把 `web/vite.config.ts` 的 `CDN_BASE` 改成新 tag，例如：
   ```ts
   const CDN_BASE = 'https://testingcf.jsdelivr.net/gh/elliottfeng/3DME-resume@cdn-v2/web/dist/'
   ```
3. 构建：
   ```bash
   cd web
   npm run typecheck
   npm run lint
   npm run build
   ```
4. 提交源码 + 强制提交构建产物：
   ```bash
   git add web/src web/vite.config.ts
   git add -f web/dist
   git commit -m "feat: ..."
   ```
5. 打新 tag 并推送（本机需要走代理）：
   ```bash
   git tag cdn-v2
   git -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 push origin main
   git -c http.proxy=http://127.0.0.1:7897 -c https.proxy=http://127.0.0.1:7897 push origin cdn-v2
   ```
6. Actions 会重新构建并部署 Pages。验证：
   - 打开 Pages 页面源码，`<script src>` 和 CSS 的 `href` 应指向 `@cdn-v2`;
   - 对应的 jsDelivr 资源返回 200 且带 `Access-Control-Allow-Origin: *`;
   - 浏览器强制刷新（Ctrl+F5）。

> 关键：**不要忘记改 `CDN_BASE` 和 `git add -f web/dist`**。只改源码不发布新 tag，页面会继续加载旧 tag 的 JS/CSS。

---

## 4. 更新模型

1. 准备新 glb，确认包含：
   - 名为 `CameraAction` 的相机动画（当前 350 帧 / 14.58s）；
   - `focus-0`（或 `focus-start`）、`focus-1…5`、`focus-works`（在 scene 图中）；
   - 名字含 `eye` 的网格（`eye_L` / `eye_R`），原点在眼球球心；
   - 尺寸约 2 units 高、`scale=1.0` 可直接使用。
2. 用 Draco 压缩（jsDelivr 单文件上限 **20MB**）：
   - 本机 Blender 脚本：`C:\Users\yf387\Downloads\glb-analysis\draco_export.py`
   - 输入：源 `.blend` 导出的 glb；输出：`me_draco.glb`
   - 当前 8.38MB；检查 `extensionsRequired` 包含 `KHR_draco_mesh_compression`。
3. 替换：
   ```bash
   cp me_draco.glb web/public/models/me.glb
   ```
4. 修改 `web/src/scene/Scene.tsx` 的 `CDN_BASE` 到新模型 tag，例如 `@model-v3`。
   - Draco 解码器也从这个 tag 的 `web/public/draco/` 加载；
   - 本地开发仍使用 `web/public/draco/`。
5. 按第 3 节流程构建、提交 `web/dist`、打 **新 cdn tag**（JS 也变了）和 **model tag**，推送 main + 两个 tag。
6. 验证：加载遮罩消失、模型完整、眼球跟随、相机运镜、focus 对焦。

### 模型源文件与备份（不在仓库）

| 内容 | 路径 |
|---|---|
| 源 `.blend`（含相机/锚点/眼球） | `C:\Users\yf387\Downloads\glb-analysis\output\merged_v12.blend` |
| 原始 70MB 模型备份 | `C:\Users\yf387\Downloads\glb-analysis\output\me_v12_site_backup.glb` |
| Draco 压缩产物 | `C:\Users\yf387\Downloads\glb-analysis\output\me_draco.glb` |
| Draco 导出脚本 | `C:\Users\yf387\Downloads\glb-analysis\draco_export.py` |
| 合并/眼球重建脚本 | `C:\Users\yf387\Downloads\glb-analysis\build_merged.py` |
| 上游相机/锚点 rig | `C:\Users\yf387\Downloads\sen-src3\repo\blender\sen.blend` |
| 你的原始 glb | `C:\Users\yf387\Downloads\未命名.glb` |

仓库里的 `blender/` 目录为空，源文件没有入库；请自行备份上述目录。模型/素材的授权说明见 `NOTICE`。

---

## 5. 眼球、相机与锚点约定

- 眼球：`eye_L` / `eye_R` 是独立网格，名字含 `eye`；`Scene.tsx` 会在每帧按鼠标位置旋转它们。原点必须在眼球球心，否则会绕错误位置旋转。
- 相机：`CameraAction` 第 0 帧 = Hero；第 `50·k` 帧 = 第 k 个履历节点；最后一帧 = 作品区。当前 350 帧（5×50 + 100）。
- 锚点：`focus-0`、`focus-1…5`、`focus-works` 必须在 scene 图中；`focusPoints.ts` 的 `FOCUS_POINTS` 必须与履历条数一致。
- 景深：当前锚点带 `dofEnabled/dofBokeh/dofFocusRange` extras；`Scene.tsx` 会读取。

---

## 6. jsDelivr 节点

当前使用 `testingcf.jsdelivr.net`（本机实测完整 8.38MB 约 8–16 秒）。如果某个节点变慢，可以测试并切换：

- `testingcf.jsdelivr.net`（当前）
- `gcore.jsdelivr.net`
- `cdn.jsdelivr.net`
- `fastly.jsdelivr.net`

切换时需要同时修改两处 `CDN_BASE`（`vite.config.ts` 和 `Scene.tsx`），然后按发布流程重新构建、打 tag。jsDelivr 的单文件上限是 20MB，模型不能再回到 70MB。

---

## 7. 常见问题

| 现象 | 排查 |
|---|---|
| 一直停在加载遮罩 | 模型 URL/tag 是否 200；CORS 是否为 `*`；Draco 解码器 URL 是否 200；浏览器 Console 是否有 decoder/format 错误 |
| Pages 页面仍是旧资源 | 检查页面 `<script src>` 是否指向新 tag；是否忘记改 `CDN_BASE`/`git add -f web/dist`；Ctrl+F5 |
| jsDelivr 404 | 新 tag 是否已推送；jsDelivr 索引可能需要等待；确认路径是 `web/dist/...` |
| 眼球不动 | 网格名是否含 `eye`；是否被合并/改名；原点是否在球心 |
| 对焦/运镜不对 | `focus-*` 是否在 scene 图中；`CameraAction` 帧数/帧约定；`FOCUS_POINTS` 数量 |
| Actions 发布失败 | 查看 Actions 日志；确认 Pages Source 为 GitHub Actions |

---

## 8. 注意

- 本机的 tutor 文件删除、根目录 `Snipaste_*.png` 截图属于工作区未提交内容；除非确认，不要随发布一起提交。
- `web/dist` 被 `.gitignore` 忽略，但 **发布时需要 `git add -f web/dist`**，它就是 jsDelivr tag 实际提供的资源。
- 站点不需要任何密钥；不要把任何 token 写进仓库。
