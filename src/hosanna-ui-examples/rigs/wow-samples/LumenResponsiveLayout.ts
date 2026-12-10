/** The showcase uses Roku's full-HD design coordinate space. */
export interface LumenResponsiveLayout {
  width: number;
  height: number;
}

export function createLumenResponsiveLayout(): LumenResponsiveLayout {
  return { width: 1920, height: 1080 };
}

export function getLumenLayoutSignature(layout: LumenResponsiveLayout): string {
  return `roku:${layout.width}x${layout.height}`;
}
