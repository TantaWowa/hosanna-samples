// eslint-disable-next-line @hosanna-eslint/no-hosanna-generated-imports
import { NinetyMatchCentreRigViewStruct, NinetyMatchCentreRig } from '@hs-generated/hosanna-ui-examples/rigs/wow-samples/NinetyMatchCentreRig-generated-struct';

export { NinetyMatchCentreRigViewStruct, NinetyMatchCentreRig };

import { Key } from '@hs-src/hosanna-bridge-core/api';
import type { HsInputEvent } from '@hs-src/hosanna-bridge-lib/IFocusManager';
import {
  ISGNContentNode,
  ISGNGroup,
  ISGNVideo,
  MediaType,
  SGHorizontalAlignment,
  SGVerticalAlignment,
  VideoControl,
} from '@hs-src/hosanna-bridge-targets/common/sg-api';
import { state, view } from '@hs-src/hosanna-ui/lib/decorators';
import { IAggregateView } from '@hs-src/hosanna-ui/views/aggregate-views/IAggregateView';
import { HosannaDeviceMetricsChangeEvent } from '@hs-src/hosanna-ui/lib/device-metrics-api';
import { Button } from '@hs-src/hosanna-ui/views/controls/Button';
import { Group } from '@hs-src/hosanna-ui/views/groups/Group';
import { ViewState, ViewStruct } from '@hs-src/hosanna-ui/views/lib/view-api';
import { Label } from '@hs-src/hosanna-ui/views/primitives/Label';
import { Rectangle } from '@hs-src/hosanna-ui/views/primitives/Rectangle';
import { Shape } from '@hs-src/hosanna-ui/views/primitives/Shape';
import { LoadingSpinner } from '../../controls/LoadingSpinner';
import { BaseVideoRigView } from '../video/BaseVideoRig';
import {
  advanceNinetyMatchMinute,
  formatNinetyMatchClock,
  getNinetyLatestTeamEvents,
  getNinetyMatchState,
  getNinetySourceSeekSeconds,
  NINETY_MATCH_DURATION_MINUTES,
  NINETY_MATCH_EVENTS,
  NINETY_TEAMS,
  NinetyMatchEvent,
  NinetyMatchState,
  NinetyMatchStats,
  NinetyTeamId,
} from './NinetyMatchModel';
import {
  ensureLumenWowAssetBundle,
  lumenWowAssetPath,
} from './LumenWowAssetBundle';
import {
  resolveWowResponsiveBreakpoint,
  WowResponsiveBreakpointLayout,
} from './WowResponsiveBreakpoints';

type NinetyPanelMode = 'formation' | 'stats';
type NinetyFocusArea = 'timeline' | 'panel';

interface FormationPoint {
  x: number;
  y: number;
}

interface StatRowDefinition {
  label: string;
  leftText: string;
  rightText: string;
  leftFraction: number;
  rightFraction: number;
}

const COLORS = {
  canvas: '#050A10',
  panel: '#071823',
  cyan: '#4DE6E8',
  coral: '#F05252',
  amber: '#FFB24A',
  primary: '#F3F5F7',
  secondary: '#AAB6C2',
};

const MATCH_CLOCK_TICK_MS = 250;
const MATCH_MINUTES_PER_TICK = 0.625;
const LOADED_FOCUS_RETRY_DELAY_MS = 16;
const LOADED_FOCUS_MAX_ATTEMPTS = 30;
const NINETY_MATCH_BUNDLE_NAME = 'ninety-match-centre';
const NINETY_MATCH_VIDEO_PATH = 'videos/wow-samples/ninety-match.mp4';
const NINETY_MATCH_VIDEO_URI = lumenWowAssetPath(NINETY_MATCH_VIDEO_PATH);
const TIMELINE_LEFT = 48;
const TIMELINE_TOP = 774;
const TIMELINE_WIDTH = 1824;
const TIMELINE_TRACK_LEFT = 34;
const TIMELINE_TRACK_WIDTH = 1756;

const NORTHPORT_FORMATION_POINTS: FormationPoint[] = [
  { x: 210, y: 288 },
  { x: 46, y: 230 },
  { x: 150, y: 230 },
  { x: 270, y: 230 },
  { x: 374, y: 230 },
  { x: 142, y: 170 },
  { x: 278, y: 170 },
  { x: 52, y: 105 },
  { x: 210, y: 105 },
  { x: 368, y: 105 },
  { x: 210, y: 42 },
];

const PORTMORE_FORMATION_POINTS: FormationPoint[] = [
  { x: 210, y: 288 },
  { x: 46, y: 230 },
  { x: 150, y: 230 },
  { x: 270, y: 230 },
  { x: 374, y: 230 },
  { x: 70, y: 160 },
  { x: 210, y: 160 },
  { x: 350, y: 160 },
  { x: 54, y: 70 },
  { x: 210, y: 70 },
  { x: 366, y: 70 },
];

const MOMENTUM = [
  0.12, 0.34, 0.72, 0.56, 0.88, 0.62, 0.24, -0.18, -0.54, -0.72,
  -0.42, -0.28, -0.08, 0.22, 0.48, 0.74, 0.58, 0.34, 0.12, -0.16,
];

@view('NinetyMatchCentreRig')
export class NinetyMatchCentreRigView extends BaseVideoRigView {
  @state private matchMinute = 8;
  @state private selectedTeam: NinetyTeamId = 'northport';
  @state private panelMode: NinetyPanelMode = 'formation';
  @state private focusArea: NinetyFocusArea = 'timeline';
  @state private isPlaying = true;
  @state private isVideoBundleLoaded = false;
  @state private videoBundleLoadError = '';

