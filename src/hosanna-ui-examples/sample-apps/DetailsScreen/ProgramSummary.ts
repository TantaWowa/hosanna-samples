// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { ProgramSummaryViewStruct, ProgramSummary } from '@hs-generated/hosanna-ui-examples/sample-apps/DetailsScreen/ProgramSummary-generated-struct';

export { ProgramSummaryViewStruct, ProgramSummary };


import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { BaseView } from '@hs-src/hosanna-ui/views/lib/BaseView';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { HGroup } from '@hs-src/hosanna-ui/views/groups/HGroup';
import { VGroup, VGroupView } from '@hs-src/hosanna-ui/views/groups/VGroup';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Spacer } from '@hs-src/hosanna-ui/views/groups/Spacer';
import { SGVerticalAlignment } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { Image } from '@hs-src/hosanna-ui/views/primitives/Image';
import { IProgressReportingItem } from '@hs-src/hosanna-ui/hosanna-api';
import { ActionButtonActionType, IProgramInfo, IProgramTag } from './details-screen-api';
import { ProgramProgressView } from './ProgramProgressView';
import { ProgramTag } from './ProgramTag';
import { AdvancedButton } from './additionalControls/AdvancedButton';
import { ActionButton } from './additionalControls/ActionButton';

export interface ProgramSummaryState extends ViewState {
  programInfo?: IProgramInfo;
  isInMyList?: boolean;
  collapsed?: boolean;
  /** Optional: e.g. push another screen to test aggregate hibernation / pooling */
  onPlayPress?: () => void;
}
@view('ProgramSummary')
export class ProgramSummaryView extends BaseView<ProgramSummaryState> {
  @state programInfo = {} as IProgramInfo;
  @state isInMyList = false;
  @state collapsed = false;
  @state onPlayPress?: () => void;


  private progressInfo: IProgressReportingItem = { position: 0, duration: 1 };
  private readonly COLLAPSED_MAX_LINES = 1;
  private readonly EXPANDED_MAX_LINES = 2;

  protected override getViews(): ViewStruct<ViewState>[] {
    this.prepareContentExperienceData();
    return [
      VGroup([
        this.getTitleView()
          .id('titleView'),

        Spacer({ height: 48 }),

        VGroup([
          //Summary Info
          HGroup(this.getSummaryInfoViews())
            .id('summaryInfoGroup')
            .canReceiveFocus(false)
            .itemSpacing(9)
            .height(30),

          Spacer({ height: 33 }),

          //Descritpiion
          Label({
            id: 'description',
            wrap: true,
            width: 800,
            height: 0,
            fontStyleKey: 'theme.fonts.text-regular-28',
            color: '#bfbfbf',
            maxLines: 4,
            text: this.programInfo?.shortDescription || '',
          }),

          Spacer({ height: 48 }),
        ])
          .id('collapsableBlock')
          .canReceiveFocus(false)
          .hidden(this.collapsed),

        Label({
          id: 'shortEpisodeInfo',
          text: this.programInfo?.heroEpisodeHeadingText ?? '',
          fontStyleKey: 'theme.fonts.text-bold-20',
          color: this.appConfig.get('theme.colors.grayscale100'),
          width: 600,
          height: 30,
          verticalAlignment: SGVerticalAlignment.Center,
        }),

        Spacer({ height: 21 }),

        // Buttons
        HGroup(this.getActionButtonViews())
          .id('buttonsGroup')
          .isInitialFocus()
          .itemSpacing(20)
          .height(50)
          .vertAlignment(SGVerticalAlignment.Bottom),

        Spacer({ height: 30 }),

        ProgramProgressView({
          id: 'progressView',
          progressInfo: this.progressInfo,
          showText: true,
          text: this.formatContentRemainingTime(this.progressInfo.position, this.progressInfo.duration),
          barWidth: 452,
        })
          .canReceiveFocus(false),
      ])
        .id('contentGroup')
    ];
  }

  getTitleView(): ViewStruct<ViewState> {
    if (this.programInfo?.titleTreament) {
      return Image({
        id: 'titleImage',
        imageUri: this.programInfo?.titleTreament,
        width: 699,
        height: 212
      })
    } else {
      return Label({
        id: 'titleText',
        fontStyleKey: 'theme.fonts.heading-56',
        width: 617,
        lineSpacing: 5,
        wrap: true,
        text: this.programInfo?.title,
        maxLines: this.collapsed ? this.COLLAPSED_MAX_LINES : this.EXPANDED_MAX_LINES,
      })
    }
  }

  getActionButtonViews(): ViewStruct<ViewState>[] {
    return [
      AdvancedButton({
        id: 'playButton',
        text: 'Play',
        styleKey: 'controls.Button.productVideo',
        iconUri: 'pkg:/assets/images/sampleApps/detailsScreen/play-solid@res.png',
        onClick: () => {
          this.onPlayPress?.();
        },
      }),

      AdvancedButton({
        id: 'restart',
        text: 'Restart',
        styleKey: 'controls.Button.productSecondary',
        iconUri: 'pkg:/assets/images/sampleApps/detailsScreen/back@res.png',
      }),

      ActionButton({
        id: 'dontLike',
        text: 'Dont\' like',
        iconUri: 'dont-like',
        isSelected: false,
        knownActionType: ActionButtonActionType.None,
      }),

      ActionButton({
        id: 'like',
        text: 'Like',
        iconUri: 'like',
        isSelected: false,
        knownActionType: ActionButtonActionType.Like,
      }),

      ActionButton({
        id: 'love',
        text: 'Love',
        iconUri: 'love',
        isSelected: true,
        knownActionType: ActionButtonActionType.Love,
      }),
    ];
  }

  private prepareContentExperienceData() {
    this.progressInfo = { duration: 1, position: 0.5 };
  }

  override measure() {
    this.calculatedHeight = this.getSubView<VGroupView>('contentGroup')?.calculatedHeight ?? 300;
  }

  private getSummaryInfoViews(): ViewStruct<ViewState>[] {
    if (!this.programInfo?.tags) {
      return [];
    }
    return this.programInfo?.tags?.map?.((tag: IProgramTag) => {
      return ProgramTag({
        id: tag.text,
        text: tag.text,
        styleKey: tag.styleKey,
      });
    });
  }

  private formatContentRemainingTime(position: number, duration: number): string {
    const remainingTime = duration - position;
    const hours = Math.floor(remainingTime / 3600);
    const minutes = Math.floor((remainingTime % 3600) / 60);

    if (remainingTime < 60) {
      return "less than 1m remaining";
    } else if (remainingTime < 3600) {
      return `${minutes}m remaining`;
    } else {
      return `${hours}h ${minutes}m remaining`;
    }
  }

}