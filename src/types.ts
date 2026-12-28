export const MAX_FILES = 1;
export const MAX_FILE_BYTES = 1024 * 1024;

/** The verified Blocky Bus Driver 1.0 external skin contract. */
export const SUPPORTED_BASE = Object.freeze({
  workshopId: '3864542223',
  packageVersion: '1.0',
  targetPath: 'material/blocky_driver/driver_skin.dds',
});

export type SkinIssueCode =
  | 'not-png'
  | 'animated-png'
  | 'unsupported-png'
  | 'invalid-png'
  | 'dimensions'
  | 'incomplete-arms'
  | 'transparent-base'
  | 'file-too-large';

export interface SkinIssue {
  code: SkinIssueCode;
  width?: number;
  height?: number;
}

export interface NormalizedSkin {
  atlas: Uint8Array;
  /** SHA-256 of the normalized 64 x 64 base-layer atlas. */
  digest: string;
  profile: 'legacy32' | 'classic64' | 'slim64';
  upgradedLegacy: boolean;
  ignoredOutsideBase: boolean;
}

export type SkinInspection =
  | { ok: true; skin: NormalizedSkin }
  | { ok: false; issue: SkinIssue };

export interface PatchSkinInput {
  id: string;
  digest: string;
  /** Normalized 64 x 64 opaque RGBA base-layer atlas. */
  atlas: Uint8Array;
}

export interface GeneratedPatch {
  bytes: Uint8Array;
  filename: string;
  packageVersion: string;
  contentId: string;
  targetPath: string;
  fileCount: number;
  textureBytes: number;
}

export interface InspectFileInput {
  id: string;
  bytes: Uint8Array;
}

export type WorkerRequest =
  | { type: 'inspect'; requestId: string; files: InspectFileInput[] }
  | { type: 'generate'; requestId: string; skin: PatchSkinInput };

export type WorkerResponse =
  | {
      type: 'inspected';
      requestId: string;
      results: Array<{ id: string; inspection: SkinInspection }>;
    }
  | {
      type: 'generated';
      requestId: string;
      patch: GeneratedPatch;
    }
  | {
      type: 'error';
      requestId: string;
      message: string;
    };
