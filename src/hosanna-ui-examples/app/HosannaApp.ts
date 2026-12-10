/* eslint-disable @typescript-eslint/no-unused-vars */
// hs:no-module
import { ILaunchArgs, ISystemEvent } from '@hs-src/hosanna-ui/hosanna-api';
import { ExampleApp } from '../ExampleApp';
import { HsDate } from '@hs-src/hosanna-bridge-core/hs-date';

function hosanna_app_init(launchArgs: ILaunchArgs) {
  hs_native_log('Hosanna app started');
  hs_native_roku('hs_core_init()');

  // @ts-expect-error - top is a global object in Roku, and this is on m
  this.fpsTimer = createObject("roTimeSpan")
  HsDate.sharedDate = new HsDate();

  hackBaseAppDependencies();
  // @ts-expect-error - top is a global object in Roku, and this is on m
  this.app = new ExampleApp(this.top, launchArgs);
   // @ts-expect-error - top is a global object in Roku, and this is on m
  this.top.observeField("currentDesignResolution", hs_onCurrentDesignResolutionChanged)

}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function hs_app_tick(event: any = undefined) {
  // this.app.tick(this.fpsTimer.totalmilliseconds());
  // @ts-expect-error - top is a global object in Roku
  this.app.tick(16); //hardcoded 60fps for now
  //// @ts-expect-error - top is a global object in Roku, and this is on m
  // this.fpsTimer.Mark();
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
function hs_onSystemEvent(event: ISystemEvent) {
  console.info("Received input event", event);
  // @ts-expect-error - top is a global object in Roku, and this is on m
  return this.app.onSystemEvent(event as ISystemEvent);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function hs_onCurrentDesignResolutionChanged(event: any) {
  // @ts-expect-error - top is a global object in Roku, and this is on m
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
