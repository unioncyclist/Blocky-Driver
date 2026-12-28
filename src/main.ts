import { initialLanguage, translate, type Lang, type MessageKey } from './i18n';
import {
  BlockPreview,
  DEFAULT_PREVIEW_POSE,
  type PreviewPose,
} from './preview';
import {
  MAX_FILE_BYTES,
  MAX_FILES,
  type GeneratedPatch,
  type NormalizedSkin,
  type PatchSkinInput,
  type SkinInspection,
  type SkinIssue,
  type SkinIssueCode,
  type WorkerRequest,
  type WorkerResponse,
} from './types';

function byId<T extends HTMLElement = HTMLElement>(id: string): T {
  const node = document.getElementById(id);
  if (!node) throw new Error(`Missing element #${id}`);
  return node as T;
}

const root = document.documentElement;
const themeColor = byId<HTMLMetaElement>('themeColor');
const themeToggle = byId<HTMLButtonElement>('themeToggle');
const themeToggleLabel = byId<HTMLSpanElement>('themeToggleLabel');
const langToggle = byId<HTMLButtonElement>('langToggle');
const langLabel = byId<HTMLSpanElement>('langLabel');
const metaDescription = byId<HTMLMetaElement>('metaDescription');

const browseButton = byId<HTMLButtonElement>('browseButton');
const fileInput = byId<HTMLInputElement>('fileInput');
const uploadMessage = byId<HTMLDivElement>('uploadMessage');
const fileList = byId<HTMLUListElement>('fileList');
const queueCount = byId<HTMLParagraphElement>('queueCount');
const clearButton = byId<HTMLButtonElement>('clearButton');
const candidatePending = byId<HTMLParagraphElement>('candidatePending');

const previewStage = byId<HTMLDivElement>('previewStage');
const previewCanvas = byId<HTMLCanvasElement>('previewCanvas');
const previewFallback = byId<HTMLCanvasElement>('previewFallback');
const previewNoWebgl = byId<HTMLParagraphElement>('previewNoWebgl');
const previewFront = byId<HTMLButtonElement>('previewFront');
const previewBack = byId<HTMLButtonElement>('previewBack');
const previewReset = byId<HTMLButtonElement>('previewReset');
const poseSeated = byId<HTMLButtonElement>('poseSeated');
const poseStanding = byId<HTMLButtonElement>('poseStanding');

const generateButton = byId<HTMLButtonElement>('generateButton');
const generateButtonLabel = byId<HTMLSpanElement>('generateButtonLabel');
const buildHint = byId<HTMLSpanElement>('buildHint');
const resultPanel = byId<HTMLDivElement>('resultPanel');
const resultTitle = byId<HTMLHeadingElement>('resultTitle');
const resultMeta = byId<HTMLParagraphElement>('resultMeta');
const downloadLink = byId<HTMLAnchorElement>('downloadLink');

interface CurrentSkin {
  id: string;
  name: string;
  size: number;
  skin: NormalizedSkin;
  thumbUrl?: string;
}

type UploadNotice =
  | { kind: 'too-many'; count: number }
  | { kind: 'rejected'; name: string; issue: SkinIssue }
  | { kind: 'read'; name: string }
  | { kind: 'inspect-error' };

let lang: Lang = initialLanguage();
let current: CurrentSkin | null = null;
let reading = false;
let generating = false;
let nextItemId = 1;
let requestSerial = 0;
let revision = 0;
let selectionEpoch = 0;
let inspectionWorker: Worker | null = null;
let generateWorker: Worker | null = null;
let invalidatedNotice = false;
let buildErrorDetail: string | null = null;
let generated: { patch: GeneratedPatch; url: string } | null = null;
let uploadNotice: UploadNotice | null = null;
let selectionQueue: Promise<void> = Promise.resolve();
let pose: PreviewPose = DEFAULT_PREVIEW_POSE;

const ISSUE_KEYS: Record<SkinIssueCode, MessageKey> = {
  'not-png': 'issueNotPng',
  'animated-png': 'issueAnimatedPng',
  'unsupported-png': 'issueUnsupportedPng',
  'invalid-png': 'issueInvalidPng',
  dimensions: 'issueDimensions',
  'incomplete-arms': 'issueIncompleteArms',
  'transparent-base': 'issueTransparentBase',
  'file-too-large': 'issueTooLarge',
};

