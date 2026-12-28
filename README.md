# Blocky Bus Driver Custom Skin

一个在浏览器内运行的 **单槽** Minecraft 皮肤转换器，为 ETS2 的 **Blocky Bus Driver 1.0** 生成只含 3 个文件的驾驶员自定义皮肤补丁。

> **在线使用：[https://unioncyclist.github.io/Blocky-Driver/](https://unioncyclist.github.io/Blocky-Driver/)** · **主模组 Steam 创意工坊：[Blocky Bus Driver（3864542223）](https://steamcommunity.com/sharedfiles/filedetails/?id=3864542223)**

目标契约固定为 Steam 创意工坊 **Blocky Bus Driver 1.0**（工坊条目 `3864542223`，基线 ETS2 **1.62.3.3 · Coaches DLC**）：男女客车驾驶员共用 `material/blocky_driver/driver_skin.dds`。

## 它做什么

- 一次只保留 **1 张**符合检查的 PNG（`MAX_FILES = 1`）。新选或拖入的单张有效皮肤直接替换当前皮肤；一次选择或拖入超过 1 个文件时立即报错，不读取、也不破坏已有皮肤或已生成补丁。
- 单个无效替换文件（非 PNG、动画 PNG、损坏、超过 1 MiB、尺寸不符、手臂不完整或基础层透明空洞）同样只显示错误，当前有效皮肤和输出保持不变。
- 接受 64×64 Classic、64×64 Slim（3→4 px 近似扩展）与 64×32 Legacy（逐面镜像补齐左右肢体）；只处理第一层基础皮肤，忽略第二层。
- 直接复用 Passenger 已验证的 PNG 校验、UV 面布局、透明留白外扩与 256×256 BC3/DXT5（9 级 mip，87,536 B，opaque alpha=255）编码模块。
- Three.js 6 方块预览保留拖动旋转、方向键、正面/背面/重置视角与无 WebGL 时的 64×64 2D canvas 回退；默认 **坐姿**，可切换 **站姿**。坐姿通过纯几何旋转把双腿前抬、双臂前伸并在肘部微弯，仅作驾驶席定位示意。
- 输出文件名 `BlockyDriver-Custom-${contentId}.scs`，为 Store 模式（全部条目 level 0）的确定性 ZIP，固定 `mtime = new Date(2026, 0, 1, 0, 0, 0)`。

## `.scs` 内容

根目录严格只有 3 个文件：

```text
BlockyDriver-Custom-<contentId>.scs
├── manifest.sii
├── description.txt
└── material/
    └── blocky_driver/
        └── driver_skin.dds
```

- `manifest.sii`：固定 `mod_package : .latest`、`package_version: "bd-custom-web-1.0-${contentId}"`、`display_name: "Blocky Driver Custom Skin ${contentId}"`、作者 `unioncyclist`、类别 `models`、`description_file: "description.txt"`。
- `description.txt`：中英双语，明确仅 3 个文件、仅覆盖 `material/blocky_driver/driver_skin.dds`、男女共用、需要 Steam 创意工坊的 `Blocky Bus Driver 1.0`（条目 `3864542223`）、主模组保持启用且补丁置顶、一次只启用一个驾驶员换肤包、停用并完全重启 ETS2 恢复默认。
- `material/blocky_driver/driver_skin.dds`：256×256、BC3/DXT5、9 级 mip、87,536 字节。
- `contentId` = `SHA-256(JSON.stringify({ format: 'bd-custom-skin-patch/1', baseVersion: '1.0', targetPath: 'material/blocky_driver/driver_skin.dds', digest })).slice(0, 12)`，其中 `digest` 是标准化后 64×64 RGBA 贴图的 SHA-256。

补丁只覆盖贴图，不携带 `.pmd`、`.pmg`、`.pma`、`.mat`、`.tobj`、`def/`、动画或第二层。它使用独立的 `material/blocky_driver/` 命名空间，可与 Blocky Passenger 1.0 及乘客换肤包同时启用。

## 安装与恢复

1. 打开转换器，选择 1 张 PNG，确认检查结果和坐姿/站姿预览。
2. 生成并下载 `.scs`。文件只在浏览器内构建，不上传图片、不保存草稿，刷新后需重新选择。
3. 将 `.scs` 放入 `Documents\Euro Truck Simulator 2\mod`（Windows 默认路径）。
4. 在 ETS2 Mod Manager 中保持 `Blocky Bus Driver 1.0` 启用，并把本补丁拖到其上方；停用其他驾驶员换肤包。
5. 完全退出并重新启动 ETS2，进入客车模式确认男女驾驶员皮肤。
6. 停用或删除补丁，再次完全退出并重启 ETS2，即恢复主模组默认皮肤。

网页无法读取本机模组版本或自动调整加载顺序。请确认已订阅并启用 [Blocky Bus Driver（3864542223）](https://steamcommunity.com/sharedfiles/filedetails/?id=3864542223)。

## Fluent 2 与双语

- 视觉沿用 [Blocky Passenger 转换器](https://unioncyclist.github.io/Blocky-Passenger/) 的 Fluent 2 设计语言：Segoe UI Variable、语义化颜色令牌、4/8/12 px 圆角、Mica 背景、亚克力顶栏与浅/深色主题。
- 主题共用 `wu-theme`；界面语言以 `bd-lang` 为准，首次没有记录时回退读取 `bp-lang`，再回退浏览器语言。
- 顶栏与 favicon 使用 `BD` 品牌标识；主视觉为 `ETS2 · BLOCKY BUS DRIVER 1.0` 及中英文标题。
- 第二步右侧卡片展示 3 文件输出结构与贴图规格；侧栏展示 Blocky Bus Driver 1.0、ETS2 1.62.3.3 · Coaches DLC 与共享覆盖路径。
- 页脚为 `Blocky Bus Driver · unioncyclist`，保留个人主页与 Blocky Passenger 转换器入口。
- 页面使用严格 CSP，不加载外部字体、脚本或图片；所有上传、检查、预览与打包都在本地浏览器完成。

## 开发与验收命令

需要 Node.js 22 与 npm（开发和测试不需要 Python 或 ETS2）。

```powershell
npm ci
npm run typecheck
npm test
npm run test:e2e
npm run build
```

E2E 使用 Playwright 预览端口 **4174**，不会与 Passenger 转换器的 4173 冲突。测试覆盖上传与替换、多文件/无效文件拦截、坐姿/站姿切换、3 条目 `.scs` 下载及内容 ID 复算、双语与 `bp-lang` 回退、深色模式、390px 移动端布局和 WebGL 回退。

## 文件结构

```text
src/skin/png.ts                  PNG 结构与像素解码（复用）
src/skin/layout.ts               UV 校验、透明留白、Legacy 镜像与 Slim 近似（复用）
src/skin/dds.ts                  256×256 BC3/DXT5、9 级 mip（复用）
src/patch/build.ts               单槽 contentId、manifest、双语说明、3 文件 Store ZIP
src/workers/converter.worker.ts  浏览器 Worker 检查与打包
src/preview.ts                   Three.js 6 方块、坐姿/站姿纯几何与 2D 回退
src/types.ts                     MAX_FILES=1 与驾驶员契约类型
src/i18n.ts                      中英文文案、bd-lang → bp-lang → 浏览器回退
src/main.ts                      单槽候选校验、原子替换、下载与偏好状态
src/styles.css                   Fluent 2 令牌、Mica、亚克力、输出卡片与响应式
public/favicon.svg               BD 标识
public/theme-init.js             首帧主题与语言初始化
scripts/generate-fixtures.mjs    合成 PNG fixtures 生成脚本（复用）
tests/core.test.ts               PNG/Layout/DDS/3 文件确定性打包测试
tests/preview.test.ts            UV、面尺寸与坐姿/站姿切换逻辑测试
tests/e2e/converter.spec.ts      真实页面端到端验收用例
tests/dds-decode.ts              独立 BC3 解码校验辅助（复用）
tests/fixtures/                  合成测试 PNG 与说明（复制）
```

## 许可

网站代码沿用仓库的 MIT License。Three.js、fast-png、fflate 等依赖遵循各自许可证。
