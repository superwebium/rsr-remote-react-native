import { describe, expect, it } from 'vitest';
import { captureDefaults, planExposure } from './exposurePlanner';

const sample = { shutterSeconds: 1 / 250, iso: 800, correctionEv: 0 };
const caps = {
  shutterSeconds: [1 / 1000, 1 / 500, 1 / 250, 1 / 125, 1 / 60, 1 / 30],
  iso: [100, 200, 400, 800, 1600, 3200],
  fixedExposureConfirmed: true,
};

describe('SmartShot exposure planning', () => {
  it('preserves the requested timer and burst defaults', () => {
    expect(captureDefaults).toMatchObject({
      timerSeconds: 10, burstCount: 60, burstDurationSeconds: 6,
      quickMaxFrames: 1, advancedMaxFrames: 4,
    });
  });
  it('freezes movement while compensating through ISO', () => {
    expect(planExposure(sample, 'frozen', caps)).toMatchObject({
      kind: 'manual', shutterSeconds: 1 / 500, iso: 1600,
      motionTargetMet: true, exposureTargetMet: true,
    });
  });
  it('warns rather than silently choosing a slower shutter in low light', () => {
    expect(planExposure({ ...sample, correctionEv: 3 }, 'frozen', caps))
      .toMatchObject({ kind: 'manual', iso: 3200, motionTargetMet: true, exposureTargetMet: false });
  });
  it('selects a slower shutter for intentional blur', () => {
    expect(planExposure(sample, 'artistic', caps))
      .toMatchObject({ kind: 'manual', motionTargetMet: true, exposureTargetMet: true });
  });
  it('does not claim control when manual exposure is unavailable', () => {
    expect(planExposure(sample, 'frozen', { ...caps, fixedExposureConfirmed: false }))
      .toEqual({ kind: 'unsupported', reason: 'manual-exposure-unavailable' });
  });
  it('reports when the supported shutter speeds miss the artistic target', () => {
    expect(planExposure(sample, 'artistic', { ...caps, shutterSeconds: [1 / 250] }))
      .toMatchObject({ kind: 'manual', motionTargetMet: false });
  });
});
