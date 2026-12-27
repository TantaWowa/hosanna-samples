/* eslint-disable @typescript-eslint/no-unused-vars */
// hs:no-module
import type { ISGROTimespan } from '@hs-src/hosanna-bridge-core/brs-api';
import { HsDate } from '@hs-src/hosanna-bridge-core/hs-date';
import type { IROSGNodeEvent } from '@hs-src/hosanna-bridge-targets/common/sg-api';
import type { IHosannaScene, ILaunchArgs, ISystemEvent } from '@hs-src/hosanna-ui/hosanna-api';
import type { IHosannaCurrentDesignResolution } from '@hs-src/hosanna-ui/lib/HosannaDeviceUpdateManager';
import { ExampleApp } from '../ExampleApp';

interface SampleScene {
  top: IHosannaScene;
  fpsTimer: ISGROTimespan;
  app: ExampleApp;
}

function hosanna_app_init(this: SampleScene, launchArgs: ILaunchArgs) {
  hs_native_log('Hosanna app started');
  hs_native_roku('hs_core_init()');

  this.fpsTimer = CreateObject<ISGROTimespan>('roTimeSpan');
  HsDate.sharedDate = new HsDate();

  hackBaseAppDependencies();
  this.app = new ExampleApp(this.top, launchArgs);
  this.top.observeField('currentDesignResolution', hs_onCurrentDesignResolutionChanged);
}

function hs_app_tick(this: { app: { tick(delta: number): void } }, event: unknown = undefined) {
  this.app.tick(16);
}

/**
 * We have not yet determined if BaseApp should extend BaseView or not
 * Extending BaseView, causes it to need IOC setup, which will not be ready at that time, because
 * the container is created by the BaseApp.
 *
 * Also, we added an error when IOC injection is invalid for @inject and @injectObservable
 * So we are working around that by creating a fake container here.
 * These will be replaced as soon as BaseApp is created.
 */
function hackBaseAppDependencies() {
  // @ts-expect-error - top is a global object in Roku, and this is on m
  m.__hs_container['nodePool'] = {
    warning: 'WARNING: Temporary nodepool object, so we can create a baseApp, whicn ectends BaseView, and injects this IOC item',
  }

  // @ts-expect-error - top is a global object in Roku, and this is on m
  m.__hs_container['appConfig'] = {
    warning: 'WARNING: Temporary appConfig object, so we can create a baseApp, whicn ectends BaseView, and injects this IOC item',
  }

  // @ts-expect-error - top is a global object in Roku, and this is on m
  m.__hs_container['viewManager'] = {
    warning: 'WARNING: Temporary viewManager object, so we can create a baseApp, whicn ectends BaseView, and injects this IOC item',
  }

  // @ts-expect-error - top is a global object in Roku, and this is on m
  m.__hs_container['viewBuilder'] = {
    warning: 'WARNING: Temporary viewBuilder object, so we can create a baseApp, whicn ectends BaseView, and injects this IOC item',
  }

  // @ts-expect-error - top is a global object in Roku, and this is on m
  m.__hs_container['viewManager'] = {
    warning: 'WARNING: Temporary viewManager object, so we can create a baseApp, whicn ectends BaseView, and injects this IOC item',
  }
  // @ts-expect-error - top is a global object in Roku, and this is on m
  m.__hs_container['focusManager'] = {
    warning: 'WARNING: Temporary focusManager object, so we can create a baseApp, whicn ectends BaseView, and injects this IOC item',
  }
  // @ts-expect-error - top is a global object in Roku, and this is on m
  m.__hs_container['instancePool'] = {
    warning: 'WARNING: Temporary instancePool object, so we can create a baseApp, whicn ectends BaseView, and injects this IOC item',
  }
}

function hs_onSystemEvent(this: SampleScene, event: ISystemEvent) {
  console.info('Received input event', event);
  return this.app.onSystemEvent(event);
}

function hs_onCurrentDesignResolutionChanged(this: SampleScene, event: IROSGNodeEvent<IHosannaCurrentDesignResolution>) {
  return this.app.onCurrentDesignResolutionChanged(event.getData());
}

/*******************************************************************
 * Key Handling
 *******************************************************************/

hs_native_roku(`

  function onKeyEvent(key as string, pressed as boolean) as boolean
    inputManager = GetGlobalAA().HS_RokuGlobalInputManager
    if inputManager <> invalid
      return inputManager.onKeyEvent(key, pressed)
    end if
    return true
  end function
  `);