const preview = new BlockPreview(previewCanvas, previewFallback);
previewNoWebgl.hidden = true;

function t(
  langValue: Lang,
  key: MessageKey,
  params?: Record<string, string | number>,
): string {
  return translate(langValue, key, params);
}

function issueText(issue: SkinIssue): string {
  return t(lang, ISSUE_KEYS[issue.code], {
    width: issue.width ?? '?',
    height: issue.height ?? '?',
  });
}

function formatNumber(value: number, digits = 3): string {
  return new Intl.NumberFormat(lang, { maximumFractionDigits: digits }).format(value);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kib = bytes / 1024;
  return `${formatNumber(kib, kib >= 100 ? 0 : 1)} KiB`;
}

function noticeText(notice: UploadNotice): string {
  switch (notice.kind) {
    case 'too-many':
      return t(lang, 'batchTooMany', { count: notice.count });
    case 'rejected':
      return t(lang, 'replaceRejected', {
        name: notice.name,
        reason: issueText(notice.issue),
      });
    case 'read':
      return t(lang, 'issueRead', { name: notice.name });
    case 'inspect-error':
      return t(lang, 'inspectError');
  }
}

/* ----------------------------------------------------------------- theming -- */

function readStoredTheme(): 'light' | 'dark' | null {
  try {
    const value = localStorage.getItem('wu-theme');
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function paintStoredTheme(value: string): void {
  try {
    localStorage.setItem('wu-theme', value);
  } catch {
    // Blocked storage still leaves the in-memory theme working.
  }
}

function applyTheme(mode: string, persist: boolean): void {
  const isDark = mode === 'dark';
  root.dataset.theme = isDark ? 'dark' : 'light';
  root.style.colorScheme = isDark ? 'dark' : 'light';
  themeColor.setAttribute('content', isDark ? '#141414' : '#f3f3f3');
  const action = isDark ? t(lang, 'themeToLight') : t(lang, 'themeToDark');
  themeToggle.setAttribute('aria-pressed', String(isDark));
  themeToggle.setAttribute('aria-label', action);
  themeToggle.setAttribute('title', action);
  themeToggleLabel.textContent = isDark
    ? t(lang, 'themeLightLabel')
    : t(lang, 'themeDarkLabel');
  if (persist) paintStoredTheme(root.dataset.theme);
}

themeToggle.addEventListener('click', () => {
  applyTheme(root.dataset.theme === 'dark' ? 'light' : 'dark', true);
});

const systemDark = window.matchMedia('(prefers-color-scheme: dark)');
systemDark.addEventListener('change', (event) => {
  if (!readStoredTheme()) applyTheme(event.matches ? 'dark' : 'light', false);
});

/* --------------------------------------------------------------- language --- */

function applyLanguage(): void {
  root.lang = lang === 'zh' ? 'zh-CN' : 'en';
  document.title = t(lang, 'pageTitle');
  metaDescription.setAttribute('content', t(lang, 'metaDescription'));
  for (const node of document.querySelectorAll<HTMLElement>('[data-i18n]')) {
    const key = node.dataset.i18n as MessageKey | undefined;
    if (key) node.textContent = t(lang, key);
  }
  for (const node of document.querySelectorAll<HTMLElement>('[data-i18n-aria-label]')) {
    const key = node.dataset.i18nAriaLabel as MessageKey | undefined;
    if (key) node.setAttribute('aria-label', t(lang, key));
  }
  langLabel.textContent = t(lang, 'langSwitch');
  langToggle.setAttribute('aria-label', t(lang, 'langSwitchAria'));
  applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
  renderAll();
}

langToggle.addEventListener('click', () => {
  lang = lang === 'zh' ? 'en' : 'zh';
  try {
    localStorage.setItem('bd-lang', lang);
  } catch {
    // Preference storage is optional.
  }
  applyLanguage();
});

/* --------------------------------------------------------------- workers ---- */

function terminateInspectionWorker(): void {
  if (inspectionWorker) {
    inspectionWorker.terminate();
    inspectionWorker = null;
  }
}

function terminateGenerateWorker(): void {
  if (generateWorker) {
    generateWorker.terminate();
    generateWorker = null;
  }
}

/** Only valid replacements or explicit removals invalidate committed output. */
function beginCommittedMutation(): void {
  revision++;
  selectionEpoch++;
  terminateInspectionWorker();
  terminateGenerateWorker();
  generating = false;
  reading = false;
  invalidatedNotice = generated !== null;
  if (generated) {
    URL.revokeObjectURL(generated.url);
    generated = null;
  }
  buildErrorDetail = null;
}

/* -------------------------------------------------------------- file input -- */

function queueSelection(files: FileList | File[]): void {
  const snapshot = Array.from(files);
  if (!snapshot.length) return;
  selectionQueue = selectionQueue
    .then(() => handleSelection(snapshot))
    .catch(() => {
      reading = false;
      terminateInspectionWorker();
      uploadNotice = { kind: 'inspect-error' };
      renderAll();
    });
}

async function handleSelection(files: File[]): Promise<void> {
  const epoch = ++selectionEpoch;
  terminateInspectionWorker();

  if (files.length > MAX_FILES) {
    // Reject before touching the committed skin or any generated patch.
    reading = false;
    uploadNotice = { kind: 'too-many', count: files.length };
    renderAll();
    return;
  }

  const file = files[0];
  const name = file.name || 'PNG';
  if (file.size > MAX_FILE_BYTES) {
    reading = false;
    uploadNotice = {
      kind: 'rejected',
      name,
      issue: { code: 'file-too-large' },
    };
    renderAll();
    return;
  }

  uploadNotice = null;
  reading = true;
  renderAll();

  let bytes: Uint8Array;
  try {
    bytes = new Uint8Array(await file.arrayBuffer());
  } catch {
    if (epoch !== selectionEpoch) return;
    reading = false;
    uploadNotice = { kind: 'read', name };
    renderAll();
    return;
  }
  if (epoch !== selectionEpoch) return;

  const itemId = `skin-${nextItemId++}`;
  const requestId = `inspect-${epoch}-${++requestSerial}`;
  let worker: Worker;
  try {
    worker = new Worker(new URL('./workers/converter.worker.ts', import.meta.url), {
      type: 'module',
    });
  } catch {
    reading = false;
    uploadNotice = { kind: 'inspect-error' };
    renderAll();
    return;
  }
  inspectionWorker = worker;
  worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    if (
      inspectionWorker !== worker ||
      epoch !== selectionEpoch ||
      event.data.requestId !== requestId
    ) {
      return;
    }
    worker.terminate();
    inspectionWorker = null;
    reading = false;
    if (event.data.type === 'error') {
      uploadNotice = { kind: 'inspect-error' };
      renderAll();
      return;
    }
    if (event.data.type !== 'inspected') return;
    const inspection: SkinInspection | undefined = event.data.results[0]?.inspection;
    if (inspection && inspection.ok) {
      const next: CurrentSkin = {
        id: itemId,
        name,
        size: file.size,
        skin: inspection.skin,
        thumbUrl: atlasThumbnail(inspection.skin.atlas),
      };
      beginCommittedMutation();
      current = next;
      uploadNotice = null;
      renderAll();
      return;
    }
    const issue: SkinIssue =
      inspection && !inspection.ok ? inspection.issue : { code: 'invalid-png' };
    uploadNotice = { kind: 'rejected', name, issue };
    renderAll();
  };
  worker.onerror = () => {
    if (inspectionWorker !== worker || epoch !== selectionEpoch) return;
    worker.terminate();
    inspectionWorker = null;
    reading = false;
    uploadNotice = { kind: 'inspect-error' };
    renderAll();
  };
  const request: WorkerRequest = {
    type: 'inspect',
    requestId,
    files: [{ id: itemId, bytes }],
  };
  worker.postMessage(request);
  renderAll();
}

function atlasThumbnail(atlas: Uint8Array): string {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext('2d');
  if (!context) return '';
  const image = context.createImageData(64, 64);
  image.data.set(atlas);
  context.putImageData(image, 0, 0);
  return canvas.toDataURL('image/png');
}

fileInput.addEventListener('change', () => {
  if (fileInput.files) queueSelection(fileInput.files);
  fileInput.value = '';
});

browseButton.addEventListener('click', () => fileInput.click());

browseButton.addEventListener('dragenter', (event) => {
  event.preventDefault();
  browseButton.classList.add('is-dragging');
});
browseButton.addEventListener('dragover', (event) => {
  event.preventDefault();
  if (event.dataTransfer) event.dataTransfer.dropEffect = 'copy';
  browseButton.classList.add('is-dragging');
});
browseButton.addEventListener('dragleave', (event) => {
  if (!browseButton.contains(event.relatedTarget as Node | null)) {
    browseButton.classList.remove('is-dragging');
  }
});
browseButton.addEventListener('drop', (event) => {
  event.preventDefault();
  event.stopPropagation();
  browseButton.classList.remove('is-dragging');
  if (event.dataTransfer?.files.length) queueSelection(event.dataTransfer.files);
});
window.addEventListener('dragover', (event) => event.preventDefault());
window.addEventListener('drop', (event) => event.preventDefault());

function removeCurrent(): void {
  if (!current && !reading) return;
  beginCommittedMutation();
  current = null;
  uploadNotice = null;
  renderAll();
}

clearButton.addEventListener('click', removeCurrent);

/* -------------------------------------------------------------- rendering ---- */

function addStatus(parent: HTMLElement, text: string, className: string): void {
  const status = document.createElement('p');
  status.className = `file-status ${className}`;
  status.textContent = text;
  parent.append(status);
}

function renderNotice(): void {
  if (!uploadNotice) {
    uploadMessage.hidden = true;
    uploadMessage.textContent = '';
    return;
  }
  uploadMessage.textContent = noticeText(uploadNotice);
  uploadMessage.hidden = false;
}

function renderFiles(): void {
  clearButton.hidden = current === null;
  candidatePending.hidden = !reading;

  if (!current) {
    queueCount.textContent = reading
      ? t(lang, 'statusChecking')
      : t(lang, 'uploadQueueEmpty');
    const empty = document.createElement('li');
    empty.className = 'queue-empty';
    empty.textContent = t(lang, 'uploadQueueEmpty');
    fileList.replaceChildren(empty);
    return;
  }

  queueCount.textContent = reading
    ? t(lang, 'statusChecking')
    : t(lang, 'uploadQueueCount', { count: 1 });

  const li = document.createElement('li');
  li.className = 'file-item';
  const row = document.createElement('div');
  row.className = 'file-row';

  let thumb: HTMLElement;
  if (current.thumbUrl) {
    const image = document.createElement('img');
    image.className = 'file-thumb';
    image.src = current.thumbUrl;
    image.alt = '';
    image.width = 42;
    image.height = 42;
    thumb = image;
  } else {
    const placeholder = document.createElement('span');
    placeholder.className = 'file-thumb';
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.textContent = 'PNG';
    thumb = placeholder;
  }

  const info = document.createElement('div');
  info.className = 'file-info';
  const name = document.createElement('p');
  name.className = 'file-name';
  name.textContent = current.name;
  const meta = document.createElement('p');
  meta.className = 'file-meta';
  meta.textContent = formatBytes(current.size);
  info.append(name, meta);

  addStatus(info, t(lang, 'statusReady'), 'is-ready');
  if (current.skin.upgradedLegacy) {
    addStatus(info, t(lang, 'statusLegacy'), 'is-ready');
  }
  if (current.skin.profile === 'slim64') {
    addStatus(info, t(lang, 'statusSlim'), 'is-warning');
  }
  if (current.skin.ignoredOutsideBase) {
    addStatus(info, t(lang, 'statusOverlay'), 'is-warning');
  }

  const remove = document.createElement('button');
  remove.className = 'icon-btn file-remove';
  remove.type = 'button';
  remove.textContent = '×';
  remove.setAttribute('aria-label', t(lang, 'uploadRemove', { name: current.name }));
  remove.addEventListener('click', removeCurrent);
  row.append(thumb, info, remove);
  li.append(row);
  fileList.replaceChildren(li);
}

function renderPreview(): void {
  previewStage.dataset.empty = current ? 'false' : 'true';
  if (!current) {
    preview.clear();
    previewNoWebgl.hidden = true;
    return;
  }
  preview.setSkin(current.skin.atlas);
  previewNoWebgl.hidden = preview.webglAvailable;
}

function canGenerate(): boolean {
  return !reading && !generating && !generated && current !== null;
}

function renderBuild(): void {
  generateButton.disabled = !canGenerate();
  generateButton.classList.toggle('is-busy', generating);
  generateButtonLabel.textContent = generating
    ? t(lang, 'generateBusy')
    : t(lang, 'generateButton');
  buildHint.classList.toggle('is-error', Boolean(buildErrorDetail));
  if (buildErrorDetail) {
    buildHint.textContent = t(lang, 'generateError', { message: buildErrorDetail });
  } else if (reading) {
    buildHint.textContent = t(lang, 'generateBlockedPending');
  } else if (!current) {
    buildHint.textContent = t(lang, 'generateBlockedEmpty');
  } else if (invalidatedNotice) {
    buildHint.textContent = t(lang, 'generateChanged');
  } else {
    buildHint.textContent = '';
  }

  resultPanel.hidden = !generated;
  if (generated) {
    resultTitle.textContent = t(lang, 'generateReady', {
      filename: generated.patch.filename,
    });
    resultMeta.textContent = t(lang, 'generateMeta', {
      size: formatBytes(generated.patch.bytes.length),
      files: generated.patch.fileCount,
    });
    downloadLink.href = generated.url;
    downloadLink.download = generated.patch.filename;
  } else {
    resultTitle.textContent = '';
    resultMeta.textContent = '';
    downloadLink.removeAttribute('href');
    downloadLink.removeAttribute('download');
  }
}

function renderAll(): void {
  renderNotice();
  renderFiles();
  renderPreview();
  renderBuild();
}

/* ------------------------------------------------------------------ pose ---- */

function renderPose(): void {
  const seated = pose === 'seated';
  poseSeated.setAttribute('aria-pressed', String(seated));
  poseStanding.setAttribute('aria-pressed', String(!seated));
  poseSeated.classList.toggle('is-active', seated);
  poseStanding.classList.toggle('is-active', !seated);
  previewStage.dataset.pose = pose;
  preview.setPose(pose);
}

poseSeated.addEventListener('click', () => {
  if (pose === 'seated') return;
  pose = 'seated';
  renderPose();
});

poseStanding.addEventListener('click', () => {
  if (pose === 'standing') return;
  pose = 'standing';
  renderPose();
});

/* -------------------------------------------------------------- generation -- */

generateButton.addEventListener('click', () => {
  if (generating) return;
  if (!canGenerate() || !current) return;
  const requestId = `generate-${revision}-${++requestSerial}`;
  const generationRevision = revision;
  const skin: PatchSkinInput = {
    id: current.id,
    digest: current.skin.digest,
    atlas: current.skin.atlas,
  };
  let worker: Worker;
  try {
    worker = new Worker(new URL('./workers/converter.worker.ts', import.meta.url), {
      type: 'module',
    });
  } catch {
    buildErrorDetail = 'Worker unavailable';
    renderAll();
    return;
  }
  generateWorker = worker;
  generating = true;
  invalidatedNotice = false;
  buildErrorDetail = null;
  const fail = (message: string) => {
    if (generateWorker !== worker || revision !== generationRevision) return;
    worker.terminate();
    generateWorker = null;
    generating = false;
    buildErrorDetail = message;
    renderAll();
  };
  worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    if (
      generateWorker !== worker ||
      generationRevision !== revision ||
      event.data.requestId !== requestId
    ) {
      return;
    }
    worker.terminate();
    generateWorker = null;
    generating = false;
    if (event.data.type !== 'generated') {
      buildErrorDetail =
        event.data.type === 'error' ? event.data.message : 'Unexpected worker reply';
      renderAll();
      return;
    }
    const patch = event.data.patch;
    const blob = new Blob([new Uint8Array(patch.bytes)], {
      type: 'application/octet-stream',
    });
    generated = { patch, url: URL.createObjectURL(blob) };
    buildErrorDetail = null;
    invalidatedNotice = false;
    renderAll();
  };
  worker.onerror = () => fail('Worker error');
  const request: WorkerRequest = { type: 'generate', requestId, skin };
  worker.postMessage(request);
  renderAll();
});

previewFront.addEventListener('click', () => preview.front());
previewBack.addEventListener('click', () => preview.back());
previewReset.addEventListener('click', () => preview.front());

window.addEventListener('beforeunload', () => {
  terminateInspectionWorker();
  terminateGenerateWorker();
  preview.dispose();
  if (generated) URL.revokeObjectURL(generated.url);
});

/* ------------------------------------------------------------------ start -- */

renderPose();
applyLanguage();
