import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PREVIEW_POSE,
  PREVIEW_MODEL,
  PREVIEW_POSES,
  limbRotationsForPose,
  previewFaceUv,
  previewPlaneSize,
  type PreviewBlock,
} from '../src/preview';

const faceNames = ['front', 'back', 'right', 'left', 'top', 'bottom'] as const;

describe('block-driver preview geometry and UVs', () => {
  it('keeps six preview blocks with six textured faces each', () => {
    expect(PREVIEW_MODEL).toHaveLength(6);
    for (const block of PREVIEW_MODEL) {
      expect(block.faces.map((face) => face.name).sort()).toEqual([...faceNames].sort());
    }
  });

  it.each(PREVIEW_MODEL.map((block) => [block] as const))(
    'uses real box-face dimensions for preview block %#',
    (block: PreviewBlock) => {
      for (const faceName of faceNames) {
        const plane = previewPlaneSize(block.width, block.height, block.depth, faceName);
        if (faceName === 'top' || faceName === 'bottom') {
          expect(plane).toEqual({ width: block.width, height: block.depth });
        } else if (faceName === 'left' || faceName === 'right') {
          expect(plane).toEqual({ width: block.depth, height: block.height });
        } else {
          expect(plane).toEqual({ width: block.width, height: block.height });
        }
        expect(plane.width).toBeGreaterThan(0);
        expect(plane.height).toBeGreaterThan(0);
      }
    },
  );

  it('keeps neck and crotch caps flush with torso depth instead of using torso height', () => {
    const torso = PREVIEW_MODEL.find((block) => block.width === 8 && block.height === 12);
    expect(torso).toBeDefined();
    if (!torso) return;
    expect(previewPlaneSize(torso.width, torso.height, torso.depth, 'top').height).toBe(4);
    expect(previewPlaneSize(torso.width, torso.height, torso.depth, 'bottom').height).toBe(4);
    expect(previewPlaneSize(torso.width, torso.height, torso.depth, 'top').height).not.toBe(12);
  });

  it('maps every face rectangle inside the 64 x 64 atlas with the origin at top-left', () => {
    for (const block of PREVIEW_MODEL) {
      for (const face of block.faces) {
        expect(face.x).toBeGreaterThanOrEqual(0);
        expect(face.y).toBeGreaterThanOrEqual(0);
        expect(face.x + face.w).toBeLessThanOrEqual(64);
        expect(face.y + face.h).toBeLessThanOrEqual(64);
        const uv = previewFaceUv(face);
        expect(uv.u0).toBeGreaterThanOrEqual(0);
        expect(uv.u1).toBeLessThanOrEqual(1);
        expect(uv.vBottom).toBeGreaterThanOrEqual(0);
        expect(uv.vTop).toBeLessThanOrEqual(1);
        expect(uv.u0).toBeLessThan(uv.u1);
        expect(uv.vBottom).toBeLessThan(uv.vTop);
      }
    }
    const head = PREVIEW_MODEL[0];
    const headFront = head.faces.find((face) => face.name === 'front');
    expect(headFront).toBeDefined();
    if (!headFront) return;
    expect(previewFaceUv(headFront)).toEqual({
      u0: 8 / 64,
      u1: 16 / 64,
      vTop: 1 - 8 / 64,
      vBottom: 1 - 16 / 64,
    });
  });
});

describe('seated / standing preview pose switching', () => {
  it('defaults to the seated driver pose', () => {
    expect(DEFAULT_PREVIEW_POSE).toBe('seated');
    expect(PREVIEW_POSES.seated.legRaise).toBeLessThan(0);
    expect(PREVIEW_POSES.seated.armSwing).toBeLessThan(0);
    expect(PREVIEW_POSES.seated.forearmBend).toBeLessThan(0);
    expect(PREVIEW_POSES.seated.armInward).toBeGreaterThan(0);
  });

  it('resets every joint to zero in the standing pose', () => {
    expect(PREVIEW_POSES.standing).toEqual({
      armSwing: 0,
      forearmBend: 0,
      armInward: 0,
      legRaise: 0,
    });
    for (const side of [-1, 1] as const) {
      expect(limbRotationsForPose('standing', side)).toEqual({
        armSwingX: 0,
        armInwardZ: 0,
        forearmBendX: 0,
        legRaiseX: 0,
      });
    }
  });

  it('swings both arms forward and converges them symmetrically toward the wheel', () => {
    const right = limbRotationsForPose('seated', -1);
    const left = limbRotationsForPose('seated', 1);
    expect(right.armSwingX).toBeLessThan(0);
    expect(left.armSwingX).toBe(right.armSwingX);
    expect(right.forearmBendX).toBeLessThan(0);
    expect(left.forearmBendX).toBe(right.forearmBendX);
    // World +X is the character's left; the right arm rolls toward +X and
    // the left arm toward -X so both hands converge near the centre line.
    expect(right.armInwardZ).toBeGreaterThan(0);
    expect(left.armInwardZ).toBeLessThan(0);
    expect(right.armInwardZ).toBe(-left.armInwardZ);
    expect(right.legRaiseX).toBeLessThan(0);
    expect(left.legRaiseX).toBe(right.legRaiseX);
  });
});
