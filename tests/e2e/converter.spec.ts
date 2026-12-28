import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, test, type Page } from '@playwright/test';
import { unzipSync } from 'fflate';
import { inspectSkin } from '../../src/skin/layout';

const fixtures = join(fileURLToPath(new URL('..', import.meta.url)), 'fixtures');
const fixture = (name: string) => join(fixtures, name);
const fixtureBytes = (name: string) => readFileSync(fixture(name));
const validNames = ['skin-a-classic.png', 'skin-b-legacy.png', 'skin-c-classic.png'];
const validPaths = validNames.map(fixture);
const TARGET = 'material/blocky_driver/driver_skin.dds';
const BASE_URL = 'http://127.0.0.1:4174';

mkdirSync('test-results', { recursive: true });

async function waitForChecks(page: Page): Promise<void> {
  await expect(page.locator('.file-status.is-pending:visible')).toHaveCount(0, {
    timeout: 15_000,
  });
}

async function screenshotFromTop(page: Page, path: string): Promise<void> {
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(120);
  await page.screenshot({ path, fullPage: true });
}

async function openInChinese(page: Page): Promise<string[]> {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('#heroTitle')).toHaveText('让你的皮肤，坐上驾驶席。');
  return errors;
}

test('loads the Fluent single-slot converter with no errors or third-party requests', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (request) => requests.push(`${request.method()} ${request.url()}`));
  const errors = await openInChinese(page);

  await expect(page.locator('.brand-mark')).toHaveText('BD');
  await expect(page.locator('.hero-badge')).toHaveText('ETS2 · BLOCKY BUS DRIVER 1.0');
  await expect(page.locator('#generateButton')).toBeDisabled();
  await expect(page.locator('.queue-empty')).toBeVisible();
  await expect(page.locator('link[rel="stylesheet"]')).toHaveCount(1);
  await expect(page.locator('#previewStage')).toHaveAttribute('data-pose', 'seated');
  await expect(page.locator('#previewStage')).toHaveAttribute('data-empty', 'true');
  await expect(page.locator('#poseSeated')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#poseStanding')).toHaveAttribute('aria-pressed', 'false');

  await expect(page.locator('[data-i18n="outputTitle"]')).toHaveText('输出补丁结构（仅 3 个文件）');
  await expect(page.locator('.output-list li')).toHaveCount(3);
  const output = await page.locator('.output-list').innerText();
  expect(output).toContain('manifest.sii');
  expect(output).toContain('description.txt');
  expect(output).toContain(TARGET);
  await expect(page.locator('.spec-value')).toHaveText('256×256 · BC3/DXT5 · 9 级 mip');

  const compatibility = await page.locator('#compatibility').innerText();
  expect(compatibility).toContain('Blocky Bus Driver 1.0');
  expect(compatibility).toContain('3864542223');
  expect(compatibility).toContain('ETS2 1.62.3.3 · Coaches DLC');
  expect(compatibility).toContain(TARGET);
  expect(compatibility).toContain('Blocky Passenger 1.0');
  await expect(page.locator('#compatibility a[data-i18n="compatibilityId"]')).toHaveAttribute(
    'href',
    'https://steamcommunity.com/sharedfiles/filedetails/?id=3864542223',
  );
  const body = await page.locator('body').innerText();
  expect(body).not.toContain('3840534418');

  await expect(page.locator('.footer-copy')).toHaveText('Blocky Bus Driver · unioncyclist');
  await expect(page.locator('.footer-nav a')).toHaveCount(2);
  await expect(page.locator('.footer-nav a').nth(0)).toHaveAttribute(
    'href',
    'https://unioncyclist.github.io/',
  );
  await expect(page.locator('.footer-nav a').nth(1)).toHaveAttribute(
    'href',
    'https://unioncyclist.github.io/Blocky-Passenger/',
  );
  await screenshotFromTop(page, 'test-results/home-desktop.png');

  for (const request of requests) {
    expect(request.startsWith('GET ')).toBe(true);
    expect(new URL(request.slice(4)).origin).toBe(BASE_URL);
  }
  expect(errors).toEqual([]);
});