  protected override showUniversalBackButton = false;

  private clockTimer: ReturnType<typeof setInterval> | undefined;
  private playbackStartTimer: ReturnType<typeof setTimeout> | undefined;
  private loadedFocusTimer: ReturnType<typeof setTimeout> | undefined;
  private loadedFocusAttempt = 0;
  private videoBundleLoadAttempt = 0;
  private videoBundleLoadStarted = false;
  private hasAppeared = false;

  protected override createRenderer(): ISGNGroup {
    const layout = this.getResponsiveLayout();
    const renderer = CreateObject<ISGNGroup>('roSGNode', 'Group');
    const video = CreateObject<ISGNVideo>('roSGNode', 'Video');
    const content = CreateObject<ISGNContentNode>('roSGNode', 'ContentNode');

    content.url = '';
    content.streamFormat = MediaType.MP4;
    video.content = content;
    video.mediaType = MediaType.MP4;
    video.width = layout.width;
    video.height = layout.height;
    video.translation = [0, 0];
    video.visible = false;
    video.mute = true;
    video.loop = true;
    video.enableUI = false;
    video.notificationInterval = 0.25;
    // hs:exclude-from-platform roku
    video.render();

    this.videoComponent = video;
    this.videoContent = content;
    renderer.appendChild(video);
    this.activateBundledVideo();
    return renderer;
  }

  override applyStateChanges(nextState?: ViewState): void {
    super.applyStateChanges(nextState);
    this.keepVideoBehindOverlay();
  }

  private keepVideoBehindOverlay(): void {
    const renderer = this.renderer;
    const video = this.videoComponent;
    if (!renderer || !video || renderer.getChildCount() < 2) {
      return;
    }

    const firstChild = renderer.getChild(0);
    if (firstChild && !video.isSameNode(firstChild)) {
      renderer.removeChild(video);
      renderer.insertChild(video, 0);
    }
  }

  protected override getViews(): ViewStruct<ViewState>[] {
    if (!this.isVideoBundleLoaded) {
      return this.getVideoBundleLoadingViews();
    }
    const matchState = getNinetyMatchState(this.matchMinute);
    return [
      Group([
        Rectangle({ color: COLORS.canvas, width: 1920, height: 1080, opacity: 0.08 }),
        Rectangle({ color: '#000000', width: 1920, height: 150, opacity: 0.28 }),
        Rectangle({ color: '#02080E', width: 250, height: 1080, opacity: 0.14, translation: [1220, 0] }),
        Rectangle({ color: '#02080E', width: 180, height: 1080, opacity: 0.28, translation: [1300, 0] }),
        Rectangle({ color: COLORS.panel, width: 470, height: 1080, opacity: 0.94, translation: [1450, 0] }),
        Rectangle({ color: '#02080E', width: 1920, height: 338, opacity: 0.44, translation: [0, 742] }),
        this.buildBrand(),
        this.buildScoreRibbon(matchState),
        this.buildMatchCentre(matchState),
        this.buildEventCallout(matchState),
        this.buildTimeline(matchState),
        this.buildFooter(),
        Button({
          id: 'ninetyInputTarget',
          text: '',
          width: 1920,
          height: 1080,
          backgroundColor: '#00000000',
          color: '#00000000',
          expandOnFocus: false,
        })
          .opacity(0.001)
          .isInitialFocus()
          .onInputEvent((event) => this.handleInputEvent(event)),
      ])
        .id('ninetyMatchRoot')
        .width(1920)
        .height(1080),
    ];
  }

  protected override handleDeviceMetricsDidChange(
    event: HosannaDeviceMetricsChangeEvent
  ): void {
    super.handleDeviceMetricsDidChange(event);
    if (this.videoComponent) {
      this.videoComponent.width = event.current.designWidth;
      this.videoComponent.height = event.current.designHeight;
    }
  }

  private getResponsiveLayout(): WowResponsiveBreakpointLayout {
    return resolveWowResponsiveBreakpoint(
      this.getRigDesignWidth(),
      this.getRigDesignHeight()
    );
  }

  override onDidAddToAggregateView(view: IAggregateView): void {
    super.onDidAddToAggregateView(view);
    this.startVideoBundleLoad();
  }

  override onDidRemoveFromAggregateView(view: IAggregateView): void {
    this.videoBundleLoadAttempt++;
    this.videoBundleLoadStarted = false;
    this.hasAppeared = false;
    this.cancelLoadedControlFocus();
    super.onDidRemoveFromAggregateView(view);
  }

  override onAppear(): void {
    super.onAppear();
    this.hasAppeared = true;
    this.cancelPlaybackStart();
    if (this.isVideoBundleLoaded) {
      this.activateBundledVideo();
      this.startVideoPlayback(this.videoComponent);
      this.startClock();
      this.restoreLoadedControlFocus();
    }
  }

  override onInputEvent(event: HsInputEvent): void {
    if (event.isKeyPress && event.key === Key.Play) {
      event.preventDefault = true;
      if (this.isVideoBundleLoaded) {
        this.togglePlayback();
      }
      return;
    }

    if (event.isKeyPress && event.key === Key.Replay) {
      event.preventDefault = true;
      if (this.isVideoBundleLoaded) {
        this.resetTake();
      }
      return;
    }

    super.onInputEvent(event);
  }

