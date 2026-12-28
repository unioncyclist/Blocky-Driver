import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { decode as decodePng, encode as encodePng } from 'fast-png';
import { unzipSync } from 'fflate';
import { describe, expect, it } from 'vitest';
import { buildPatch } from '../src/patch/build';
import { ddsForTests, encodeDds } from '../src/skin/dds';
import { inspectSkin, layoutForTests } from '../src/skin/layout';
import { sha256Hex } from '../src/skin/hash';
import {
  MAX_FILES,
  SUPPORTED_BASE,
  type PatchSkinInput,
  type SkinIssueCode,
} from '../src/types';
import { decodeDds } from './dds-decode';

const fixtureRoot = join(fileURLToPath(new URL('.', import.meta.url)), 'fixtures');
function fixture(name: string): Uint8Array {
  return Uint8Array.from(readFileSync(join(fixtureRoot, name)));
}
const names = ['skin-a-classic.png', 'skin-b-legacy.png', 'skin-c-classic.png'];
const TARGET = 'material/blocky_driver/driver_skin.dds';

async function valid(name: string): Promise<PatchSkinInput> {
  const result = await inspectSkin(fixture(name));
  if (!result.ok) throw new Error(`${name}: ${result.issue.code}`);
  return {
    id: name,
    digest: result.skin.digest,
    atlas: result.skin.atlas,
  };
}

async function rejected(name: string): Promise<SkinIssueCode> {
  const result = await inspectSkin(fixture(name));
  if (result.ok) throw new Error(`${name} unexpectedly accepted`);
  return result.issue.code;
}

interface CentralEntry {
  name: string;
  method: number;
  time: number;
  date: number;
}

