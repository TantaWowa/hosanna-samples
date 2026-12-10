import { createHosannaTestTarget } from '@tantawowa/hosanna-tools/testing';
import config from '../hosanna-test.config';

export const testTarget = createHosannaTestTarget(config);
export const isBrowserTarget = testTarget.matches({ target: 'web' });
export const isDesktopWebTarget = testTarget.matches({ platform: 'browser', target: 'web' });
export const isWebTvPlatformContractTarget =
  process.env.HS_TEST_WEB_TV_CONTRACT === '1' && (
    testTarget.matches({ platform: ['browser'], target: 'web' }) ||
    false
  );
export const isTouchBrowserTarget = testTarget.matches({
  platform: ['browser'],
  target: 'web',
});
export const isRokuDeviceTarget = testTarget.matches({ platform: 'roku', target: 'device' });
export const isPlatformCertificationTarget = isRokuDeviceTarget;
export const isRenderingCertificationTarget =
  (process.env.HS_RENDERING_CERTIFICATION === '1' ||
    process.env.HS_TV_VISUAL_REGRESSION === '1') && (
    isDesktopWebTarget ||
    false ||
    isRokuDeviceTarget
  );
export const isTvRenderingRegressionTarget = isRenderingCertificationTarget;
