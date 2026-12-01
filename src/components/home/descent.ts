/** Fictional parody surface reading, mSv/h. Obviously not a real measurement. */
export const SURFACE_READING = 14.2
export const DIAL_MAX = 16
const SWEEP_DEG = 80

/** Needle angle in degrees for a reading (-80 at zero, +80 at dial max). */
export function needleAngle(reading: number): number {
  return -SWEEP_DEG + (reading / DIAL_MAX) * SWEEP_DEG * 2
}