  override onDisappear(): void {
    this.hasAppeared = false;
    this.stopClock();
    this.cancelPlaybackStart();
    this.cancelLoadedControlFocus();
    if (this.videoComponent) {
      this.videoComponent.control = VideoControl.Stop;
    }
    super.onDisappear();
  }

  override onUnmount(): void {
    this.stopClock();
    this.cancelPlaybackStart();
    this.cancelLoadedControlFocus();
    super.onUnmount();
  }

  override onWillReuse(): void {
    this.videoBundleLoadAttempt++;
    this.videoBundleLoadStarted = false;
    this.isVideoBundleLoaded = false;
    this.videoBundleLoadError = '';
    this.hasAppeared = false;
    this.stopClock();
    this.cancelPlaybackStart();
    this.cancelLoadedControlFocus();
    this.matchMinute = 8;
    this.selectedTeam = 'northport';
    this.panelMode = 'formation';
    this.focusArea = 'timeline';
    this.isPlaying = true;
    super.onWillReuse();
  }

  private startVideoBundleLoad(): void {
    if (this.videoBundleLoadStarted || this.isVideoBundleLoaded) {
      return;
    }
    this.videoBundleLoadStarted = true;
    this.videoBundleLoadError = '';
    this.videoBundleLoadAttempt++;
    const attempt = this.videoBundleLoadAttempt;

    ensureLumenWowAssetBundle(NINETY_MATCH_BUNDLE_NAME).then(
      () => {
        if (attempt !== this.videoBundleLoadAttempt) {
          return;
        }
        this.isVideoBundleLoaded = true;
        this.activateBundledVideo();
        if (this.hasAppeared) {
          this.startVideoPlayback(this.videoComponent);
          this.startClock();
          this.restoreLoadedControlFocus();
        }
      },
      (error: unknown) => {
        if (attempt !== this.videoBundleLoadAttempt) {
          return;
        }
        this.videoBundleLoadStarted = false;
        this.videoBundleLoadError = this.getVideoBundleLoadErrorMessage(error);
      }
    );
  }

  private activateBundledVideo(): void {
    if (
      !this.isVideoBundleLoaded ||
      !this.videoComponent ||
      !this.videoContent
    ) {
      return;
    }
    this.videoContent.url = NINETY_MATCH_VIDEO_URI;
    this.videoContent.streamFormat = MediaType.MP4;
    this.videoComponent.content = this.videoContent;
    this.videoComponent.visible = true;
    this.videoComponent.control = VideoControl.Prebuffer;
  }

  private restoreLoadedControlFocus(): void {
    // The loaded tree replaces a passive async-loading root. Wait until its
    // controls are registered before moving focus to the authored entry point.
    this.cancelLoadedControlFocus();
    this.scheduleLoadedControlFocus(0);
  }

  private scheduleLoadedControlFocus(delayMs: number): void {
    this.loadedFocusTimer = setTimeout(() => {
      this.loadedFocusTimer = undefined;
      if (!this.hasAppeared || !this.isVideoBundleLoaded) {
        this.loadedFocusAttempt = 0;
        return;
      }

      this.loadedFocusAttempt++;
      const targetId ='ninetyInputTarget';
      if (this.getSubView(targetId, true)) {
        this.setFocusedSubview(targetId);
        this.loadedFocusAttempt = 0;
        return;
      }
      if (this.loadedFocusAttempt < LOADED_FOCUS_MAX_ATTEMPTS) {
        this.scheduleLoadedControlFocus(LOADED_FOCUS_RETRY_DELAY_MS);
      }
    }, delayMs);
  }

  private cancelLoadedControlFocus(): void {
    if (this.loadedFocusTimer !== undefined) {
      clearTimeout(this.loadedFocusTimer);
      this.loadedFocusTimer = undefined;
    }
    this.loadedFocusAttempt = 0;
  }

  private retryVideoBundleLoad(): void {
    this.videoBundleLoadStarted = false;
    this.startVideoBundleLoad();
  }

