import fs from 'node:fs';
import path from 'node:path';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CollectionViewDataSource } from '@hs-src/hosanna-list/CollectionViewDataSource';
import { prepareUITestEnv } from '@hs-src/hosanna-ui/lib/test-utils';
import { LumenAiSearchDemoRigView } from './LumenAiSearchDemoRig';
import { LumenAtmosphericRowsRigView } from './LumenAtmosphericRowsRig';
import { LumenCollectionJourneyHybridFloatingRigView } from './LumenCollectionJourneyHybridFloatingRig';
import { LumenCollectionJourneyRigView } from './LumenCollectionJourneyRig';
import { LumenMaskedWorldsRigView } from './LumenMaskedWorldsRig';
import { LumenMotionTheatreRigView } from './LumenMotionTheatreRig';
import { LumenRowFocusJourneyRigView } from './LumenRowFocusJourneyRig';
import { LumenSeasonPickerRigView } from './LumenSeasonPickerRig';
import { LumenSeasonStoryRigView } from './LumenSeasonStoryRig';
import { LumenStickySortGridRigView } from './LumenStickySortGridRig';

interface BundleBackedDataRig {
  dataSource: CollectionViewDataSource;
  onBundleLoaded(): void;
}





interface RigCase {
  name: string;
  create: () => unknown;
  
}

const bundleBackedRigCases: RigCase[] = [
  { name: 'AI search', create: () => new LumenAiSearchDemoRigView() },
  {
    name: 'collection journey',
    create: () => new LumenCollectionJourneyRigView(),
  },
  {
    name: 'hybrid collection journey',
    create: () => new LumenCollectionJourneyHybridFloatingRigView(),
  },
  {
    name: 'atmospheric rows',
    create: () => new LumenAtmosphericRowsRigView(),
  },
  {
    name: 'row-focus journey',
    create: () => new LumenRowFocusJourneyRigView(),
  },
  {
    name: 'masked worlds',
    create: () => new LumenMaskedWorldsRigView(),
  },
  {
    name: 'motion theatre',
    create: () => new LumenMotionTheatreRigView(),
  },
  {
    name: 'season story',
    create: () => new LumenSeasonStoryRigView(),
  },
  {
    name: 'season picker',
    create: () => new LumenSeasonPickerRigView(),
  },
  {
    name: 'sticky sort grid',
    create: () => new LumenStickySortGridRigView(),
  },
];

beforeEach(() => {
  prepareUITestEnv({
    __hs_container: {
      notificationCenter: {
        subscribe: vi.fn(),
        unsubscribe: vi.fn(),
        dispatch: vi.fn(),
      },
      appConfig: {
        resolveRowStyle: vi.fn(() => ({ success: true })),
      },
      viewManager: {
        registerControlWithError: vi.fn(),
      },
      viewFragmentProvider: {
        registerViewFragmentCallback: vi.fn(),
      },
    },
  });
  vi.stubGlobal(
    'ReadAsciiFile',
    vi.fn((uri: string) =>
      fs.readFileSync(
        path.resolve(
          process.cwd(),
          uri.replace(
            'cachefs:/hosanna-assets/lumen-wow/',
            'asset-bundles/lumen-wow/'
          )
        ),
        'utf8'
      )
    )
  );
});

describe('LUMEN pooled screen reuse', () => {
  it.each(bundleBackedRigCases)(
    'repopulates $name Roku data on every bundle-ready pass',
    ({ create }) => {
      const rig = create() as BundleBackedDataRig;

      rig.onBundleLoaded();
      const firstRows = rig.dataSource.getRows();
      const firstRowIds = firstRows.map((row) => row.id);
      expect(firstRowIds.length).toBeGreaterThan(0);

      

      rig.dataSource.clear();
      rig.onBundleLoaded();

      expect(rig.dataSource.getRows().map((row) => row.id)).toEqual(
        firstRowIds
      );
      expect(rig.dataSource.getRows()).not.toBe(firstRows);
      
    }
  );
});
