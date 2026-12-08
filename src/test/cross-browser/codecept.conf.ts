import { setHeadlessWhen } from '@codeceptjs/configure';

import { config as testConfig } from '../config';

setHeadlessWhen(testConfig.TestHeadlessBrowser);

const selectedBrowser = process.env.CROSS_BROWSER;
const configuredBrowsers =
  selectedBrowser && ['chromium', 'firefox', 'webkit'].includes(selectedBrowser)
    ? [{ browser: selectedBrowser as 'chromium' | 'firefox' | 'webkit' }]
    : [{ browser: 'chromium' }, { browser: 'webkit' }, { browser: 'firefox' }];

export const config: CodeceptJS.Config = {
  name: 'nfdiv-frontend-cross-browser',
  gherkin: testConfig.Gherkin,
  output: '../../../functional-output/crossbrowser/reports',
  helpers: testConfig.helpers,
  multiple: {
    crossBrowser: {
      // chromium = Google Chrome, Microsoft Edge, Android, Opera, Brave, Vivaldi etc.
      // webkit = Safari, iOS, Smart TVs, Games consoles etc.
      // firefox = Firefox :P
      browsers: configuredBrowsers,
    },
  },
  bootstrap: testConfig.bootstrap,
  teardown: testConfig.teardown,
  plugins: {
    allure: {
      enabled: true,
      require: '@codeceptjs/allure-legacy',
    },
    pauseOnFail: {
      enabled: !testConfig.TestHeadlessBrowser,
    },
    retryFailedStep: {
      enabled: true,
    },
    tryTo: {
      enabled: true,
    },
    screenshotOnFail: {
      enabled: true,
    },
  },
  mocha: {
    reporterOptions: {
      reportDir: './functional-output/crossbrowser/reports',
      reportFilename: 'Crossbrowser test report',
      inlineAssets: true,
      overwrite: true,
      html: true,
    },
  },
};
