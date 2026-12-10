// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { LumenLanguageShowcaseRigViewStruct, LumenLanguageShowcaseRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenLanguageShowcaseRig-generated-struct';
// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import type { LumenLanguageShowcaseRigState } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/LumenLanguageShowcaseRig-generated-struct';

export { LumenLanguageShowcaseRigViewStruct, LumenLanguageShowcaseRig };

import { view } from '@hs-src/hosanna-ui/lib/decorators';
import { AppUtils } from '@hs-src/hosanna-bridge-lib/AppUtils';
import { NavController } from '@hs-src/hosanna-ui/views/aggregate-views/NavController';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { BaseLumenScreenView } from './BaseLumenScreen';
import { LumenLanguageBrowsePage } from './LumenLanguageBrowsePage';
import { getLumenLanguageLocale } from './LumenLanguageCompatibility';
import { normalizeLumenLanguageLocale } from './LumenLanguageContent';

@view('LumenLanguageShowcaseRig')
export class LumenLanguageShowcaseRigView extends BaseLumenScreenView<LumenLanguageShowcaseRigState> {
  protected readonly bundleName = 'lumen-language-showcase';

  private entranceLocale = 'en';
  private didCaptureEntranceLocale = false;

  protected override getLoadedViews(): ViewStruct<ViewState>[] {
    if (!this.didCaptureEntranceLocale) {
      this.didCaptureEntranceLocale = true;
      this.entranceLocale = getLumenLanguageLocale(
        this.appConfig,
        this.entranceLocale
      );
    }
    const app = AppUtils.resolve<{ launchArgs?: Record<string, unknown> }>('app', false);
    const requestedLocale = app?.launchArgs?.lumenLanguageLocale;
    let localeValue = getLumenLanguageLocale(
      this.appConfig,
      this.entranceLocale
    );
    if (typeof requestedLocale === 'string') {
      localeValue = requestedLocale;
    }
    const locale = normalizeLumenLanguageLocale(localeValue);
    if (locale !== getLumenLanguageLocale(this.appConfig, this.entranceLocale)) {
      this.appConfig.setLocale(locale);
    }
    const views: ViewStruct<ViewState>[] = [
      NavController({
        id: 'lumenLanguageNavController',
        initialView: LumenLanguageBrowsePage({
          id: 'lumenLanguageBrowsePage',
          locale,
        }),
      })
        .width(1920)
        .height(1080)
        .canReceiveFocus(true)
        .isInitialFocus(),
    ];
    return views;
  }

  override onUnmount(): void {
    if (
      this.didCaptureEntranceLocale
      && getLumenLanguageLocale(this.appConfig, this.entranceLocale)
        !== this.entranceLocale
    ) {
      this.appConfig.setLocale(this.entranceLocale);
    }
    this.didCaptureEntranceLocale = false;
    super.onUnmount();
  }

  protected override getInitialFocusId(): string {
    return 'lumenLanguageNavController';
  }
}
