import { defineConfig, devices, PlaywrightTestConfig } from '@playwright/test';
import path from 'path';
// In your Playwright config or fixture setup file
import 'dotenv/config';

const ARTIFACTS_ROOT = path.resolve(__dirname, 'test-results/playwright');
const isCI = process.env.CI;
console.log('debug isCI', isCI);
const videoMode = (process.env.PW_VIDEO ?? 'off') as
  | 'off'
  | 'on'
  | 'retain-on-failure'
  | 'on-first-retry';

  console.log('videoMode', videoMode)
const screenshotMode = (process.env.PW_SCREENSHOT ?? 'off') as 'off' | 'on' | 'only-on-failure';
const commonUse: PlaywrightTestConfig['use'] = {
  headless: isCI ? true : false, // <-- headless in CI, headed locally
  browserName: 'chromium',
  trace: 'on',
  video: videoMode,
  screenshot: screenshotMode,
  viewport: { width: 1280, height: 900 },
  deviceScaleFactor: 1, // stable DPR
  // Lock browser flags so zoom/DPR can’t drift
  launchOptions: {
    args: [
      '--force-device-scale-factor=1',
      '--window-size=1280,900',
      '--font-render-hinting=none',
      '--disable-skia-runtime-opts',
      '--disable-font-subpixel-positioning',
      '--disable-lcd-text',
    ],
  },
};
export default defineConfig({
  testDir: path.resolve(__dirname, './e2e/tests'),
  // Where Playwright stores per-test artifacts (videos, traces, screenshots)
  outputDir: path.join(ARTIFACTS_ROOT, 'artifacts'),
  // visual-snapshots is the folder where you store snapshot baselines, all png files, mask clip and full page
  // baseline is produced when the folder is empty and in the headless mode npm run test:e2e
  // In git, we only check-in all png files in folder: test-results/playwright/visual-snapshots. Remove artifacts and html-report folders
  // we keep the expected screenshots in this folder for the comparison against the actual screenshots.
  // Actual screenshots, png files, are produced at run time in the folder: test-results/playwright/artifacts/vnr.300.interior.visual.te-9eb10-ip-compare-each-mask-target-chromium folder
  snapshotDir: path.join(ARTIFACTS_ROOT, 'visual-snapshots'),
  snapshotPathTemplate: '{snapshotDir}/{testFilePath}/{arg}{ext}', // no OS suffix

  preserveOutput: 'always',
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [
    ['list'],
    ['html', { outputFolder: path.join(ARTIFACTS_ROOT, 'html-report'), open: 'never' }],
    ['allure-playwright']
  ],
  //use: commonUse,
  projects: [
    {
      name: 'chromium',
      use: {
        // common defaults first…
        ...commonUse,
        // …then device preset and per-project overrides
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