test('uploads one skin, switches seated/standing and views, and downloads the exact three-file patch', async ({ page }) => {
  const errors = await openInChinese(page);
  await page.locator('#fileInput').setInputFiles([validPaths[0]]);
  await waitForChecks(page);

  await expect(page.locator('.file-item')).toHaveCount(1);
  await expect(page.locator('.file-item.is-invalid')).toHaveCount(0);
  await expect(page.locator('.file-name')).toHaveText('skin-a-classic.png');
  await expect(page.locator('#generateButton')).toBeEnabled();
  await expect(page.locator('#previewStage')).toHaveAttribute('data-empty', 'false');
  await expect(page.locator('#previewCanvas')).toBeVisible();
  await expect(page.locator('#previewStage')).toHaveAttribute('data-pose', 'seated');
  await expect(page.locator('#poseSeated')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#previewCaption')).toContainText('简化示意');
  await expect(page.locator('#previewCaption')).toContainText('PMD/动画');
  await expect(page.locator('#previewCaption')).toContainText('第二层');

  const canvas = page.locator('#previewCanvas');
  const seated = await canvas.screenshot();
  await page.locator('#poseStanding').click();
  await expect(page.locator('#previewStage')).toHaveAttribute('data-pose', 'standing');
  await expect(page.locator('#poseStanding')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#poseSeated')).toHaveAttribute('aria-pressed', 'false');
  await page.waitForTimeout(80);
  const standing = await canvas.screenshot();
  expect(standing.equals(seated)).toBe(false);

  await page.locator('#poseSeated').click();
  await expect(page.locator('#previewStage')).toHaveAttribute('data-pose', 'seated');
  const front = await canvas.screenshot();
  await page.locator('#previewBack').click();
  await page.waitForTimeout(60);
  const back = await canvas.screenshot();
  expect(back.equals(front)).toBe(false);
  await page.locator('#previewReset').click();
  await page.waitForTimeout(60);
  const reset = await canvas.screenshot();
  expect(reset.equals(back)).toBe(false);
  await page.locator('#previewStage').screenshot({ path: 'test-results/preview-stage.png' });
  await screenshotFromTop(page, 'test-results/one-skin-desktop.png');

  await page.locator('#generateButton').click();
  await expect(page.locator('#resultPanel')).toBeVisible({ timeout: 20_000 });
  await expect(page.locator('#resultTitle')).toContainText(
    /BlockyDriver-Custom-[0-9a-f]{12}\.scs/,
  );
  await expect(page.locator('#resultMeta')).toContainText('3 个文件');

  const downloadPromise = page.waitForEvent('download');
  await page.locator('#downloadLink').click();
  const download = await downloadPromise;
  const suggested = download.suggestedFilename();
  expect(suggested).toMatch(/^BlockyDriver-Custom-[0-9a-f]{12}\.scs$/);
  const saved = await download.path();
  if (!saved) throw new Error('Download has no path');
  const bytes = readFileSync(saved);
  const entries = unzipSync(new Uint8Array(bytes));
  expect(Object.keys(entries).sort()).toEqual(['description.txt', 'manifest.sii', TARGET]);

  const dds = entries[TARGET];
  expect(dds).toHaveLength(87536);
  expect(String.fromCharCode(...dds.subarray(0, 4))).toBe('DDS ');
  const ddsView = new DataView(dds.buffer, dds.byteOffset, dds.byteLength);
  expect(ddsView.getUint32(12, true)).toBe(256);
  expect(ddsView.getUint32(16, true)).toBe(256);
  expect(ddsView.getUint32(28, true)).toBe(9);
  expect(ddsView.getUint32(84, true)).toBe(0x35545844);

  const idMatch = suggested.match(/^BlockyDriver-Custom-([0-9a-f]{12})\.scs$/);
  if (!idMatch) throw new Error('Unexpected download filename');
  const contentId = idMatch[1];
  const inspected = await inspectSkin(Uint8Array.from(fixtureBytes(validNames[0])));
  if (!inspected.ok) throw new Error(`Fixture failed inspection: ${inspected.issue.code}`);
  const expectedId = createHash('sha256')
    .update(
      JSON.stringify({
        format: 'bd-custom-skin-patch/1',
        baseVersion: '1.0',
        targetPath: TARGET,
        digest: inspected.skin.digest,
      }),
    )
    .digest('hex')
    .slice(0, 12);
  expect(contentId).toBe(expectedId);

  const manifest = new TextDecoder().decode(entries['manifest.sii']);
  expect(manifest).toContain('mod_package : .latest');
  expect(manifest).toContain(`package_version: "bd-custom-web-1.0-${contentId}"`);
  expect(manifest).toContain(`display_name: "Blocky Driver Custom Skin ${contentId}"`);
  expect(manifest).toContain('author: "unioncyclist"');
  expect(manifest).toContain('category[]: "models"');
  expect(manifest).toContain('description_file: "description.txt"');
  expect(manifest).not.toContain('3840534418');

  const description = new TextDecoder().decode(entries['description.txt']);
  expect(description).toContain('仅包含 3 个文件');
  expect(description).toContain(TARGET);
  expect(description).toContain('男女客车驾驶员共用这张皮肤');
  expect(description).toContain('保持 Blocky Bus Driver 主模组启用，并将本补丁置于其上方');
  expect(description).toContain('同一时间只启用一个驾驶员换肤包');
  expect(description).toContain('停用本补丁并完全退出、重新启动 ETS2 即可恢复默认皮肤');
  expect(description).toContain('Requires Blocky Bus Driver 1.0 from Steam Workshop (item 3864542223)');
  expect(description).toContain('需要 Steam 创意工坊的 Blocky Bus Driver 1.0（工坊条目 3864542223）');
  expect(description).not.toContain('3840534418');

  await screenshotFromTop(page, 'test-results/generated-desktop.png');
  expect(errors).toEqual([]);
});

test('rejects multi-file and invalid replacements without disturbing the current skin or patch', async ({ page }) => {
  const errors = await openInChinese(page);
  const firstBytes = readFileSync(fixture(validNames[0]));
  await page.locator('#fileInput').setInputFiles({
    name: 'first-skin.png',
    mimeType: 'image/png',
    buffer: firstBytes,
  });
  await waitForChecks(page);
  await expect(page.locator('.file-item')).toHaveCount(1);
  await expect(page.locator('.file-name')).toHaveText('first-skin.png');
  await expect(page.locator('#generateButton')).toBeEnabled();

  await page.locator('#generateButton').click();
  await expect(page.locator('#resultPanel')).toBeVisible({ timeout: 20_000 });
  const oldDownload = await page.locator('#downloadLink').getAttribute('download');
  expect(oldDownload).toMatch(/^BlockyDriver-Custom-[0-9a-f]{12}\.scs$/);
  if (!oldDownload) throw new Error('Previous download attribute missing');

  // A multi-file selection is rejected before reading any of its files.
  await page.locator('#fileInput').setInputFiles([
    { name: 'extra-one.png', mimeType: 'image/png', buffer: firstBytes },
    { name: 'extra-two.png', mimeType: 'image/png', buffer: firstBytes },
  ]);
  await expect(page.locator('#uploadMessage')).toBeVisible();
  await expect(page.locator('#uploadMessage')).toContainText('只接受 1 张皮肤');
  await expect(page.locator('#uploadMessage')).toContainText('2 个文件');
  await expect(page.locator('#uploadMessage')).toContainText('已有皮肤保持不变');
  await expect(page.locator('.file-item')).toHaveCount(1);
  await expect(page.locator('.file-name')).toHaveText('first-skin.png');
  await expect(page.locator('#resultPanel')).toBeVisible();
  await expect(page.locator('#downloadLink')).toHaveAttribute('download', oldDownload);
  await expect(page.locator('#generateButton')).toBeDisabled();

  // A single damaged/incomplete replacement is also ignored.
  await page.locator('#fileInput').setInputFiles(fixture('incomplete-arms.png'));
  await expect(page.locator('#uploadMessage')).toContainText('未通过检查');
  await expect(page.locator('#uploadMessage')).toContainText('手臂的基础层缺了模型需要使用的纹理像素');
  await expect(page.locator('.file-item')).toHaveCount(1);
  await expect(page.locator('.file-name')).toHaveText('first-skin.png');
  await expect(page.locator('#resultPanel')).toBeVisible();
  await expect(page.locator('#downloadLink')).toHaveAttribute('download', oldDownload);
  await expect(page.locator('#previewStage')).toHaveAttribute('data-empty', 'false');

  await page.locator('#fileInput').setInputFiles({
    name: 'too-big.png',
    mimeType: 'image/png',
    buffer: Buffer.alloc(1024 * 1024 + 1),
  });
  await expect(page.locator('#uploadMessage')).toContainText('超过 1 MiB');
  await expect(page.locator('.file-item')).toHaveCount(1);
  await expect(page.locator('.file-name')).toHaveText('first-skin.png');
  await expect(page.locator('#resultPanel')).toBeVisible();

  // A valid new PNG replaces the single slot and invalidates the old download.
  await page.locator('#fileInput').setInputFiles({
    name: 'replacement-legacy.png',
    mimeType: 'image/png',
    buffer: fixtureBytes(validNames[1]),
  });
  await waitForChecks(page);
  await expect(page.locator('.file-item')).toHaveCount(1);
  await expect(page.locator('.file-name')).toHaveText('replacement-legacy.png');
  await expect(page.locator('.file-list')).toContainText('旧版 64×32 · 已自动镜像补齐左右肢体');
  await expect(page.locator('#uploadMessage')).toBeHidden();
  await expect(page.locator('#resultPanel')).toBeHidden();
  await expect(page.locator('#downloadLink')).not.toHaveAttribute('download', /./);
  await expect(page.locator('#generateButton')).toBeEnabled();
  await expect(page.locator('#buildHint')).toContainText('旧补丁已作废');
  await expect(page.locator('#previewStage')).toHaveAttribute('data-empty', 'false');

  await page.locator('#generateButton').click();
  await expect(page.locator('#resultPanel')).toBeVisible({ timeout: 20_000 });
  const newDownload = await page.locator('#downloadLink').getAttribute('download');
  expect(newDownload).toMatch(/^BlockyDriver-Custom-[0-9a-f]{12}\.scs$/);
  expect(newDownload).not.toBe(oldDownload);
  expect(errors).toEqual([]);
});

test('reports clear reasons for invalid PNGs, over-limit files and non-PNG input', async ({ page }) => {
  const errors = await openInChinese(page);
  const cases: Array<{ name: string; issue: string; buffer?: Buffer }> = [
    { name: 'incomplete-arms.png', issue: '手臂的基础层缺了模型需要使用的纹理像素' },
    { name: 'wrong-size.png', issue: '128×128' },
    { name: 'corrupt-crc.png', issue: 'PNG 文件损坏或结构无效' },
    { name: 'animated-rejected.png', issue: '动画 PNG' },
    { name: 'transparent-rejected.png', issue: '基础层的身体贴图存在透明像素' },
    {
      name: 'not-a-skin.txt',
      issue: '这不是 PNG 文件',
      buffer: Buffer.from('not a png'),
    },
    {
      name: 'too-big.png',
      issue: '超过 1 MiB',
      buffer: Buffer.alloc(1024 * 1024 + 1),
    },
  ];

  for (const entry of cases) {
    if (entry.buffer) {
      await page.locator('#fileInput').setInputFiles({
        name: entry.name,
        mimeType: entry.name.endsWith('.png') ? 'image/png' : 'text/plain',
        buffer: entry.buffer,
      });
    } else {
      await page.locator('#fileInput').setInputFiles(fixture(entry.name));
    }
    await expect(page.locator('#uploadMessage')).toContainText(entry.issue);
    await waitForChecks(page);
    await expect(page.locator('.file-item')).toHaveCount(0);
    await expect(page.locator('#generateButton')).toBeDisabled();
    await expect(page.locator('#previewStage')).toHaveAttribute('data-empty', 'true');
  }
  expect(errors).toEqual([]);
});

test('switches language, stores bd-lang and clears the uploaded skin on reload', async ({ page }) => {
  const errors = await openInChinese(page);
  await page.locator('#langToggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#heroTitle')).toHaveText('Put your skin in the driver’s seat.');
  await expect(page.locator('#langLabel')).toHaveText('中文');
  await expect(page.locator('#generateButton')).toContainText('Build driver skin patch');
  expect(await page.evaluate(() => localStorage.getItem('bd-lang'))).toBe('en');
  await expect(page.locator('h1')).toHaveCount(1);

  await page.locator('#fileInput').setInputFiles([validPaths[0]]);
  await waitForChecks(page);
  await expect(page.locator('.file-item')).toHaveCount(1);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#heroTitle')).toHaveText('Put your skin in the driver’s seat.');
  await expect(page.locator('.file-item')).toHaveCount(0);
  await expect(page.locator('.queue-empty')).toBeVisible();
  await expect(page.locator('#previewStage')).toHaveAttribute('data-empty', 'true');
  await page.locator('#langToggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  await expect(page.locator('#heroTitle')).toHaveText('让你的皮肤，坐上驾驶席。');
  expect(errors).toEqual([]);
});

test('falls back to bp-lang when bd-lang is absent, then stores bd-lang on toggle', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.removeItem('bd-lang');
      localStorage.setItem('bp-lang', 'en');
    } catch {
      // Storage is optional.
    }
  });
  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('#heroTitle')).toHaveText('Put your skin in the driver’s seat.');
  const initial = await page.evaluate(() => ({
    bd: localStorage.getItem('bd-lang'),
    bp: localStorage.getItem('bp-lang'),
  }));
  expect(initial).toEqual({ bd: null, bp: 'en' });

  await page.locator('#langToggle').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
  const stored = await page.evaluate(() => ({
    bd: localStorage.getItem('bd-lang'),
    bp: localStorage.getItem('bp-lang'),
  }));
  expect(stored).toEqual({ bd: 'zh', bp: 'en' });
});

