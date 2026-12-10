import { fileURLToPath } from 'node:url';
import {
  defineHosannaTestConfig,
  type HosannaTestConfig,
  type HosannaTestPrecondition,
} from '@tantawowa/hosanna-tools/testing';

type VideoCaptureSource =
  | 'avfoundation'
  | 'macos-screen'
  | 'macos-window';

const cwd = fileURLToPath(new URL('..', import.meta.url));
const port = (name: string, fallback: number): number => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
};
const ports = {
  management: port('HS_TEST_MANAGEMENT_PORT', 59650),
  webApp: port('HS_TEST_WEB_APP_PORT', 59660),
  deviceApp: port('HS_TEST_DEVICE_APP_PORT', 59680),
  extension: port('HS_TEST_EXTENSION_PORT', 59700),
  vite: port('HS_TEST_VITE_PORT', 6174),
  browser: port('HS_TEST_BROWSER_PORT', 60300),
};

const optionalPositiveInteger = (name: string): number | undefined => {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : undefined;
};

const videoCaptureSource = (): VideoCaptureSource | undefined => {
  const value = process.env.HS_TEST_VIDEO_SOURCE;
  return value === 'avfoundation' ||
    value === 'macos-screen' ||
    value === 'macos-window'
    ? value
    : undefined;
};


const videoWidth = optionalPositiveInteger('HS_TEST_VIDEO_WIDTH') ??
  1920;
const videoHeight = optionalPositiveInteger('HS_TEST_VIDEO_HEIGHT') ??
  1080;
const configuredAssetServerBaseUrl = process.env.HS_TEST_ASSET_SERVER_BASE_URL?.trim();
const remoteDebugHost = process.env.HS_TEST_REMOTE_DEBUG_HOST?.trim() || 'localhost';
const testPlatform = (process.env.HS_TEST_PLATFORM ?? 'browser') as NonNullable<HosannaTestConfig['platform']>;

const cleanLaunch: HosannaTestPrecondition = async ({ hs }) => {
  await hs.registry.clear();
  await hs.app.relaunch();
  await hs.wait.forData(
    () => hs.app.status(),
    (value) =>
      typeof value === 'object' &&
      value !== null &&
      value.phase === 'ready' &&
      value.testRunId === hs.descriptor.testRunId &&
      value.appId === hs.descriptor.appId,
    {
      timeoutMs: 60_000,
      stableMs: 250,
      description: 'clean sample app to reconnect after relaunch',
    },
  );
  await hs.wait.forIdle({ timeoutMs: 30_000, stableMs: 250, description: 'clean sample launch' });
};

const connectedLaunch: HosannaTestPrecondition = async ({ hs }) => {
  await hs.wait.forData(
    () => hs.app.status(),
    (value) =>
      typeof value === 'object' &&
      value !== null &&
      value.phase === 'ready' &&
      value.testRunId === hs.descriptor.testRunId &&
      value.appId === hs.descriptor.appId,
    {
      timeoutMs: 60_000,
      stableMs: 250,
      description: 'native TV sample app to be ready for a rig-specific relaunch',
    },
  );
  await hs.wait.forIdle({ timeoutMs: 30_000, stableMs: 250, description: 'native TV sample launch' });
};

let hasPreparedTvRenderingRun = false;
const tvRenderingLaunch: HosannaTestPrecondition = async (context) => {
  if (!hasPreparedTvRenderingRun) {
    await cleanLaunch(context);
    hasPreparedTvRenderingRun = true;
    return;
  }
  await connectedLaunch(context);
};

const isTvRenderingRegression =
  process.env.HS_RENDERING_CERTIFICATION === '1' ||
  process.env.HS_TV_VISUAL_REGRESSION === '1';

export default defineHosannaTestConfig({
  cwd,
  appName: 'hosanna-samples',
  platform: testPlatform,
  environment: 'dev',
  device: process.env.HS_TEST_DEVICE,
  buildConfig: {
    remoteDebug: {
      isEnabled: true,
      isStartServerByDefault: true,
      appName: 'hosanna-samples',
      host: remoteDebugHost,
      managementServerPort: ports.management,
      webAppServerPort: ports.webApp,
      deviceAppServerPort: ports.deviceApp,
    },
    mcp: {
      isEnabled: true,
    },
    testing: {
      tvRenderingRegression: isTvRenderingRegression,
    },
    ...(configuredAssetServerBaseUrl
      ? {
          assetServer: {
            baseUrl: configuredAssetServerBaseUrl,
          },
        }
      : {}),
  },
  headless: process.env.HS_TEST_HEADED !== '1',
  timeoutMs: 90_000,
  artifactDirectory: 'test-results',
  report: {
    title: 'Hosanna UI Samples regression report',
  },
  video: process.env.HS_TEST_VIDEO === '0'
    ? false
    : {
        size: {
          width: videoWidth,
          height: videoHeight,
        },
        ...(videoCaptureSource() ? { source: videoCaptureSource() } : {}),
        ...(process.env.HS_TEST_VIDEO_DEVICE
          ? { videoDevice: process.env.HS_TEST_VIDEO_DEVICE }
          : {}),
        ...(process.env.HS_TEST_VIDEO_AUDIO_DEVICE
          ? { audioDevice: process.env.HS_TEST_VIDEO_AUDIO_DEVICE }
          : {}),
        ...(optionalPositiveInteger('HS_TEST_VIDEO_FRAME_RATE')
          ? { frameRate: optionalPositiveInteger('HS_TEST_VIDEO_FRAME_RATE') }
          : {}),
        ...(process.env.HS_TEST_VIDEO_BITRATE
          ? { videoBitrate: process.env.HS_TEST_VIDEO_BITRATE }
          : {}),
        ...(optionalPositiveInteger('HS_TEST_VIDEO_TIMEOUT_SECONDS')
          ? {
              timeoutSeconds: optionalPositiveInteger(
                'HS_TEST_VIDEO_TIMEOUT_SECONDS',
              ),
            }
          : {}),
        ...(optionalPositiveInteger('HS_TEST_VIDEO_WINDOW_ID')
          ? { windowId: optionalPositiveInteger('HS_TEST_VIDEO_WINDOW_ID') }
          : {}),
        ...(process.env.HS_TEST_VIDEO_APPLICATION
          ? { application: process.env.HS_TEST_VIDEO_APPLICATION }
          : {}),
        ...(process.env.HS_TEST_VIDEO_WINDOW_TITLE
          ? { windowTitle: process.env.HS_TEST_VIDEO_WINDOW_TITLE }
          : {}),
      },
  screenshot: {
    waitForStable: true,
    timeoutMs: 15_000,
    stableMs: 300,
    settleMs: 200,
    minIntervalMs: 250,
  },
  defaultPrecondition: isTvRenderingRegression ? 'tvRenderingLaunch' : 'cleanLaunch',
  preconditions: {
    cleanLaunch,
    connectedLaunch,
    tvRenderingLaunch,
  },
  ports,
  roku: {
    ip: process.env.HOSANNA_ROKU_DEVICE_IP,
    channelId: process.env.HS_TEST_ROKU_CHANNEL_ID ?? 'dev',
    hscProject: 'platforms/hsconfig-roku.integration.json',
    developerPasswordEnvironmentVariable: 'HOSANNA_ROKU_DEV_PASSWORD',
  },
});