  private getVideoBundleLoadErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    if (error && typeof error === 'object') {
      const message = (error as { message?: unknown }).message;
      if (typeof message === 'string') {
        return message;
      }
    }
    return String(error);
  }

  private getVideoBundleLoadingViews(): ViewStruct<ViewState>[] {
    const layout = this.getResponsiveLayout();
    const contentWidth = Math.min(720, Math.max(280, layout.width - 48));
    const contentX = Math.round((layout.width - contentWidth) / 2);
    const centerY = Math.round(layout.height / 2);
    const hasError = this.videoBundleLoadError.length > 0;

    const loadingViews: ViewStruct<ViewState>[] = [
      Rectangle({
        color: COLORS.canvas,
        width: layout.width,
        height: layout.height,
      }),
      LoadingSpinner({
        id: 'ninetyMatchBundleLoadingSpinner',
        active: !hasError,
        width: 70,
        height: 70,
      }).translation([Math.round((layout.width - 70) / 2), centerY - 76]),
      Label({
        id: 'ninetyMatchBundleLoadingLabel',
        text: hasError
          ? 'Match Centre could not load its video.'
          : 'Loading Match Centre...',
        color: COLORS.primary,
        width: contentWidth,
        height: 54,
        fontKey: '~theme.fonts.heading-32',
        horizontalAlignment: 'center',
        translation: [contentX, centerY + 16],
      }),
      Label({
        id: 'ninetyMatchBundleLoadingError',
        text: this.videoBundleLoadError,
        color: '#FFFFFF99',
        width: contentWidth,
        height: 72,
        fontKey: '~theme.fonts.text-regular-16',
        horizontalAlignment: 'center',
        wrap: true,
        translation: [contentX, centerY + 72],
      }).hidden(!hasError),
      Button({
        id: 'ninetyMatchBundleRetryButton',
        text: 'Try again',
        width: 220,
        height: 56,
      })
        .translation([Math.round((layout.width - 220) / 2), centerY + 152])
        .hidden(!hasError)
        .isInitialFocus()
        .onClick(() => this.retryVideoBundleLoad()),
    ];
    return [
      Group(loadingViews)
        .id('ninetyMatchBundleLoadingRoot')
        .size(layout.width, layout.height),
    ];
  }

  private handleInputEvent(event: HsInputEvent): void {
    if (!event.isKeyPress) {
      super.onInputEvent(event);
      return;
    }

    if (event.key === Key.Up) {
      event.preventDefault = true;
      this.focusArea = 'panel';
      return;
    }

    if (event.key === Key.Down) {
      event.preventDefault = true;
      this.focusArea = 'timeline';
      return;
    }

    if (event.key === Key.Ok) {
      event.preventDefault = true;
      this.panelMode = this.panelMode === 'formation' ? 'stats' : 'formation';
      this.focusArea = 'panel';
      return;
    }

    if (event.key === Key.Left || event.key === Key.Rewind) {
      event.preventDefault = true;
      if (this.focusArea === 'panel' && this.panelMode === 'formation') {
        this.selectedTeam = 'northport';
      } else {
        this.scrubBy(-5);
      }
      return;
    }

    if (event.key === Key.Right || event.key === Key.FastForward) {
      event.preventDefault = true;
      if (this.focusArea === 'panel' && this.panelMode === 'formation') {
        this.selectedTeam = 'portmore';
      } else {
        this.scrubBy(5);
      }
      return;
    }

    super.onInputEvent(event);
  }

  private buildBrand(): ViewStruct<ViewState> {
    return Label({
      text: 'N  I  N  E  T  Y',
      color: COLORS.primary,
      width: 360,
      height: 34,
      fontKey: '~theme.fonts.text-medium-18',
      translation: [42, 20],
    });
  }

  private buildScoreRibbon(matchState: NinetyMatchState): ViewStruct<ViewState> {
    return Group([
      Shape({ width: 720, height: 72, shapeStyleKey: 'ninetyGlassBar' }),
      Label({
        text: this.isPlaying ? 'LIVE' : 'PAUSED',
        color: this.isPlaying ? COLORS.cyan : COLORS.amber,
        width: 98,
        height: 72,
        fontKey: '~theme.fonts.text-bold-18',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [10, 0],
      }),
      Label({
        text: formatNinetyMatchClock(matchState.minute),
        color: COLORS.primary,
        width: 100,
        height: 72,
        fontKey: '~theme.fonts.text-medium-18',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [104, 0],
      }),
      Rectangle({ color: '#FFFFFF45', width: 1, height: 38, translation: [210, 17] }),
      Label({
        text: 'NORTHPORT',
        color: COLORS.primary,
        width: 150,
        height: 72,
        fontKey: '~theme.fonts.text-medium-18',
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [235, 0],
      }),
      Label({
        text: `${matchState.northportScore}`,
        color: COLORS.cyan,
        width: 54,
        height: 72,
        fontKey: '~theme.fonts.heading-28',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [380, 0],
      }),
      Label({
        text: '—',
        color: COLORS.primary,
        width: 42,
        height: 72,
        fontKey: '~theme.fonts.heading-24',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [430, 0],
      }),
      Label({
        text: `${matchState.portmoreScore}`,
        color: COLORS.cyan,
        width: 54,
        height: 72,
        fontKey: '~theme.fonts.heading-28',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [468, 0],
      }),
      Label({
        text: 'PORTMORE',
        color: COLORS.primary,
        width: 170,
        height: 72,
        fontKey: '~theme.fonts.text-medium-18',
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [530, 0],
      }),
    ]).translation([40, 58]);
  }

  private buildMatchCentre(matchState: NinetyMatchState): ViewStruct<ViewState> {
    return Group([
      Rectangle({
        color: COLORS.cyan,
        width: 4,
        height: 1080,
        opacity: this.focusArea === 'panel' ? 0.9 : 0.12,
      }),
      Label({
        text: 'MATCH CENTRE',
        color: COLORS.primary,
        width: 430,
        height: 42,
        fontKey: '~theme.fonts.text-medium-24',
        horizontalAlignment: SGHorizontalAlignment.Center,
        translation: [18, 54],
      }),
      this.buildPanelTab('FORMATION', 'formation', 22),
      this.buildPanelTab('STATS', 'stats', 246),
      this.buildFormationPanel(matchState).hidden(this.panelMode !== 'formation'),
      this.buildStatsPanel(matchState).hidden(this.panelMode !== 'stats'),
    ]).translation([1450, 0]);
  }

  private buildPanelTab(
    label: string,
    mode: NinetyPanelMode,
    x: number
  ): ViewStruct<ViewState> {
    const active = this.panelMode === mode;
    return Group([
      Label({
        text: label,
        color: active ? COLORS.cyan : '#FFFFFF78',
        width: 200,
        height: 48,
        fontKey: '~theme.fonts.text-bold-16',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
      }),
      Rectangle({
        color: COLORS.cyan,
        width: 200,
        height: active ? 3 : 1,
        opacity: active ? 1 : 0.18,
        translation: [0, 48],
      }),
    ]).translation([x, 98]);
  }

  private buildFormationPanel(matchState: NinetyMatchState): ViewStruct<ViewState> {
    const team = NINETY_TEAMS[this.selectedTeam];
    const players = this.selectedTeam === 'northport'
      ? matchState.northportPlayers
      : matchState.portmorePlayers;
    return Group([
      this.buildTeamChip('northport', 26),
      this.buildTeamChip('portmore', 246),
      Label({
        text: team.formation,
        color: COLORS.primary,
        width: 420,
        height: 38,
        fontKey: '~theme.fonts.heading-24',
        translation: [26, 218],
      }),
      this.buildFormationPitch(this.selectedTeam, players),
      this.buildTeamEventRows(this.selectedTeam, matchState.minute),
    ]);
  }

  private buildTeamChip(team: NinetyTeamId, x: number): ViewStruct<ViewState> {
    const active = team === this.selectedTeam;
    return Group([
      Shape({
        width: 196,
        height: 48,
        shapeStyleKey: active ? 'ninetyControlActive' : 'ninetyControlIdle',
      }),
      Label({
        text: NINETY_TEAMS[team].name,
        color: active ? COLORS.cyan : '#FFFFFF70',
        width: 196,
        height: 48,
        fontKey: '~theme.fonts.text-bold-16',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
      }),
    ]).translation([x, 158]);
  }

  private buildFormationPitch(
    team: NinetyTeamId,
    players: number[]
  ): ViewStruct<ViewState> {
    const points = team === 'northport'
      ? NORTHPORT_FORMATION_POINTS
      : PORTMORE_FORMATION_POINTS;
    const markerStyle = team === 'northport'
      ? 'ninetyPlayerNorth'
      : 'ninetyPlayerPort';
    const markerViews: ViewStruct<ViewState>[] = [];

    for (let index = 0; index < points.length; index++) {
      const point = points[index];
      markerViews.push(
        Group([
          Shape({ width: 44, height: 44, shapeStyleKey: markerStyle }),
          Label({
            text: `${players[index]}`,
            color: COLORS.primary,
            width: 44,
            height: 44,
            fontKey: '~theme.fonts.text-bold-16',
            horizontalAlignment: SGHorizontalAlignment.Center,
            verticalAlignment: SGVerticalAlignment.Center,
          }),
        ]).translation([point.x - 22, point.y - 22])
      );
    }

    return Group([
      Rectangle({ color: '#AAB6C252', width: 420, height: 2 }),
      Rectangle({ color: '#AAB6C252', width: 420, height: 2, translation: [0, 320] }),
      Rectangle({ color: '#AAB6C252', width: 2, height: 320 }),
      Rectangle({ color: '#AAB6C252', width: 2, height: 320, translation: [418, 0] }),
      Rectangle({ color: '#AAB6C252', width: 420, height: 2, translation: [0, 160] }),
      Shape({ width: 82, height: 82, shapeStyleKey: 'ninetyPitchCircle' }).translation([169, 119]),
      Rectangle({ color: '#AAB6C252', width: 150, height: 2, translation: [135, 276] }),
      Rectangle({ color: '#AAB6C252', width: 2, height: 44, translation: [135, 276] }),
      Rectangle({ color: '#AAB6C252', width: 2, height: 44, translation: [283, 276] }),
      Rectangle({ color: '#AAB6C252', width: 150, height: 2, translation: [135, 42] }),
      Rectangle({ color: '#AAB6C252', width: 2, height: 44, translation: [135, 0] }),
      Rectangle({ color: '#AAB6C252', width: 2, height: 44, translation: [283, 0] }),
      ...markerViews,
    ]).translation([26, 260]);
  }

  private buildTeamEventRows(
    team: NinetyTeamId,
    minute: number
  ): ViewStruct<ViewState> {
    const events = getNinetyLatestTeamEvents(team, minute, 2);
    const rows: ViewStruct<ViewState>[] = [];
    if (events.length === 0) {
      rows.push(Label({
        text: 'MATCH EVENTS WILL APPEAR HERE',
        color: '#FFFFFF66',
        width: 420,
        height: 42,
        fontKey: '~theme.fonts.text-regular-14',
        verticalAlignment: SGVerticalAlignment.Center,
      }));
    } else {
      for (let index = 0; index < events.length; index++) {
        const event = events[index];
        rows.push(Group([
          Rectangle({ color: '#FFFFFF20', width: 420, height: 1, translation: [0, 49] }),
          Label({
            text: this.eventSymbol(event),
            color: this.eventColor(event),
            width: 42,
            height: 48,
            fontKey: '~theme.fonts.text-bold-16',
            horizontalAlignment: SGHorizontalAlignment.Center,
            verticalAlignment: SGVerticalAlignment.Center,
          }),
          Label({
            text: this.formatEventRow(event),
            color: COLORS.primary,
            width: 362,
            height: 48,
            fontKey: '~theme.fonts.text-regular-14',
            verticalAlignment: SGVerticalAlignment.Center,
            translation: [50, 0],
          }),
        ]).translation([0, index * 50]));
      }
    }
    return Group(rows).translation([26, 602]);
  }

  private buildStatsPanel(matchState: NinetyMatchState): ViewStruct<ViewState> {
    const stats = matchState.stats;
    const statRows = this.createStatRows(stats);
    const views: ViewStruct<ViewState>[] = [
      Label({
        text: 'NORTHPORT',
        color: COLORS.cyan,
        width: 160,
        height: 42,
        fontKey: '~theme.fonts.text-bold-16',
        translation: [26, 164],
      }),
      Label({
        text: `${matchState.northportScore}  —  ${matchState.portmoreScore}`,
        color: COLORS.primary,
        width: 100,
        height: 42,
        fontKey: '~theme.fonts.heading-24',
        horizontalAlignment: SGHorizontalAlignment.Center,
        translation: [185, 160],
      }),
      Label({
        text: 'PORTMORE',
        color: COLORS.coral,
        width: 160,
        height: 42,
        fontKey: '~theme.fonts.text-bold-16',
        horizontalAlignment: SGHorizontalAlignment.Right,
        translation: [282, 164],
      }),
    ];

    for (let index = 0; index < statRows.length; index++) {
      views.push(this.buildStatRow(statRows[index], 218 + index * 64));
    }
    views.push(this.buildMomentumChart(matchState.minute));
    return Group(views);
  }

  private createStatRows(stats: NinetyMatchStats): StatRowDefinition[] {
    return [
      this.makeStatRow('POSSESSION', `${stats.possession[0]}%`, `${stats.possession[1]}%`, stats.possession[0], stats.possession[1]),
      this.makeStatRow('SHOTS', `${stats.shots[0]}`, `${stats.shots[1]}`, stats.shots[0], stats.shots[1]),
      this.makeStatRow('ON TARGET', `${stats.onTarget[0]}`, `${stats.onTarget[1]}`, stats.onTarget[0], stats.onTarget[1]),
      this.makeStatRow('EXPECTED GOALS', this.formatDecimal(stats.expectedGoals[0]), this.formatDecimal(stats.expectedGoals[1]), stats.expectedGoals[0], stats.expectedGoals[1]),
      this.makeStatRow('PASS ACCURACY', `${stats.passAccuracy[0]}%`, `${stats.passAccuracy[1]}%`, stats.passAccuracy[0], stats.passAccuracy[1]),
      this.makeStatRow('CORNERS', `${stats.corners[0]}`, `${stats.corners[1]}`, stats.corners[0], stats.corners[1]),
    ];
  }

  private makeStatRow(
    label: string,
    leftText: string,
    rightText: string,
    leftValue: number,
    rightValue: number
  ): StatRowDefinition {
    const total = Math.max(1, leftValue + rightValue);
    return {
      label,
      leftText,
      rightText,
      leftFraction: leftValue / total,
      rightFraction: rightValue / total,
    };
  }

  private buildStatRow(row: StatRowDefinition, y: number): ViewStruct<ViewState> {
    const barWidth = 136;
    const leftWidth = Math.max(4, Math.round(barWidth * row.leftFraction));
    const rightWidth = Math.max(4, Math.round(barWidth * row.rightFraction));
    return Group([
      Label({
        text: row.leftText,
        color: COLORS.primary,
        width: 56,
        height: 32,
        fontKey: '~theme.fonts.text-medium-16',
        verticalAlignment: SGVerticalAlignment.Center,
      }),
      Label({
        text: row.label,
        color: COLORS.secondary,
        width: 260,
        height: 28,
        fontKey: '~theme.fonts.text-regular-14',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [80, 0],
      }),
      Label({
        text: row.rightText,
        color: COLORS.primary,
        width: 56,
        height: 32,
        fontKey: '~theme.fonts.text-medium-16',
        horizontalAlignment: SGHorizontalAlignment.Right,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [364, 0],
      }),
      Rectangle({ color: '#FFFFFF22', width: barWidth, height: 3, translation: [56, 38] }),
      Rectangle({ color: '#FFFFFF22', width: barWidth, height: 3, translation: [228, 38] }),
      Rectangle({ color: COLORS.cyan, width: leftWidth, height: 3, translation: [192 - leftWidth, 38] }),
      Rectangle({ color: COLORS.coral, width: rightWidth, height: 3, translation: [228, 38] }),
    ]).translation([26, y]);
  }

  private buildMomentumChart(minute: number): ViewStruct<ViewState> {
    const bars: ViewStruct<ViewState>[] = [];
    const chartWidth = 392;
    const baseline = 62;
    const columnWidth = chartWidth / MOMENTUM.length;
    for (let index = 0; index < MOMENTUM.length; index++) {
      const value = MOMENTUM[index];
      const eventMinute = (index / (MOMENTUM.length - 1)) * NINETY_MATCH_DURATION_MINUTES;
      const height = Math.max(2, Math.round(Math.abs(value) * 44));
      bars.push(Rectangle({
        color: value >= 0 ? COLORS.cyan : COLORS.coral,
        width: 4,
        height,
        opacity: eventMinute <= minute ? 0.9 : 0.24,
        translation: [Math.round(index * columnWidth), value >= 0 ? baseline - height : baseline],
      }));
    }
    for (const event of NINETY_MATCH_EVENTS) {
      if (event.type !== 'goal') {
        continue;
      }
      const x = Math.round((event.minute / NINETY_MATCH_DURATION_MINUTES) * chartWidth);
      bars.push(Rectangle({
        color: event.team === 'northport' ? COLORS.cyan : COLORS.coral,
        width: 1,
        height: 82,
        opacity: event.minute <= minute ? 0.65 : 0.18,
        translation: [x, 4],
      }));
    }
    return Group([
      Label({
        text: 'MATCH MOMENTUM',
        color: COLORS.secondary,
        width: 420,
        height: 30,
        fontKey: '~theme.fonts.text-bold-14',
      }),
      Rectangle({ color: '#FFFFFF33', width: chartWidth, height: 1, translation: [0, 94] }),
      Group(bars).translation([0, 32]),
      Label({
        text: '0′',
        color: '#FFFFFF70',
        width: 70,
        height: 24,
        fontKey: '~theme.fonts.text-regular-14',
        translation: [0, 118],
      }),
      Label({
        text: '90′',
        color: '#FFFFFF70',
        width: 70,
        height: 24,
        fontKey: '~theme.fonts.text-regular-14',
        horizontalAlignment: SGHorizontalAlignment.Right,
        translation: [322, 118],
      }),
    ]).translation([26, 622]);
  }

  private buildTimeline(matchState: NinetyMatchState): ViewStruct<ViewState> {
    const progress = matchState.minute / NINETY_MATCH_DURATION_MINUTES;
    const progressWidth = Math.round(TIMELINE_TRACK_WIDTH * progress);
    const timelineViews: ViewStruct<ViewState>[] = [
      Shape({ width: TIMELINE_WIDTH, height: 236, shapeStyleKey: 'ninetyTimelinePanel' }),
      Rectangle({
        color: COLORS.cyan,
        width: TIMELINE_WIDTH,
        height: this.focusArea === 'timeline' ? 3 : 1,
        opacity: this.focusArea === 'timeline' ? 0.9 : 0.2,
      }),
      Label({
        text: 'MATCH TIMELINE',
        color: COLORS.primary,
        width: 420,
        height: 38,
        fontKey: '~theme.fonts.text-bold-18',
        translation: [30, 20],
      }),
      Label({
        text: formatNinetyMatchClock(matchState.minute),
        color: COLORS.cyan,
        width: 220,
        height: 38,
        fontKey: '~theme.fonts.text-medium-18',
        horizontalAlignment: SGHorizontalAlignment.Right,
        translation: [1566, 20],
      }),
      Rectangle({ color: '#FFFFFF3D', width: TIMELINE_TRACK_WIDTH, height: 4, translation: [TIMELINE_TRACK_LEFT, 102] }),
      Rectangle({ color: COLORS.cyan, width: progressWidth, height: 4, translation: [TIMELINE_TRACK_LEFT, 102] }),
      Rectangle({ color: COLORS.cyan, width: 3, height: 72, translation: [TIMELINE_TRACK_LEFT + progressWidth, 70] }),
    ];

    const tickMinutes = [0, 15, 30, 45, 60, 75, 90];
    const tickLabels = ['0′', '15′', '30′', 'HT', '60′', '75′', '90′'];
    for (let index = 0; index < tickMinutes.length; index++) {
      const x = TIMELINE_TRACK_LEFT + Math.round(
        (tickMinutes[index] / NINETY_MATCH_DURATION_MINUTES) * TIMELINE_TRACK_WIDTH
      );
      timelineViews.push(Rectangle({ color: '#FFFFFF70', width: 2, height: 18, translation: [x, 94] }));
      timelineViews.push(Label({
        text: tickLabels[index],
        color: '#FFFFFF8F',
        width: 64,
        height: 28,
        fontKey: '~theme.fonts.text-regular-14',
        horizontalAlignment: index === tickMinutes.length - 1
          ? SGHorizontalAlignment.Right
          : SGHorizontalAlignment.Center,
        translation: [x - (index === tickMinutes.length - 1 ? 64 : 32), 58],
      }));
    }

    for (const event of NINETY_MATCH_EVENTS) {
      timelineViews.push(this.buildTimelineEventMarker(event, matchState));
    }
    return Group(timelineViews).translation([TIMELINE_LEFT, TIMELINE_TOP]);
  }

  private buildTimelineEventMarker(
    event: NinetyMatchEvent,
    matchState: NinetyMatchState
  ): ViewStruct<ViewState> {
    const x = TIMELINE_TRACK_LEFT + Math.round(
      (event.minute / NINETY_MATCH_DURATION_MINUTES) * TIMELINE_TRACK_WIDTH
    );
    const passed = event.minute <= matchState.minute;
    const active = matchState.visibleEvent?.id === event.id;
    const styleKey = event.type === 'goal'
      ? 'ninetyGoalMarker'
      : event.type === 'yellow'
        ? 'ninetyYellowMarker'
        : 'ninetySubMarker';
    const width = event.type === 'yellow' ? 18 : active ? 32 : 26;
    const height = active ? 32 : 26;
    return Group([
      Shape({ width, height, shapeStyleKey: styleKey }),
      Label({
        text: this.eventSymbol(event),
        color: event.type === 'yellow' ? COLORS.canvas : this.eventColor(event),
        width,
        height,
        fontKey: '~theme.fonts.text-bold-14',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
      }),
      Label({
        text: event.displayMinute,
        color: passed ? COLORS.primary : '#FFFFFF55',
        width: 86,
        height: 28,
        fontKey: '~theme.fonts.text-regular-14',
        horizontalAlignment: SGHorizontalAlignment.Center,
        translation: [width / 2 - 43, 36],
      }),
    ])
      .opacity(passed ? 1 : 0.42)
      .translation([x - width / 2, 132]);
  }

  private buildEventCallout(matchState: NinetyMatchState): ViewStruct<ViewState> {
    const event = matchState.visibleEvent;
    if (!event) {
      return Group([]);
    }
    const eventX = TIMELINE_LEFT + TIMELINE_TRACK_LEFT + Math.round(
      (event.minute / NINETY_MATCH_DURATION_MINUTES) * TIMELINE_TRACK_WIDTH
    );
    const x = Math.max(64, Math.min(1360, eventX - 150));
    return Group([
      Shape({ width: 300, height: 62, shapeStyleKey: 'ninetyEventCallout' }),
      Label({
        text: this.formatEventCallout(event),
        color: event.type === 'yellow' ? COLORS.amber : COLORS.cyan,
        width: 280,
        height: 62,
        fontKey: '~theme.fonts.text-bold-18',
        horizontalAlignment: SGHorizontalAlignment.Center,
        verticalAlignment: SGVerticalAlignment.Center,
        translation: [10, 0],
      }),
      Rectangle({ color: COLORS.cyan, width: 2, height: 28, translation: [149, 62] }),
    ]).translation([x, 684]);
  }

  private buildFooter(): ViewStruct<ViewState> {
    const hint = this.focusArea === 'panel'
      ? 'LEFT / RIGHT  TEAM     OK  SWITCH VIEW     DOWN  TIMELINE'
      : 'LEFT / RIGHT  SCRUB     UP  PANEL     PLAY  PAUSE';
    return Group([
      Label({
        text: hint,
        color: '#FFFFFFA0',
        width: 920,
        height: 34,
        fontKey: '~theme.fonts.text-bold-14',
        horizontalAlignment: SGHorizontalAlignment.Center,
        translation: [500, 1018],
      }),
      Label({
        text: 'FOOTAGE  NABURU38 / CC BY-SA 4.0   /   MATCH DATA FICTIONAL',
        color: '#FFFFFF66',
        width: 760,
        height: 24,
        fontKey: '~theme.fonts.text-regular-14',
        translation: [48, 1044],
      }),
    ]);
  }

  private eventSymbol(event: NinetyMatchEvent): string {
    if (event.type === 'goal') {
      return 'G';
    }
    if (event.type === 'yellow') {
      return '!';
    }
    return '↔';
  }

  private formatDecimal(value: number): string {
    const hundredths = Math.round(value * 100);
    const whole = Math.floor(hundredths / 100);
    const fraction = hundredths % 100;
    return `${whole}.${fraction < 10 ? '0' : ''}${fraction}`;
  }

  private eventColor(event: NinetyMatchEvent): string {
    if (event.type === 'yellow') {
      return COLORS.amber;
    }
    return event.team === 'northport' ? COLORS.cyan : COLORS.coral;
  }

  private formatEventRow(event: NinetyMatchEvent): string {
    if (event.type === 'substitution') {
      return `${event.displayMinute}  SUB   ${event.playerOut}  TO  ${event.playerIn}`;
    }
    if (event.type === 'yellow') {
      return `${event.displayMinute}  YELLOW   ${event.player}`;
    }
    return `${event.displayMinute}  GOAL   ${event.player}`;
  }

  private formatEventCallout(event: NinetyMatchEvent): string {
    if (event.type === 'substitution') {
      return `SUB / ${event.playerIn}`;
    }
    if (event.type === 'yellow') {
      return `YELLOW / ${event.player}`;
    }
    return `GOAL / ${event.player}`;
  }

  private startClock(): void {
    this.stopClock();
    this.clockTimer = setInterval(() => {
      if (!this.isPlaying) {
        return;
      }
      this.matchMinute = advanceNinetyMatchMinute(
        this.matchMinute,
        MATCH_MINUTES_PER_TICK
      );
    }, MATCH_CLOCK_TICK_MS);
  }

  private stopClock(): void {
    if (this.clockTimer) {
      clearInterval(this.clockTimer);
      this.clockTimer = undefined;
    }
  }

  private cancelPlaybackStart(): void {
    if (this.playbackStartTimer) {
      clearTimeout(this.playbackStartTimer);
      this.playbackStartTimer = undefined;
    }
  }

  private togglePlayback(): void {
    if (!this.isVideoBundleLoaded) {
      return;
    }
    this.isPlaying = !this.isPlaying;
    if (!this.videoComponent) {
      return;
    }
    this.videoComponent.control = this.isPlaying
      ? VideoControl.Resume
      : VideoControl.Pause;
  }

  private startVideoPlayback(video: ISGNVideo | undefined): void {
    if (!video) {
      return;
    }
    video.control = VideoControl.Play;
    this.cancelPlaybackStart();
    this.playbackStartTimer = setTimeout(() => {
      this.playbackStartTimer = undefined;
      video.control = this.isPlaying
        ? VideoControl.Resume
        : VideoControl.Pause;
    }, 160);
  }

  private scrubBy(deltaMinutes: number): void {
    this.matchMinute = Math.min(
      NINETY_MATCH_DURATION_MINUTES,
      Math.max(0, this.matchMinute + deltaMinutes)
    );
    if (this.videoComponent) {
      this.videoComponent.seek = Math.max(
        0.1,
        getNinetySourceSeekSeconds(this.matchMinute)
      );
    }
  }

  private resetTake(): void {
    this.matchMinute = 8;
    this.selectedTeam = 'northport';
    this.panelMode = 'formation';
    this.focusArea = 'timeline';
    this.isPlaying = true;
    if (this.videoComponent) {
      this.videoComponent.seek = 0.1;
      this.startVideoPlayback(this.videoComponent);
    }
  }
}
