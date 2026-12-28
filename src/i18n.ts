export type Lang = 'zh' | 'en';

const zh = {
  pageTitle: 'Blocky Bus Driver 自定义皮肤',
  metaDescription:
    '上传一张 Minecraft 经典皮肤，在浏览器内生成 ETS2 Blocky Bus Driver 1.0 的单槽驾驶员自定义皮肤补丁。',
  skipLink: '跳到主要内容',
  brandLabel: 'Blocky Bus Driver 自定义皮肤首页',
  navConvert: '转换器',
  navGuide: '安装说明',
  navCompatibility: '适配范围',
  themeToDark: '切换到深色主题',
  themeToLight: '切换到浅色主题',
  themeDarkLabel: '深色',
  themeLightLabel: '浅色',
  langSwitch: 'EN',
  langSwitchAria: 'Switch this page to English',
  heroBadge: 'ETS2 · BLOCKY BUS DRIVER 1.0',
  heroTitle: '让你的皮肤，坐上驾驶席。',
  heroLead:
    '只上传一张 Minecraft 经典皮肤，在浏览器里生成仅替换驾驶员贴图的轻量补丁。模型、动画和定义继续由原模组提供，你的图片不会离开这台设备。',
  heroChoose: '选择皮肤',
  heroGuide: '查看安装说明',
  heroLocal: '本地转换 · 无上传',
  compatibilityEyebrow: '适配基线',
  compatibilityTitle: '只适配已验证版本',
  compatibilityVersionLabel: 'Steam 创意工坊',
  compatibilityVersion: 'Blocky Bus Driver 1.0',
  compatibilityId: '工坊条目 3864542223',
  compatibilityGame: 'ETS2 1.62.3.3 · Coaches DLC',
  targetPathLabel: '覆盖目标',
  compatibilityRequire1: '主模组保持启用，本补丁置于其上方',
  compatibilityRequire2: '同一时间只启用一个驾驶员换肤包',
  compatibilityRequire3: '与 Blocky Passenger 1.0 命名空间隔离，可同时启用',
  compatibilityNoDetect:
    '网站无法读取你的安装，也不会自动调整模组顺序，请按页面指引手动确认。',
  privacyTitle: '只在这台设备上处理',
  privacyBody:
    '图片直接进入浏览器内存，不上传、不保存草稿、不进入公开图库。刷新页面后需要重新选择文件。',
  privacyPoint1: '没有账号或服务器端转换',
  privacyPoint2: '补丁在浏览器内编码和打包',
  privacyPoint3: '只记住主题与界面语言偏好',
  uploadEyebrow: '第一步',
  uploadTitle: '选择驾驶员皮肤',
  uploadDesc:
    '只保留 1 张皮肤。新选择的皮肤通过检查后才会替换当前皮肤；此处只做格式检查，不会改写你的原始文件。',
  uploadDropTitle: '把 1 张 PNG 拖到这里，或点击选择',
  uploadDropBody:
    '支持 64×64 Classic、Slim（近似转成经典手臂）和 64×32 旧版皮肤。一次只能使用 1 张，新文件会直接替换当前皮肤。',
  uploadChoose: '选择 PNG 文件',
  uploadLimits:
    'PNG · 不超过 1 MiB · 仅 1 张。Slim 会把 3 像素手臂近似扩展为 4 像素；动画、损坏、非 PNG、手臂不完整、基础层透明空洞和一次选择多张都会被拒绝。',
  uploadQueueTitle: '当前皮肤',
  uploadQueueCount: '当前保留 {count} 张可用皮肤（最多 1 张）',
  uploadQueueEmpty: '还没有皮肤。通过检查后，这里只显示当前使用的一张。',
  uploadClear: '清除当前皮肤',
  uploadRemove: '移除当前皮肤 {name}',
  statusChecking: '正在检查新皮肤…',
  statusReady: '可用',
  statusLegacy: '旧版 64×32 · 已自动镜像补齐左右肢体',
  statusSlim:
    'Slim 64×64 · 已近似转换成经典手臂；纹理横向拉伸，角色手臂会比原版 Slim 略宽',
  statusOverlay: '基础层之外的多余像素（例如第二层）已忽略',
  issueNotPng: '这不是 PNG 文件。请导出为真正的 PNG 再试。',
  issueAnimatedPng: '这是动画 PNG。请使用只有一帧的静态皮肤。',
  issueUnsupportedPng:
    '这种 PNG 编码暂不支持。请用常见编辑器重新导出为 RGBA 或 RGB PNG。',
  issueInvalidPng: 'PNG 文件损坏或结构无效，无法读取。',
  issueDimensions: '尺寸是 {width}×{height}。只接受 64×64 或 64×32。',
  issueIncompleteArms:
    '手臂的基础层缺了模型需要使用的纹理像素，可能是窄手臂/宽手臂不匹配、只导出了部分图层，或贴图不完整。请导出完整的 Classic 或 Slim 基础皮肤。',
  issueTransparentBase:
    '基础层的身体贴图存在透明像素。透明小洞或缺失区域无法在当前模型上呈现，请补全基础皮肤。',
  issueTooLarge: '文件超过 1 MiB，无法采用。',
  issueRead: '无法读取“{name}”，请重新选择该文件。',
  batchTooMany:
    '一次只接受 1 张皮肤。本次选择了 {count} 个文件，已有皮肤保持不变；请单独重新选择一张 PNG。',
  replaceRejected: '“{name}”未通过检查，当前皮肤保持不变：{reason}',
  generateEyebrow: '第二步',
  generateTitle: '检查并生成补丁',
  generateDesc:
    '先看坐姿/站姿下的简化预览和补丁结构，再生成只覆盖驾驶员贴图的 3 文件轻量补丁。',
  previewEyebrow: '贴图预览',
  previewTitle: '看一眼它在驾驶席上的样子',
  previewHint: '拖动旋转 · 键盘方向键也可旋转',
  previewFront: '正面',
  previewBack: '背面',
  previewReset: '重置视角',
  poseGroupAria: '预览姿势',
  poseSeated: '坐姿',
  poseStanding: '站姿',
  previewPlaceholder: '选择一张有效皮肤后，这里会出现可旋转的方块驾驶员。',
  previewCaption:
    '简化示意，不是游戏内截图；坐姿与站姿由方块的纯几何旋转近似，不含原模组 PMD/动画、第二层、材质光照或座位遮挡。',
  previewNoWebgl: '这台设备无法显示 WebGL 预览，已改为展示展开后的 64×64 基础皮肤。',
  previewFallbackAria: '标准化后的 64×64 基础皮肤贴图',
  previewViewAria: '可旋转的方块驾驶员模型预览，拖动旋转',
  outputEyebrow: '补丁内容',
  outputTitle: '输出补丁结构（仅 3 个文件）',
  outputDesc:
    '生成的 .scs 是 Store 模式（level 0）的确定性 ZIP，只覆盖一个驾驶员贴图路径，不携带任何模型或定义。',
  outputManifestDesc: '模组清单，固定使用 mod_package : .latest',
  outputDescriptionDesc: '中英双语安装、优先级与恢复说明',
  outputTextureDesc: '唯一贴图，男女驾驶员与三辆官方客车共用',
  textureSpec: '256×256 · BC3/DXT5 · 9 级 mip',
  outputEffect:
    '男女客车驾驶员共用这张贴图，覆盖 Volvo 9700 DD / MAN Lion\'s Coach 24 / Scania Touring 23；使用独立的 material/blocky_driver/ 命名空间，可与 Blocky Passenger 1.0 及乘客换肤包同时启用。',
  outputPackaging: 'Store 模式（level 0） · 固定 mtime · 仅 3 个文件',
  generateButton: '生成驾驶员皮肤补丁',
  generateBusy: '正在编码贴图并打包…',
  generateReady: '已生成 {filename}',
  generateMeta: '{size} · {files} 个文件 · 1 张贴图',
  downloadLink: '下载 .scs 补丁',
  generateChanged: '当前皮肤已改变。旧补丁已作废，请重新生成。',
  generateBlockedPending: '正在检查新皮肤，通过后会替换当前皮肤并启用生成。',
  generateBlockedEmpty: '先选择一张通过检查的皮肤。',
  inspectError:
    '检查文件时出错。请重新选择文件；如果仍失败，请保留浏览器控制台信息。',
  generateError:
    '生成失败：{message}。请重新选择文件后再试；如果仍失败，请保留浏览器控制台信息。',
  guideEyebrow: '第三步',
  guideTitle: '安装、检查与恢复',
  guideDesc:
    '这是一个本地补丁，不会自动写入游戏目录。先确认 Blocky Bus Driver 1.0 与 ETS2 基线，再按顺序启用。',
  guideBeforeTitle: '开始前确认',
  guideBefore1:
    '目标主模组是 Steam 创意工坊的 Blocky Bus Driver 1.0（工坊条目 3864542223），游戏基线为 ETS2 1.62.3.3 · Coaches DLC。网页无法检测本机版本，版本不符时补丁可能不生效。',
  guideBefore2:
    '主模组必须保持启用，因为它提供驾驶员模型、姿势和材质。本补丁仅覆盖单张共享贴图 material/blocky_driver/driver_skin.dds。',
  guideBefore3:
    '同一时间只启用一个驾驶员换肤包。它与 Blocky Passenger 1.0 使用不同命名空间，可与乘客主模组及乘客换肤包同时启用。',
  guideInstallTitle: '安装步骤',
  guideStep1:
    '下载生成的 .scs。它只在浏览器里由你的图片构建，包含 3 个文件，不需要解压。',
  guideStep2:
    '打开 ETS2 的用户文档目录下的 mod 文件夹，把 .scs 放进去。Windows 默认通常是“文档\\Euro Truck Simulator 2\\mod”。',
  guideStep3:
    '启动 ETS2，在模组管理器里确认 Blocky Bus Driver 1.0 和刚放入的驾驶员皮肤补丁都已启用，并停用其他驾驶员换肤包。',
  guideStep4:
    '把本补丁的优先级拖到 Blocky Bus Driver 原模组上方，再完全退出并重新启动游戏。',
  guideStep5:
    '进入客车模式，在 Volvo 9700 DD / MAN Lion\'s Coach 24 / Scania Touring 23 中确认男、女驾驶员都显示同一张自定义皮肤。',
  guideCheckTitle: '如果看不到自定义皮肤',
  guideCheck1:
    '检查主模组是否确实是 Blocky Bus Driver 1.0、保持启用，并把本补丁置于主模组上方。',
  guideCheck2:
    '停用其他驾驶员换肤包，只保留最新生成的一个；完全退出后重新启动 ETS2，不要只退回主菜单。',
  guideCheck3:
    '如果仍无变化，不要反复加载；保留 game.log.txt 并向作者反馈所用版本。网页只能提示适配范围，不能判断本地覆盖为何失败。',
  guideRecoverTitle: '恢复与移除',
  guideRecover1:
    '停用或删除本补丁，然后完全退出并重新启动 ETS2，即恢复主模组内置的默认驾驶员皮肤；原主模组不需要重装。',
  guideRecover2:
    '本补丁只包含 manifest.sii、description.txt 与 material/blocky_driver/driver_skin.dds，不包含模型、动画、第二层或定义文件。',
  guideRecover3:
    '男女驾驶员和三辆官方客车共用这一张贴图，因此只启用一个驾驶员换肤包即可同时改变它们的外观。',
  footerNote: '独立工具，与 SCS Software 或 Mojang 没有关联。',
  footerHome: '个人主页',
  footerPassenger: 'Blocky Passenger 转换器',
} as const;

