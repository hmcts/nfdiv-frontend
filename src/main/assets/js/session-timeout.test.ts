import type { SessionTimeout as SessionTimeoutType } from './session-timeout';

type MockDocument = {
  getElementById: jest.Mock;
  querySelector: jest.Mock;
  addEventListener: jest.Mock;
  activeElement: unknown;
  documentElement: {
    lang: string;
  };
};

type MockPopup = {
  querySelector: jest.Mock;
  removeAttribute: jest.Mock;
  setAttribute: jest.Mock;
};

type MockWindow = {
  location: {
    pathname: string;
    href: string;
  };
};

describe('SessionTimeout', () => {
  let sessionTimeout: SessionTimeoutType;
  let mockDocument: MockDocument;
  let mockPopup: MockPopup;
  let mockCountdownTimer: {
    innerHTML: string;
    dataset: {
      default: string;
      seconds: string;
      minutes: string;
    };
  };
  let mockLiveRegion: {
    textContent: string | null;
  };
  let mockWindow: MockWindow;
  let popupAttributes: Record<string, string>;
  let fetchMock: jest.Mock;

  const loadSessionTimeout = (): SessionTimeoutType => {
    let instance: SessionTimeoutType | undefined;

    jest.isolateModules(() => {
      const module = require('./session-timeout') as typeof import('./session-timeout');
      instance = new module.SessionTimeout();
    });

    if (!instance) {
      throw new Error('SessionTimeout could not be instantiated');
    }

    return instance;
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2026-12-02T10:00:00'));

    popupAttributes = {
      hidden: 'hidden',
    };

    mockCountdownTimer = {
      innerHTML: '2 minutes remaining',
      dataset: {
        default: '2 minutes remaining',
        seconds: 'seconds',
        minutes: 'minutes',
      },
    };

    mockLiveRegion = {
      textContent: '',
    };

    mockPopup = {
      querySelector: jest.fn((selector: string) => {
        if (selector === '#countdown-timer') {
          return mockCountdownTimer;
        }

        if (selector === '#timeout-modal') {
          return { focus: jest.fn() };
        }

        if (selector === '#timeout-signout-link') {
          return { focus: jest.fn() };
        }

        return null;
      }),
      removeAttribute: jest.fn((attribute: string) => {
        delete popupAttributes[attribute];
      }),
      setAttribute: jest.fn((attribute: string, value: string) => {
        popupAttributes[attribute] = value;
      }),
    };

    mockDocument = {
      getElementById: jest.fn((id: string) => {
        const elements: Record<string, unknown> = {
          'timeout-modal-container': mockPopup,
          'timeout-live-region': mockLiveRegion,
          'timeout-message': {
            textContent: 'Your session is about to expire',
          },
          'main-form': null,
        };

        return elements[id] ?? null;
      }),
      querySelector: jest.fn().mockReturnValue({
        textContent: 'Session timeout',
      }),
      addEventListener: jest.fn(),
      activeElement: null,
      documentElement: {
        lang: 'en',
      },
    };

    mockWindow = {
      location: {
        pathname: '/some-page',
        href: 'http://localhost:3000/some-page',
      },
    };

    fetchMock = jest.fn().mockResolvedValue({});

    Object.defineProperty(global, 'document', {
      value: mockDocument,
      writable: true,
      configurable: true,
    });

    Object.defineProperty(global, 'window', {
      value: mockWindow,
      writable: true,
      configurable: true,
    });

    Object.defineProperty(global, 'location', {
      value: new URL(mockWindow.location.href),
      writable: true,
      configurable: true,
    });

    Object.defineProperty(global, 'fetch', {
      value: fetchMock,
      writable: true,
      configurable: true,
    });

    sessionTimeout = loadSessionTimeout();

    // Clear timers created by module-level initialisation.
    jest.clearAllTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it('should display notification and update countdown when session is about to expire', () => {
    sessionTimeout.scheduleNotificationPopup();

    // Notification should appear two minutes before session expiry.
    jest.advanceTimersByTime(
      sessionTimeout.sessionTimeoutInterval -
      sessionTimeout.TIMEOUT_NOTICE
    );

    expect(sessionTimeout.notificationPopupIsOpen).toBe(true);
    expect(popupAttributes.hidden).toBeUndefined();

    // Countdown should reflect the remaining session time.
    jest.advanceTimersByTime(1000);

    expect(mockCountdownTimer.innerHTML).toBe(
      ' 1 minutes 59 seconds '
    );
  });

  it('should hide notification popup and reset its countdown', () => {
    sessionTimeout.showNotificationPopup(true);

    expect(sessionTimeout.notificationPopupIsOpen).toBe(true);
    expect(popupAttributes.hidden).toBeUndefined();

    sessionTimeout.clearCountdown();
    sessionTimeout.showNotificationPopup(false);

    expect(sessionTimeout.notificationPopupIsOpen).toBe(false);
    expect(popupAttributes.hidden).toBe('hidden');

    expect(mockCountdownTimer.innerHTML).toBe(
      ' 2 minutes remaining '
    );
  });

  it('should announce session timeout message in the live region', () => {
    sessionTimeout.announceTimeoutMessage();

    expect(mockLiveRegion.textContent).toBe('');

    jest.advanceTimersByTime(100);

    expect(mockLiveRegion.textContent).toBe(
      'Session timeout. Your session is about to expire'
    );
  });

  it('should redirect to timed out page when session expires', () => {
    // Prevent the notification from creating additional countdown timers.
    jest.spyOn(
      sessionTimeout,
      'showNotificationPopup'
    ).mockImplementation(() => {});

    sessionTimeout.scheduleSignOut();

    jest.advanceTimersByTime(
      sessionTimeout.sessionTimeoutInterval
    );

    expect(mockWindow.location.href).toContain('?lng=en');
  });

  it('should refresh session timeout after user activity', async () => {
    const pingUser = sessionTimeout.pingUserActive();

    pingUser();

    expect(fetchMock).toHaveBeenCalledWith('/active');

    await Promise.resolve();

    // The successful activity request should schedule a new timeout.
    expect(jest.getTimerCount()).toBeGreaterThan(0);
  });

  it('should handle missing DOM elements without throwing errors', () => {
    mockDocument.getElementById.mockReturnValue(null);
    mockDocument.querySelector.mockReturnValue(null);

    const instance = loadSessionTimeout();

    expect(() => {
      instance.showNotificationPopup(true);
      instance.announceTimeoutMessage();
      instance.clearCountdown();
    }).not.toThrow();

    expect(instance.notificationPopupIsOpen).toBe(true);
  });
});
