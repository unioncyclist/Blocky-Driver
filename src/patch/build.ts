import { zipSync } from 'fflate';
import { encodeDds } from '../skin/dds';
import { sha256Hex } from '../skin/hash';
import {
  SUPPORTED_BASE,
  type GeneratedPatch,
  type PatchSkinInput,
} from '../types';

const PATCH_FORMAT = 'bd-custom-skin-patch/1';
const FIXED_ZIP_TIME = new Date(2026, 0, 1, 0, 0, 0);
const PATCH_FILE_COUNT = 3;

function manifest(packageVersion: string, contentId: string): string {
  return [
    'SiiNunit',
    '{',
    // SCS unit names use dot-separated tokens of at most 12 characters.
    // `.latest` is valid and avoids over-long generated package unit names.
    'mod_package : .latest',
    '{',
    `\tpackage_version: "${packageVersion}"`,
    `\tdisplay_name: "Blocky Driver Custom Skin ${contentId}"`,
    '\tauthor: "unioncyclist"',
    '\tcategory[]: "models"',
    '\tdescription_file: "description.txt"',
    '}',
    '}',
    '',
  ].join('\r\n');
}

function description(contentId: string): string {
  return [
    `Blocky Driver custom skin patch ${contentId}`,
    '',
    'This mod package contains only 3 files: manifest.sii, description.txt and material/blocky_driver/driver_skin.dds.',
    'It only overrides the single texture at material/blocky_driver/driver_skin.dds; it does not include models, animations, materials or definitions.',
    'Male and female coach drivers share this one skin. It applies in Volvo 9700 DD, MAN Lion\'s Coach 24 and Scania Touring 23 when Blocky Bus Driver 1.0 is enabled.',
    'Keep the Blocky Bus Driver main mod enabled and place this patch above it in the Mod Manager.',
    'Enable only one driver skin patch at a time.',
    'Disable this patch and completely exit and restart ETS2 to restore the default skin.',
    'Requires Blocky Bus Driver 1.0 from Steam Workshop (item 3864542223): https://steamcommunity.com/sharedfiles/filedetails/?id=3864542223',
    '',
    '方块客车驾驶员自定义皮肤补丁',
    '',
    '本模组包仅包含 3 个文件：manifest.sii、description.txt 和 material/blocky_driver/driver_skin.dds。',
    '它仅覆盖 material/blocky_driver/driver_skin.dds 这一张贴图，不包含模型、动画、材质或定义文件。',
    '男女客车驾驶员共用这张皮肤；启用 Blocky Bus Driver 1.0 时，在 Volvo 9700 DD、MAN Lion\'s Coach 24 和 Scania Touring 23 中生效。',
    '请保持 Blocky Bus Driver 主模组启用，并将本补丁置于其上方。',
    '同一时间只启用一个驾驶员换肤包。',
    '停用本补丁并完全退出、重新启动 ETS2 即可恢复默认皮肤。',
    '需要 Steam 创意工坊的 Blocky Bus Driver 1.0（工坊条目 3864542223）：https://steamcommunity.com/sharedfiles/filedetails/?id=3864542223',
    '',
  ].join('\r\n');
}

/**
 * Deterministic browser-side build for the single-slot driver contract.
 * The archive contains exactly our manifest, bilingual description and one
 * BC3 texture that overrides material/blocky_driver/driver_skin.dds.
 */
export async function buildPatch(skin: PatchSkinInput): Promise<GeneratedPatch> {
  if (!skin || !skin.id || !skin.digest) {
    throw new TypeError('Expected one inspected skin');
  }

  const identity = JSON.stringify({
    format: PATCH_FORMAT,
    baseVersion: SUPPORTED_BASE.packageVersion,
    targetPath: SUPPORTED_BASE.targetPath,
    digest: skin.digest,
  });
  const contentId = (await sha256Hex(identity)).slice(0, 12);
  const packageVersion = `bd-custom-web-1.0-${contentId}`;
  const dds = encodeDds(skin.atlas);

  const entries: Record<string, [Uint8Array, { level: 0; mtime: Date }]> = {};
  entries['manifest.sii'] = [
    new TextEncoder().encode(manifest(packageVersion, contentId)),
    { level: 0, mtime: FIXED_ZIP_TIME },
  ];
  entries['description.txt'] = [
    new TextEncoder().encode(description(contentId)),
    { level: 0, mtime: FIXED_ZIP_TIME },
  ];
  entries[SUPPORTED_BASE.targetPath] = [
    dds,
    { level: 0, mtime: FIXED_ZIP_TIME },
  ];

  // BC3 data is already compressed. Store mode preserves deterministic,
  // simple archive structure and avoids needless CPU work in the worker.
  const bytes = zipSync(entries, { level: 0, mtime: FIXED_ZIP_TIME });
  return {
    bytes,
    filename: `BlockyDriver-Custom-${contentId}.scs`,
    packageVersion,
    contentId,
    targetPath: SUPPORTED_BASE.targetPath,
    fileCount: PATCH_FILE_COUNT,
    textureBytes: dds.byteLength,
  };
}