function centralEntries(bytes: Uint8Array): CentralEntry[] {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let eocd = -1;
  for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65_557); i--) {
    if (view.getUint32(i, true) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('ZIP end-of-central-directory record missing');
  const count = view.getUint16(eocd + 10, true);
  let cursor = view.getUint32(eocd + 16, true);
  const out: CentralEntry[] = [];
  for (let i = 0; i < count; i++) {
    if (view.getUint32(cursor, true) !== 0x02014b50) {
      throw new Error('ZIP central directory signature mismatch');
    }
    const method = view.getUint16(cursor + 10, true);
    const time = view.getUint16(cursor + 12, true);
    const date = view.getUint16(cursor + 14, true);
    const nameLength = view.getUint16(cursor + 28, true);
    const extraLength = view.getUint16(cursor + 30, true);
    const commentLength = view.getUint16(cursor + 32, true);
    const nameBytes = bytes.subarray(cursor + 46, cursor + 46 + nameLength);
    out.push({ name: new TextDecoder().decode(nameBytes), method, time, date });
    cursor += 46 + nameLength + extraLength + commentLength;
  }
  return out;
}

describe('PNG validation and skin normalization', () => {
  it('accepts a classic 64 x 64 skin and strips an opaque overlay', async () => {
    const result = await inspectSkin(fixture(names[0]));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.skin.profile).toBe('classic64');
    expect(result.skin.upgradedLegacy).toBe(false);
    expect(result.skin.ignoredOutsideBase).toBe(true);
    expect(result.skin.atlas).toHaveLength(64 * 64 * 4);
    expect(result.skin.digest).toMatch(/^[0-9a-f]{64}$/);
    expect(result.skin.atlas[3]).toBe(255);
    // The overlay in the source was yellow; its last texel is not retained.
    const p = (15 * 64 + 63) * 4;
    expect([...result.skin.atlas.subarray(p, p + 3)]).not.toEqual([0xf7, 0xdc, 0x6f]);
  });

  it('upgrades a legacy skin and mirrors the left limb faces', async () => {
    const sourceResult = await inspectSkin(fixture(names[1]));
    expect(sourceResult.ok).toBe(true);
    if (!sourceResult.ok) return;
    expect(sourceResult.skin.profile).toBe('legacy32');
    expect(sourceResult.skin.upgradedLegacy).toBe(true);
    expect(sourceResult.skin.ignoredOutsideBase).toBe(false);

    const source = decodePng(fixture(names[1]));
    const atlas = sourceResult.skin.atlas;
    const faces = layoutForTests.classicFaces;
    const fromRight: Record<keyof typeof faces, keyof typeof faces> = {
      front: 'front',
      back: 'back',
      top: 'top',
      bottom: 'bottom',
      left: 'right',
      right: 'left',
    };
    for (const limb of [
      { srcX: 40, srcY: 16, dstX: 32, dstY: 48 }, // arm
      { srcX: 0, srcY: 16, dstX: 16, dstY: 48 }, // leg
    ]) {
      for (const [dstName, srcName] of Object.entries(fromRight)) {
        const dstFace = faces[dstName as keyof typeof faces];
        const srcFace = faces[srcName];
        for (let y = 0; y < dstFace.h; y++) {
          for (let x = 0; x < dstFace.w; x++) {
            const sx = limb.srcX + srcFace.x + (srcFace.w - 1 - x);
            const sy = limb.srcY + srcFace.y + y;
            const dx = limb.dstX + dstFace.x + x;
            const dy = limb.dstY + dstFace.y + y;
            const sourceP = (sy * 64 + sx) * 4;
            const targetP = (dy * 64 + dx) * 4;
            expect(atlas[targetP]).toBe(source.data[sourceP]);
            expect(atlas[targetP + 1]).toBe(source.data[sourceP + 1]);
            expect(atlas[targetP + 2]).toBe(source.data[sourceP + 2]);
            expect(atlas[targetP + 3]).toBe(255);
          }
        }
      }
    }
  });

  it('does not let the legacy conversion alter the copied face texels', async () => {
    const input = decodePng(fixture(names[1]));
    const result = await inspectSkin(fixture(names[1]));
    if (!result.ok) throw new Error('legacy fixture rejected');
    for (const rect of layoutForTests.legacyParts.flat()) {
      for (let y = 0; y < rect.h; y++) {
        for (let x = 0; x < rect.w; x++) {
          const p = ((rect.y + y) * 64 + rect.x + x) * 4;
          expect([...result.skin.atlas.subarray(p, p + 3)]).toEqual([
            input.data[p],
            input.data[p + 1],
            input.data[p + 2],
          ]);
        }
      }
    }
  });

  it('accepts transparent atlas padding in a classic skin without filling holes in the artwork', async () => {
    const raw = decodePng(fixture(names[0]));
    expect(raw.data[(16 * 64 + 40) * 4 + 3]).toBe(0); // unused arm padding
    expect(raw.data[(4 * 64 + 4) * 4 + 3]).toBe(0); // unused head padding
    const result = await inspectSkin(fixture(names[0]));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.skin.profile).toBe('classic64');
    expect(result.skin.atlas[(16 * 64 + 40) * 4 + 3]).toBe(255); // bled opaque
  });

  it('accepts a Slim skin and expands each arm face to Classic 4-pixel widths', async () => {
    const raw = decodePng(fixture('skin-d-slim.png'));
    expect(raw.data[(16 * 64 + 40) * 4 + 3]).toBe(0);
    const result = await inspectSkin(fixture('skin-d-slim.png'));
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.skin.profile).toBe('slim64');
    expect(result.skin.upgradedLegacy).toBe(false);
    expect(result.skin.ignoredOutsideBase).toBe(true);
    const stretch = [0, 1, 1, 2];
    for (const origin of [layoutForTests.armOrigins.right, layoutForTests.armOrigins.left]) {
      for (const face of layoutForTests.slimToClassicArm) {
        for (let y = 0; y < face.dst.h; y++) {
          for (let x = 0; x < face.dst.w; x++) {
            const sx = origin.x + face.src.x + (face.stretch ? stretch[x] : x);
            const sy = origin.y + face.src.y + y;
            const dx = origin.x + face.dst.x + x;
            const dy = origin.y + face.dst.y + y;
            const sourceP = (sy * 64 + sx) * 4;
            const targetP = (dy * 64 + dx) * 4;
            expect([...result.skin.atlas.subarray(targetP, targetP + 3)]).toEqual([
              raw.data[sourceP],
              raw.data[sourceP + 1],
              raw.data[sourceP + 2],
            ]);
            expect(result.skin.atlas[targetP + 3]).toBe(255);
          }
        }
      }
    }
  });

  it('rejects missing helper pixels as incomplete arms and transparent body faces as transparent base', async () => {
    expect(await rejected('incomplete-arms.png')).toBe('incomplete-arms');
    expect(await rejected('transparent-rejected.png')).toBe('transparent-base');
  });

  it('rejects wrong dimensions, corrupt CRC, APNG and non-PNG files', async () => {
    expect(await rejected('wrong-size.png')).toBe('dimensions');
    expect(await rejected('corrupt-crc.png')).toBe('invalid-png');
    expect(await rejected('animated-rejected.png')).toBe('animated-png');
    expect(await inspectSkin(new TextEncoder().encode('not a png'))).toEqual({
      ok: false,
      issue: { code: 'not-png' },
    });
  });

  it('normalizes 16-bit RGBA samples to the same opaque appearance', async () => {
    const eight = await inspectSkin(fixture(names[0]));
    const decoded = decodePng(fixture(names[0]));
    const sixteen = new Uint16Array(decoded.data.length);
    for (let i = 0; i < sixteen.length; i++) sixteen[i] = decoded.data[i] * 257;
    const png16 = encodePng({
      width: 64,
      height: 64,
      data: sixteen,
      depth: 16,
      channels: 4,
    });
    const result = await inspectSkin(png16);
    expect(eight.ok).toBe(true);
    if (!eight.ok || !result.ok) throw new Error('16-bit fixture rejected');
    expect(result.skin.digest).toBe(eight.skin.digest);
  });
});