test('switches to dark theme and keeps wu-theme across reload', async ({ page }) => {
  await openInChinese(page);
  await page.locator('#themeToggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#themeColor')).toHaveAttribute('content', '#141414');
  await expect(page.locator('#themeToggle')).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#themeToggleLabel')).toHaveText('浅色');
  expect(await page.evaluate(() => localStorage.getItem('wu-theme'))).toBe('dark');
  await page.waitForTimeout(350);
  await screenshotFromTop(page, 'test-results/home-dark.png');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.locator('#heroTitle')).toHaveText('让你的皮肤，坐上驾驶席。');
  await page.locator('#themeToggle').click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.getItem('wu-theme'))).toBe('light');
});

test('keeps a usable 390px mobile layout with accessible controls and no horizontal overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openInChinese(page);
  await page.locator('#fileInput').setInputFiles([validPaths[0]]);
  await waitForChecks(page);
  await expect(page.locator('#generateButton')).toBeEnabled();
  await expect(page.locator('#browseButton')).toBeVisible();
  await expect(page.locator('#poseSeated')).toBeVisible();
  await expect(page.locator('#poseStanding')).toBeVisible();
  await expect(page.locator('#themeToggle')).toHaveAttribute('aria-label', /主题/);
  await expect(page.locator('#previewCanvas')).toHaveAttribute('aria-label', /可旋转/);
  await expect(page.locator('#previewStage')).toHaveAttribute('data-empty', 'false');
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
  await screenshotFromTop(page, 'test-results/mobile.png');
});

test('falls back to the expanded 64×64 atlas when WebGL is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    (HTMLCanvasElement.prototype as unknown as { getContext: typeof original }).getContext = function (
      this: HTMLCanvasElement,
      type: string,
      ...args: unknown[]
    ) {
      if (type.startsWith('webgl')) return null;
      return original.call(this, type, ...(args as never[]));
    } as typeof original;
  });
  await openInChinese(page);
  await page.locator('#fileInput').setInputFiles([validPaths[0]]);
  await waitForChecks(page);
  await expect(page.locator('#previewStage')).toHaveAttribute('data-empty', 'false');
  await expect(page.locator('#previewFallback')).toBeVisible();
  await expect(page.locator('#previewFallback')).toHaveAttribute('data-ready', 'true');
  await expect(page.locator('#previewCanvas')).toBeHidden();
  await expect(page.locator('#previewNoWebgl')).toBeVisible();
  await expect(page.locator('#generateButton')).toBeEnabled();
  await page.locator('#previewStage').screenshot({ path: 'test-results/preview-fallback.png' });
});
