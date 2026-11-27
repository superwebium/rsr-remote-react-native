/** SmartShot's device-independent exposure planning. No camera I/O here. */
export type MotionStyle = 'frozen' | 'dynamic' | 'artistic';
export type CalibrationMode = 'quick' | 'advanced';

export const captureDefaults = {
  timerSeconds: 10,
  burstCount: 60,
  burstDurationSeconds: 6,
  quickMaxFrames: 1,
  advancedMaxFrames: 4,
  advancedBudgetMs: 20_000,
} as const;

export const shutterTargets: Record<MotionStyle, readonly [number, number]> = {
  frozen: [1 / 1000, 1 / 500],
  dynamic: [1 / 250, 1 / 125],
  artistic: [1 / 60, 1 / 30],
};

export interface ExposureSample {
  shutterSeconds: number;
  iso: number;
  /** Desired exposure increase in stops, supplied by a calibrated image analyzer. */
  correctionEv: number;
}

export interface ManualCapabilities {
  /** Only values confirmed available in the actual target camera mode. */
  shutterSeconds: readonly number[];
  iso: readonly number[];
  /** True only if fixed ISO and fixed shutter can be used together. */
  fixedExposureConfirmed: boolean;
}

export type ExposurePlan =
  | { kind: 'unsupported'; reason: 'manual-exposure-unavailable' | 'no-valid-settings' }
  | {
      kind: 'manual';
      shutterSeconds: number;
      iso: number;
      residualEv: number;
      motionTargetMet: boolean;
      exposureTargetMet: boolean;
    };

const positive = (value: number) => Number.isFinite(value) && value > 0;

/**
 * First-order estimate assuming the same aperture, scene and exposure response.
 * Positive residual EV means more exposure is still needed.
 * Does not infer scene brightness or JPEG correction on its own.
 */
export function planExposure(
  sample: ExposureSample,
  style: MotionStyle,
  capabilities: ManualCapabilities,
): ExposurePlan {
  if (!positive(sample.shutterSeconds) || !positive(sample.iso) ||
      !Number.isFinite(sample.correctionEv)) {
    throw new RangeError('Invalid exposure sample');
  }
  if (!capabilities.fixedExposureConfirmed) {
    return { kind: 'unsupported', reason: 'manual-exposure-unavailable' };
  }
  const [fast, slow] = shutterTargets[style];
  const wanted = Math.log2(sample.shutterSeconds) + Math.log2(sample.iso) +
    sample.correctionEv;
  const candidates = capabilities.shutterSeconds.filter(positive).flatMap((shutterSeconds) =>
    capabilities.iso.filter(positive).map((iso) => {
      const residualEv = wanted - Math.log2(shutterSeconds) - Math.log2(iso);
      const motionPenalty = shutterSeconds < fast
        ? Math.log2(fast / shutterSeconds)
        : shutterSeconds > slow ? Math.log2(shutterSeconds / slow) : 0;
      return { shutterSeconds, iso, residualEv, motionPenalty };
    })
  );
  // Preserve the requested motion rendering before optimizing brightness.
  // Surface an exposure warning rather than silently sacrificing that rendering.
  candidates.sort((a, b) =>
    a.motionPenalty - b.motionPenalty ||
    Math.abs(a.residualEv) - Math.abs(b.residualEv) ||
    a.iso - b.iso
  );
  const best = candidates[0];
  if (!best) return { kind: 'unsupported', reason: 'no-valid-settings' };
  return {
    kind: 'manual',
    shutterSeconds: best.shutterSeconds,
    iso: best.iso,
    residualEv: best.residualEv,
    motionTargetMet: best.motionPenalty < 1e-9,
    exposureTargetMet: Math.abs(best.residualEv) <= 0.5,
  };
}