describe('BC3 DDS output', () => {
  it('matches the shipped header shape and produces nine decodable opaque mips', async () => {
    const { atlas } = await valid(names[0]);
    const dds = encodeDds(atlas);
    const view = new DataView(dds.buffer, dds.byteOffset, dds.byteLength);
    expect(dds).toHaveLength(87536);
    expect(String.fromCharCode(...dds.subarray(0, 4))).toBe('DDS ');
    expect(view.getUint32(4, true)).toBe(124);
    expect(view.getUint32(8, true)).toBe(ddsForTests.DDS_FLAGS);
    expect(view.getUint32(12, true)).toBe(256);
    expect(view.getUint32(16, true)).toBe(256);
    expect(view.getUint32(20, true)).toBe(0);
    expect(view.getUint32(28, true)).toBe(9);
    expect(view.getUint32(76, true)).toBe(32);
    expect(view.getUint32(80, true)).toBe(4);
    expect(view.getUint32(84, true)).toBe(ddsForTests.FOURCC_DXT5);
    expect(view.getUint32(108, true)).toBe(ddsForTests.DDS_CAPS);
    const levels = decodeDds(dds);
    expect(levels.map((level) => [level.width, level.height])).toEqual([
      [256, 256],
      [128, 128],
      [64, 64],
      [32, 32],
      [16, 16],
      [8, 8],
      [4, 4],
      [2, 2],
      [1, 1],
    ]);
    let minAlpha = 255;
    for (const level of levels) {
      for (let i = 3; i < level.rgba.length; i += 4) {
        if (level.rgba[i] < minAlpha) minAlpha = level.rgba[i];
      }
    }
    expect(minAlpha).toBe(255);
    // Every opaque base texel survives BC3 compression with bounded error.
    const top = levels[0];
    let maxError = 0;
    for (let y = 0; y < 256; y++) {
      for (let x = 0; x < 256; x++) {
        const source = ((y >> 2) * 64 + (x >> 2)) * 4;
        const output = (y * 256 + x) * 4;
        for (let c = 0; c < 3; c++) {
          maxError = Math.max(maxError, Math.abs(top.rgba[output + c] - atlas[source + c]));
        }
      }
    }
    expect(maxError).toBeLessThanOrEqual(24);
  });

  it('refuses to encode transparent input or an atlas of the wrong size', async () => {
    const { atlas } = await valid(names[0]);
    const transparent = atlas.slice();
    transparent[7] = 0;
    expect(() => encodeDds(transparent)).toThrow(/opaque/i);
    expect(() => encodeDds(atlas.subarray(0, 4))).toThrow(/64 x 64/i);
  });
});