export type MessageKey = keyof typeof zh;

const en: Record<MessageKey, string> = {
  pageTitle: 'Blocky Bus Driver Custom Skin',
  metaDescription:
    'Upload one Minecraft classic skin and build a single-slot custom driver-skin patch for ETS2 Blocky Bus Driver 1.0 entirely in your browser.',
  skipLink: 'Skip to main content',
  brandLabel: 'Blocky Bus Driver custom skin home',
  navConvert: 'Converter',
  navGuide: 'Install guide',
  navCompatibility: 'Compatibility',
  themeToDark: 'Switch to dark theme',
  themeToLight: 'Switch to light theme',
  themeDarkLabel: 'Dark',
  themeLightLabel: 'Light',
  langSwitch: '中文',
  langSwitchAria: '将本页切换为中文',
  heroBadge: 'ETS2 · BLOCKY BUS DRIVER 1.0',
  heroTitle: 'Put your skin in the driver’s seat.',
  heroLead:
    'Upload one Minecraft classic skin and build a lightweight patch that overrides only the driver texture in your browser. The original mod keeps supplying the models, animations and definitions. Your image never leaves this device.',
  heroChoose: 'Choose a skin',
  heroGuide: 'Read install guide',
  heroLocal: 'Built locally · never uploaded',
  compatibilityEyebrow: 'Supported baseline',
  compatibilityTitle: 'One tested version only',
  compatibilityVersionLabel: 'Steam Workshop',
  compatibilityVersion: 'Blocky Bus Driver 1.0',
  compatibilityId: 'Workshop item 3864542223',
  compatibilityGame: 'ETS2 1.62.3.3 · Coaches DLC',
  targetPathLabel: 'Override target',
  compatibilityRequire1: 'Base mod enabled; this patch ranked above it',
  compatibilityRequire2: 'Only one driver skin patch enabled at a time',
  compatibilityRequire3: 'Separate namespace from Blocky Passenger 1.0; both can run together',
  compatibilityNoDetect:
    'The site cannot inspect your installation or reorder mods for you. Check these requirements manually in the guide.',
  privacyTitle: 'Processed only on this device',
  privacyBody:
    'Images stay in browser memory. Nothing is uploaded, saved as a draft or added to a public gallery. Reloading clears your file selection.',
  privacyPoint1: 'No account or server-side conversion',
  privacyPoint2: 'Patch is encoded and packed in your browser',
  privacyPoint3: 'Only theme and interface language are remembered',
  uploadEyebrow: 'Step one',
  uploadTitle: 'Choose a driver skin',
  uploadDesc:
    'Only one skin is kept. A new file replaces the current skin after it passes validation. This step only checks the format and never edits your source file.',
  uploadDropTitle: 'Drop one PNG here, or click to choose',
  uploadDropBody:
    'Classic 64×64, Slim (approximated onto Classic-width arms) and legacy 64×32 skins are supported. Use exactly one skin at a time; a new file replaces the current skin.',
  uploadChoose: 'Choose a PNG file',
  uploadLimits:
    'PNG · up to 1 MiB · one file only. Slim arms are stretched approximately from 3 to 4 pixels; animated, damaged and non-PNG files, incomplete arms, transparent base holes and multi-file selections are rejected.',
  uploadQueueTitle: 'Current skin',
  uploadQueueCount: '{count} usable skin kept (maximum 1)',
  uploadQueueEmpty: 'No skin yet. After validation, only the currently active skin appears here.',
  uploadClear: 'Clear current skin',
  uploadRemove: 'Remove current skin {name}',
  statusChecking: 'Checking the new skin…',
  statusReady: 'Usable',
  statusLegacy: 'Legacy 64×32 · left limbs mirrored automatically',
  statusSlim:
    'Slim 64×64 · approximated as Classic arms; texture is stretched and the arms will look slightly wider than real Slim',
  statusOverlay: 'Extra pixels outside the base layer (for example the second layer) were ignored',
  issueNotPng: 'This is not a PNG file. Export a real PNG and try again.',
  issueAnimatedPng: 'This is an animated PNG. Use a static, single-frame skin.',
  issueUnsupportedPng:
    'This PNG encoding is not supported. Re-export from a common editor as RGB or RGBA PNG.',
  issueInvalidPng: 'The PNG is damaged or structurally invalid and cannot be read.',
  issueDimensions: 'This image is {width}×{height}. Only 64×64 or 64×32 is accepted.',
  issueIncompleteArms:
    'The arm base layer is missing texels the model needs. It may be a Slim/Classic mismatch, a partial export, or incomplete artwork. Export a complete Classic or Slim base skin.',
  issueTransparentBase:
    'The body base layer contains transparent pixels. Holes or missing regions cannot be represented by the current model; complete the base skin first.',
  issueTooLarge: 'This file exceeds 1 MiB and was not used.',
  issueRead: 'Could not read “{name}”. Please choose that file again.',
  batchTooMany:
    'Only one skin is accepted at a time. This selection contained {count} files, so your current skin was left unchanged. Choose a single PNG.',
  replaceRejected: '“{name}” was not accepted; your current skin is unchanged: {reason}',
  generateEyebrow: 'Step two',
  generateTitle: 'Review and build your patch',
  generateDesc:
    'Review the simplified seated/standing preview and the patch structure, then build a three-file patch that overrides only the driver texture.',
  previewEyebrow: 'Texture preview',
  previewTitle: 'See it in the driver’s seat',
  previewHint: 'Drag to rotate · arrow keys work too',
  previewFront: 'Front',
  previewBack: 'Back',
  previewReset: 'Reset view',
  poseGroupAria: 'Preview pose',
  poseSeated: 'Seated',
  poseStanding: 'Standing',
  previewPlaceholder: 'Choose a valid skin and a rotatable block driver will appear here.',
  previewCaption:
    'Simplified illustration, not an in-game screenshot; seated/standing poses are pure geometric approximations and omit the original mod’s PMD/animations, second layer, material lighting and seat occlusion.',
  previewNoWebgl:
    'WebGL is unavailable on this device, so the expanded 64×64 base skin is shown instead.',
  previewFallbackAria: 'Normalized 64×64 base skin texture',
  previewViewAria: 'Rotatable block-driver model preview. Drag to rotate.',
  outputEyebrow: 'Patch contents',
  outputTitle: 'Output patch structure (3 files only)',
  outputDesc:
    'The generated .scs is a deterministic Store-mode (level 0) ZIP. It overrides one driver texture path and carries no models or definitions.',
  outputManifestDesc: 'Mod manifest, fixed to mod_package : .latest',
  outputDescriptionDesc: 'Bilingual install, priority and restore notes',
  outputTextureDesc: 'The only texture, shared by male/female drivers and the three official coaches',
  textureSpec: '256×256 · BC3/DXT5 · 9 mip levels',
  outputEffect:
    'Male and female coach drivers share this texture, applying in Volvo 9700 DD / MAN Lion\'s Coach 24 / Scania Touring 23. Its isolated material/blocky_driver/ namespace can run alongside Blocky Passenger 1.0 and passenger skin patches.',
  outputPackaging: 'Store mode (level 0) · fixed mtime · 3 files only',
  generateButton: 'Build driver skin patch',
  generateBusy: 'Encoding the texture and packing…',
  generateReady: 'Built {filename}',
  generateMeta: '{size} · {files} files · 1 texture',
  downloadLink: 'Download .scs patch',
  generateChanged: 'The current skin changed. The previous patch was invalidated; build again.',
  generateBlockedPending:
    'Checking the new skin. Generation is enabled after it replaces the current skin.',
  generateBlockedEmpty: 'Choose one skin that passes the checks first.',
  inspectError:
    'Checking the file failed. Choose the file again; if it still fails, keep the browser console output.',
  generateError:
    'Build failed: {message}. Choose the file again and retry. If it still fails, keep the browser console output.',
  guideEyebrow: 'Step three',
  guideTitle: 'Install, check and restore',
  guideDesc:
    'This is a local mod and will not write to your game folder automatically. Confirm Blocky Bus Driver 1.0 and the ETS2 baseline, then enable it in order.',
  guideBeforeTitle: 'Check first',
  guideBefore1:
    'The target base mod is Blocky Bus Driver 1.0 from Steam Workshop (item 3864542223) on ETS2 1.62.3.3 · Coaches DLC. The page cannot detect a local mismatch, and the patch may not work on another version.',
  guideBefore2:
    'Keep the original mod enabled: it supplies the driver models, poses and materials. This patch only overrides the single shared texture material/blocky_driver/driver_skin.dds.',
  guideBefore3:
    'Enable only one driver skin patch at a time. Its namespace is separate from Blocky Passenger 1.0, so it can run alongside the passenger mod and passenger skin patches.',
  guideInstallTitle: 'Install steps',
  guideStep1:
    'Download the generated .scs. It was built from your image in this browser, contains 3 files and does not need extracting.',
  guideStep2:
    'Open the mod folder inside your ETS2 user documents directory and put the .scs there. On Windows the default is usually “Documents\\Euro Truck Simulator 2\\mod”.',
  guideStep3:
    'Start ETS2, open the Mod Manager and confirm that Blocky Bus Driver 1.0 and the new driver patch are enabled, with other driver skin patches disabled.',
  guideStep4:
    'Drag the patch above the original Blocky Bus Driver mod, then completely exit and restart the game.',
  guideStep5:
    'Enter coach mode and confirm that both male and female drivers show the same custom skin in Volvo 9700 DD / MAN Lion\'s Coach 24 / Scania Touring 23.',
  guideCheckTitle: 'If the custom skin does not appear',
  guideCheck1:
    'Check that the base mod is really Blocky Bus Driver 1.0, enabled, and ranked below this patch.',
  guideCheck2:
    'Disable other driver skin patches, keep only the newest one, then completely exit and restart ETS2 rather than returning to the main menu.',
  guideCheck3:
    'If nothing changes, do not reload repeatedly. Keep game.log.txt and report the versions you used to the author. This page can state the target contract, not diagnose why a local override failed.',
  guideRecoverTitle: 'Restore and remove',
  guideRecover1:
    'Disable or delete this patch, then completely exit and restart ETS2 to restore the default driver skin from the base mod. The main mod does not need reinstalling.',
  guideRecover2:
    'This patch contains only manifest.sii, description.txt and material/blocky_driver/driver_skin.dds. It includes no models, animations, second layer or definition files.',
  guideRecover3:
    'Male and female drivers and all three official coaches share this one texture, so one enabled driver skin patch changes them together.',
  footerNote: 'Independent tool, not affiliated with SCS Software or Mojang.',
  footerHome: 'Personal site',
  footerPassenger: 'Blocky Passenger converter',
};

export const messages: Record<Lang, Record<MessageKey, string>> = { zh, en };

export function initialLanguage(): Lang {
  try {
    const stored = localStorage.getItem('bd-lang');
    if (stored === 'zh' || stored === 'en') return stored;
    // One-time migration from the Blocky Passenger converter preference.
    const legacy = localStorage.getItem('bp-lang');
    if (legacy === 'zh' || legacy === 'en') return legacy;
  } catch {
    // Storage is a preference only; the converter still works without it.
  }
  return navigator.language.toLowerCase().startsWith('zh') ? 'zh' : 'en';
}

export function translate(
  lang: Lang,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  let value = messages[lang][key];
  if (params) {
    for (const [name, replacement] of Object.entries(params)) {
      value = value.replaceAll(`{${name}}`, String(replacement));
    }
  }
  return value;
}
