import { HosannaAppUtils } from '@hs-src/hosanna-ui/lib/HosannaAppUtils';

const TOUCH_ADAPTER = 'touch';
const NON_TOUCH_ONLY_ADAPTERS = ['keyboard', 'remote', 'roku', 'mouse', 'webkeyboard'];

function getLaunchAdapters(): string {
  try {
    const app = HosannaAppUtils.getApp() as unknown as { launchArgs?: { adapters?: unknown } } | undefined;
    const adapters = app?.launchArgs?.adapters;
    return typeof adapters === 'string' ? adapters : '';
  } catch (_err) {
    return '';
  }
}

function hasAdapter(adapters: string, adapterName: string): boolean {
  const parts = adapters.split(',');
  for (let i = 0; i < parts.length; i++) {
    if (parts[i].trim().toLowerCase() === adapterName) return true;
  }
  return false;
}

export function isHosannaChannelTouchOnlyMode(): boolean {
  const adapters = getLaunchAdapters();
  if (adapters !== '') {
    if (!hasAdapter(adapters, TOUCH_ADAPTER)) return false;
    for (let i = 0; i < NON_TOUCH_ONLY_ADAPTERS.length; i++) {
      if (hasAdapter(adapters, NON_TOUCH_ONLY_ADAPTERS[i])) return false;
    }
    return true;
  }

  return false;
}