describe('single-slot driver contract and three-file SCS patch', () => {
  it('exports one-slot constants, the Workshop ID and the shared driver target', () => {
    expect(MAX_FILES).toBe(1);
    expect(SUPPORTED_BASE.workshopId).toBe('3864542223');
    expect(SUPPORTED_BASE.packageVersion).toBe('1.0');
    expect(SUPPORTED_BASE.targetPath).toBe(TARGET);
    expect(Object.values(SUPPORTED_BASE)).not.toContain('3840534418');
  });

  it('contains exactly manifest, description and one shared driver DDS in Store mode', async () => {
    const skin = await valid(names[0]);
    const patch = await buildPatch(skin);
    const expectedId = (
      await sha256Hex(
        JSON.stringify({
          format: 'bd-custom-skin-patch/1',
          baseVersion: '1.0',
          targetPath: TARGET,
          digest: skin.digest,
        }),
      )
    ).slice(0, 12);

    expect(patch.contentId).toBe(expectedId);
    expect(patch.contentId).toMatch(/^[0-9a-f]{12}$/);
    expect(patch.filename).toBe(`BlockyDriver-Custom-${patch.contentId}.scs`);
    expect(patch.packageVersion).toBe(`bd-custom-web-1.0-${patch.contentId}`);
    expect(patch.targetPath).toBe(TARGET);
    expect(patch.fileCount).toBe(3);
    expect(patch.textureBytes).toBe(87536);

    const entries = unzipSync(patch.bytes);
    const keys = Object.keys(entries).sort();
    expect(keys).toEqual(['description.txt', 'manifest.sii', TARGET]);
    expect(keys).toHaveLength(3);
    expect(keys.filter((key) => key.endsWith('.dds'))).toEqual([TARGET]);
    expect(keys.some((key) => /(?:^|\/)(?:man|woman)\//.test(key))).toBe(false);

    const dds = entries[TARGET];
    expect(dds).toHaveLength(87536);
    expect(String.fromCharCode(...dds.subarray(0, 4))).toBe('DDS ');
    const ddsView = new DataView(dds.buffer, dds.byteOffset, dds.byteLength);
    expect(ddsView.getUint32(12, true)).toBe(256);
    expect(ddsView.getUint32(16, true)).toBe(256);
    expect(ddsView.getUint32(28, true)).toBe(9);
    expect(ddsView.getUint32(84, true)).toBe(ddsForTests.FOURCC_DXT5);

    const manifest = new TextDecoder().decode(entries['manifest.sii']);
    expect(manifest).toContain('SiiNunit');
    expect(manifest).toContain('mod_package : .latest');
    expect(manifest).not.toMatch(/mod_package\s*:\s*bp_/i);
    expect(manifest).toContain(`package_version: "${patch.packageVersion}"`);
    expect(manifest).toContain(`display_name: "Blocky Driver Custom Skin ${patch.contentId}"`);
    expect(manifest).toContain('author: "unioncyclist"');
    expect(manifest).toContain('category[]: "models"');
    expect(manifest).toContain('description_file: "description.txt"');
    expect(manifest).not.toContain('Blocky Passenger');
    expect(manifest).not.toContain(skin.id);

    const description = new TextDecoder().decode(entries['description.txt']);
    expect(description).toContain('Blocky Driver custom skin patch');
    expect(description).toContain('contains only 3 files');
    expect(description).toContain(TARGET);
    expect(description).toContain('Male and female coach drivers share this one skin');
    expect(description).toContain('Keep the Blocky Bus Driver main mod enabled');
    expect(description).toContain('place this patch above it');
    expect(description).toContain('Enable only one driver skin patch at a time');
    expect(description).toContain('completely exit and restart ETS2 to restore the default skin');
    expect(description).toContain('方块客车驾驶员自定义皮肤补丁');
    expect(description).toContain('仅包含 3 个文件');
    expect(description).toContain('男女客车驾驶员共用这张皮肤');
    expect(description).toContain('保持 Blocky Bus Driver 主模组启用，并将本补丁置于其上方');
    expect(description).toContain('同一时间只启用一个驾驶员换肤包');
    expect(description).toContain('停用本补丁并完全退出、重新启动 ETS2 即可恢复默认皮肤');
    expect(description).toContain('Requires Blocky Bus Driver 1.0 from Steam Workshop (item 3864542223)');
    expect(description).toContain('需要 Steam 创意工坊的 Blocky Bus Driver 1.0（工坊条目 3864542223）');

    const combined = `${manifest}\n${description}`;
    expect(combined).not.toContain('3840534418');

    const central = centralEntries(patch.bytes);
    expect(central.map((entry) => entry.name).sort()).toEqual(keys);
    expect(central.every((entry) => entry.method === 0)).toBe(true);
    const fixed = new Date(2026, 0, 1, 0, 0, 0);
    const expectedTime =
      (fixed.getHours() << 11) | (fixed.getMinutes() << 5) | (fixed.getSeconds() >> 1);
    const expectedDate =
      ((fixed.getFullYear() - 1980) << 9) | ((fixed.getMonth() + 1) << 5) | fixed.getDate();
    for (const entry of central) {
      expect(entry.time).toBe(expectedTime);
      expect(entry.date).toBe(expectedDate);
    }
  });

  it('is byte-for-byte deterministic for the same normalized skin', async () => {
    const first = await buildPatch(await valid(names[0]));
    const second = await buildPatch(await valid(names[0]));
    expect(second.filename).toBe(first.filename);
    expect(second.packageVersion).toBe(first.packageVersion);
    expect(second.contentId).toBe(first.contentId);
    expect(second.bytes).toEqual(first.bytes);
  });

  it('changes the content ID when the normalized attachment changes', async () => {
    const original = await valid(names[0]);
    const changed = { ...original, atlas: original.atlas.slice() };
    changed.atlas[(20 * 64 + 24) * 4 + 1] ^= 0x40;
    changed.digest = await sha256Hex(changed.atlas);
    const first = await buildPatch(original);
    const second = await buildPatch(changed);
    expect(second.contentId).not.toBe(first.contentId);
    expect(second.filename).not.toBe(first.filename);
    expect(second.bytes).not.toEqual(first.bytes);
  });

  it('requires exactly one inspected skin input', async () => {
    const original = await valid(names[0]);
    await expect(
      buildPatch({ ...original, digest: '' }),
    ).rejects.toThrow(TypeError);
  });
});
