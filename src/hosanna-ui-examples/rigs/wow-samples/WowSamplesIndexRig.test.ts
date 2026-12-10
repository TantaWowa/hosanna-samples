import { existsSync, readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  resolveWowSamplesIndexLayout,
  WOW_SAMPLE_CATALOG,
} from './WowSamplesIndexRig';

type JsonRecord = Record<string, unknown>;

describe('Wow Samples catalogue', () => {
  it('presents every premiere sample with unique customer-facing content', () => {
    expect(WOW_SAMPLE_CATALOG).toHaveLength(14);
    expect(new Set(WOW_SAMPLE_CATALOG.map(({ id }) => id)).size).toBe(
      WOW_SAMPLE_CATALOG.length
    );

    for (const sample of WOW_SAMPLE_CATALOG) {
      expect(sample.title.length, sample.id).toBeGreaterThan(4);
      expect(sample.eyebrow.length, sample.id).toBeGreaterThan(20);
      expect(sample.description.length, sample.id).toBeGreaterThan(100);
      expect(sample.previewUri, sample.id).toMatch(
        /^pkg:\/assets\/images\/wow-samples\/previews\/.+\.png$/
      );
      expect(
        existsSync(resolve(process.cwd(), sample.previewUri.replace('pkg:/', ''))),
        sample.previewUri
      ).toBe(true);
    }
  });

  it('keeps packaged catalogue previews inside the Roku image budget', () => {
    const previewBytes = WOW_SAMPLE_CATALOG.reduce((total, sample) => {
      const assetPath = resolve(
        process.cwd(),
        sample.previewUri.replace('pkg:/', '')
      );
      return total + statSync(assetPath).size;
    }, 0);

    expect(previewBytes).toBeLessThanOrEqual(1_700_000);
  });

  it('keeps Wow Samples as its own springboard section with Index first', () => {
    const springboard = readFileSync(
      resolve(process.cwd(), 'src/hosanna-ui-examples/rigs/ExampleSpringboard.ts'),
      'utf8'
    );
    const wowSectionStart = springboard.indexOf("title: 'Wow Samples'");
    const collectionViewsStart = springboard.indexOf("title: 'Collection Views'");
    const indexEntry = springboard.indexOf("{ label: 'Index', view: WowSamplesIndexRig }");

    expect(wowSectionStart).toBeGreaterThan(0);
    expect(indexEntry).toBeGreaterThan(wowSectionStart);
    expect(collectionViewsStart).toBeGreaterThan(indexEntry);
    expect(springboard).not.toContain('WOW · LUMEN');
  });

  it('launches catalogue experiences with the current rig state contract', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/hosanna-ui-examples/rigs/wow-samples/WowSamplesIndexRig.ts'),
      'utf8'
    );
    expect(source).not.toContain('showDeveloperBadge');
  });

  it('keeps the growing button catalogue inside a vertical focus scroller', () => {
    const source = readFileSync(
      resolve(process.cwd(), 'src/hosanna-ui-examples/rigs/wow-samples/WowSamplesIndexRig.ts'),
      'utf8'
    );
    expect(source).toContain(".id('wowSamplesMenuScroll')");
    expect(source).toContain('.verticalAlignment(ScrollVerticalAlignment.Floating)');

  });

  

  it('preserves the 1920×1080 TV premiere composition', () => {
    const layout = resolveWowSamplesIndexLayout();

    expect(layout).toMatchObject({
      width: 1920,
      height: 1080,
      accentWidth: 760,
      showDivider: true,
      headerX: 82,
      headerY: 44,
      menuX: 92,
      menuY: 190,
      menuWidth: 540,
      menuViewportHeight: 824,
      menuItemWidth: 520,
      menuItemHeight: 58,
      menuItemSpacing: 8,
      showDesktopChrome: true,
    });
  });
});
