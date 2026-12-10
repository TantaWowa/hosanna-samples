export const TV_RENDERING_CAPTURE_SIZE = Object.freeze({ width: 1920, height: 1080 });

export const TV_RENDERING_VISUAL_THRESHOLDS = Object.freeze({
  'rendering-text': 0.0001,
  'rendering-groups': 0.00001,
  'rendering-posters': 0.00005,
  'rendering-shapes': 0.0001,
  'rendering-masks': 0.00001,
  'rendering-clipping': 0.00001,
  'rendering-nine-patch': 0.00001,
  'rendering-collection-layouts': 0.0001,
  'rendering-collection-focus': 0.0001,
  'rendering-dialog-layering': 0.0001,
});

export type TvRenderingCheckpointName = keyof typeof TV_RENDERING_VISUAL_THRESHOLDS;

export function tvRenderingVisualThreshold(name: string): number {
  if (!(name in TV_RENDERING_VISUAL_THRESHOLDS)) {
    throw new Error(`Unknown TV rendering checkpoint ${JSON.stringify(name)}.`);
  }
  return TV_RENDERING_VISUAL_THRESHOLDS[name as TvRenderingCheckpointName];
}

export function tvRenderingChangedPixelBudget(name: TvRenderingCheckpointName): number {
  return Math.floor(
    TV_RENDERING_CAPTURE_SIZE.width *
    TV_RENDERING_CAPTURE_SIZE.height *
    TV_RENDERING_VISUAL_THRESHOLDS[name],
  );
}
