/**
 * @jest-environment jsdom
 */

import type {} from 'jest';

jest.mock('@hmcts/cookie-manager', () => ({
  __esModule: true,
  default: {
    on: jest.fn(),
    init: jest.fn(),
  },
}));

type Preferences = { apm: string; analytics?: string };
type Handler = (preferences: Preferences) => void;
type TestWindow = Window & { dataLayer: Record<string, unknown>[] };

const testWindow = window as unknown as TestWindow;

describe('cookie preferences integration', () => {
  let handlers: Record<string, Handler>;
  let onMock: jest.Mock;
  let initMock: jest.Mock;
  let dtrum: {
    enable: jest.Mock;
    enableSessionReplay: jest.Mock;
    disable: jest.Mock;
    disableSessionReplay: jest.Mock;
  };

  const loadModule = () => {
    require('./cookie');
  };

  const emit = (event: string, preferences: Preferences = { apm: 'off' }) => {
    const handler = handlers[event];
    if (!handler) {
      throw new Error(`No handler registered for ${event}`);
    }
    handler(preferences);
  };

  beforeEach(() => {
    jest.resetModules();
    handlers = {};
    const manager = require('@hmcts/cookie-manager').default;
    onMock = manager.on as jest.Mock;
    initMock = manager.init as jest.Mock;
    onMock.mockImplementation((event: string, callback: Handler) => {
      handlers[event] = callback;
    });

    testWindow.dataLayer = [];
    dtrum = {
      enable: jest.fn(),
      enableSessionReplay: jest.fn(),
      disable: jest.fn(),
      disableSessionReplay: jest.fn(),
    };
    Object.defineProperty(window, 'dtrum', {
      configurable: true,
      writable: true,
      value: dtrum,
    });
    document.body.innerHTML = '<div class="cookie-preference-success" style="display:none">Saved</div>';
    document.body.scrollTop = 150;
    document.documentElement.scrollTop = 200;
  });

  afterEach(() => {
    document.body.innerHTML = '';
    Object.defineProperty(window, 'dtrum', {
      configurable: true,
      writable: true,
      value: undefined,
    });
    testWindow.dataLayer = [];
  });

  it('initializes with the expected cookie name, security setting and manifest', () => {
    loadModule();
    expect(initMock).toHaveBeenCalledWith({
      userPreferences: {
        cookieName: 'nfdiv-cookie-preferences',
        cookieSecure: true,
      },
      cookieManifest: [
        { categoryName: 'essential', optional: false, cookies: ['nfdiv-cookie-preferences'] },
        { categoryName: 'analytics', cookies: ['_ga', '_gid', 'gat'] },
        {
          categoryName: 'apm',
          cookies: ['dtCookie', 'dtLatC', 'dtPC', 'dtSa', 'dtValidationCookie', 'dtDisabled', 'rxVisitor', 'rxvt'],
        },
      ],
    });
  });

  it('adds loaded cookie preferences to the data layer', () => {
    loadModule();
    const preferences = { apm: 'on', analytics: 'off' };
    emit('UserPreferencesLoaded', preferences);
    expect(testWindow.dataLayer).toEqual([{ event: 'Cookie Preferences', cookiePreferences: preferences }]);
    expect(dtrum.enable).not.toHaveBeenCalled();
  });

  it('preserves existing data layer events when preferences load', () => {
    testWindow.dataLayer = [{ event: 'Existing' }];
    loadModule();
    emit('UserPreferencesLoaded', { apm: 'off' });
    expect(testWindow.dataLayer).toEqual([
      { event: 'Existing' },
      { event: 'Cookie Preferences', cookiePreferences: { apm: 'off' } },
    ]);
  });

  it('records saved preferences and enables monitoring and replay when APM is on', () => {
    loadModule();
    emit('UserPreferencesSaved', { apm: 'on' });
    expect(testWindow.dataLayer).toEqual([{ event: 'Cookie Preferences', cookiePreferences: { apm: 'on' } }]);
    expect(dtrum.enable).toHaveBeenCalledTimes(1);
    expect(dtrum.enableSessionReplay).toHaveBeenCalledTimes(1);
    expect(dtrum.disable).not.toHaveBeenCalled();
    expect(dtrum.disableSessionReplay).not.toHaveBeenCalled();
  });

  it('records saved preferences and disables replay and monitoring when APM is off', () => {
    loadModule();
    emit('UserPreferencesSaved', { apm: 'off' });
    expect(testWindow.dataLayer).toEqual([{ event: 'Cookie Preferences', cookiePreferences: { apm: 'off' } }]);
    expect(dtrum.disableSessionReplay).toHaveBeenCalledTimes(1);
    expect(dtrum.disable).toHaveBeenCalledTimes(1);
    expect(dtrum.enable).not.toHaveBeenCalled();
  });

  it('does not throw when monitoring is unavailable', () => {
    Object.defineProperty(window, 'dtrum', { configurable: true, writable: true, value: undefined });
    loadModule();
    expect(() => emit('UserPreferencesSaved', { apm: 'on' })).not.toThrow();
    expect(testWindow.dataLayer).toEqual([{ event: 'Cookie Preferences', cookiePreferences: { apm: 'on' } }]);
  });

  it('does not throw when the data layer is absent', () => {
    Object.defineProperty(window, 'dataLayer', { configurable: true, writable: true, value: undefined });
    loadModule();
    expect(() => emit('UserPreferencesLoaded', { apm: 'off' })).not.toThrow();
    expect(() => emit('UserPreferencesSaved', { apm: 'on' })).not.toThrow();
    expect(testWindow.dataLayer).toBeUndefined();
  });

  it('shows the success message and resets both scroll positions on form submission', () => {
    loadModule();
    emit('PreferenceFormSubmitted');
    const message = document.querySelector('.cookie-preference-success') as HTMLElement;
    expect(message.style.display).toBe('block');
    expect(document.body.scrollTop).toBe(0);
    expect(document.documentElement.scrollTop).toBe(0);
  });
});
