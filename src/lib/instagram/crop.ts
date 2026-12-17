export type MirrorCropAspect = "4:5" | "1:1";

export interface CropFrameLayout {
  wFrac: number;
  hFrac: number;
  leftFrac: number;
  topFrac: number;
  maxShiftX: number;
  maxShiftY: number;
}

export function clamp(val: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, val));
}

/**
 * Pure cover-fit crop layout shared identically between the CSS mirror preview
 * and the 1200px high-resolution <canvas> print export.
 */
export function computeMirrorCropLayout(input: {
  naturalWidth: number;
  naturalHeight: number;
  aspect: MirrorCropAspect;
  zoom: number;
  panX: number;
  panY: number;
}): CropFrameLayout {
  const safeW = Math.max(1, input.naturalWidth);
  const safeH = Math.max(1, input.naturalHeight);
  const imgRatio = safeW / safeH;
  const viewRatio = input.aspect === "4:5" ? 0.8 : 1;
  const zoom = clamp(input.zoom, 1, 3);
  const panX = clamp(input.panX, -1, 1);
  const panY = clamp(input.panY, -1, 1);

  const baseWFrac = imgRatio > viewRatio ? imgRatio / viewRatio : 1;
  const baseHFrac = imgRatio > viewRatio ? 1 : viewRatio / imgRatio;

  const wFrac = baseWFrac * zoom;
  const hFrac = baseHFrac * zoom;

  const maxShiftX = Math.max(0, (wFrac - 1) / 2);
  const maxShiftY = Math.max(0, (hFrac - 1) / 2);

  const leftFrac = 0.5 + panX * maxShiftX - wFrac / 2;
  const topFrac = 0.5 + panY * maxShiftY - hFrac / 2;

  return { wFrac, hFrac, leftFrac, topFrac, maxShiftX, maxShiftY };
}

export function printableDimensionsLabel(aspect: MirrorCropAspect): string {
  return aspect === "4:5" ? '21" × 26.25" (4:5 post)' : '21" × 21" (1:1 square)';
}
