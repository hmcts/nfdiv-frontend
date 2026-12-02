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

type MockCountdownTimer = {
  innerHTML: string;
  dataset: {
    default: string;
    seconds: string;
    minutes: string;
  };
};

type MockLiveRegion = {
  textContent: string;
};

type MockButton = {
  addEventListener: jest.Mock;
};

type MockFocusableElement = {
  focus: jest.Mock;
};

type SessionTimeoutInstance = InstanceType<typeof import('./session-timeout').SessionTimeout>;

describe('SessionTimeout', () => {
  let mockDocument: MockDocument;
  let mockPopup: MockPopup;
  let mockCountdownTimer: MockCountdownTimer;
  let mockLiveRegion: MockLiveRegion;
  let mockCloseButton: MockButton;
  let mockFirstFocusable: MockFocusableElement;
  let mockLastFocusable: MockFocusableElement;

  let sessionTimeout: SessionTimeoutInstance;

  const loadSessionTimeout = (): SessionTimeoutInstance => {
    let instance: SessionTimeoutInstance | undefined;

    jest.isolateModules(() => {
      const module = jest.requireActual<
        typeof import('./session-timeout')
      >('./session-timeout');

      instance = new module.SessionTimeout();
    });

    if (!instance) {
      throw new Error('SessionTimeout could not be instantiated');
    }

    return instance;
  };

  beforeEach(() => {
    jest.useFakeTimers();

    mockCloseButton = {
      addEventListener: jest.fn(),
    };

    mockFirstFocusable = {
      focus: jest.fn(),
    };

    mockLastFocusable = {
      focus: jest.fn(),
    };

    mockCountdownTimer = {
      innerHTML: '',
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
        const elements: Record<string, unknown> = {
          '#timeout-modal-close-button': mockCloseButton,
          '#countdown-timer': mockCountdownTimer,
          '#timeout-modal': mockFirstFocusable,
          '#timeout-signout-link': mockLastFocusable,
        };

        return elements[selector] ?? null;
      }),
      removeAttribute: jest.fn(),
      setAttribute: jest.fn(),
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

    Object.defineProperty(global, 'document', {
      value: mockDocument,
      writable: true,
      configurable: true,
    });

    Object.defineProperty(global, 'location', {
      value: new URL('http://localhost:3000/some-page'),
      writable: true,
      configurable: true,
    });

    Object.defineProperty(global, 'window', {
      value: {
        location: {
          pathname: '/some-page',
          href: 'http://localhost:3000/some-page',
        },
      },
      writable: true,
      configurable: true,
    });

    Object.defineProperty(global, 'fetch', {
      value: jest.fn().mockResolvedValue({}),
      writable: true,
      configurable: true,
    });

    sessionTimeout = loadSessionTimeout();

    // Remove timers created during module initialisation.
    jest.clearAllTimers();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe('getSessionTimeoutInterval', () => {
    it('should return twenty minutes for a normal page', () => {
      expect(sessionTimeout.getSessionTimeoutInterval()).toBe(
        20 * 60 * 1000
      );
    });

    it('should return twelve hours for the webchat page', () => {
      window.location.pathname = '/webchat';

      expect(sessionTimeout.getSessionTimeoutInterval()).toBe(
        12 * 60 * 60 * 1000
      );
    });
  });

  describe('schedule', () => {
    it('should schedule sign out and register notification close event', () => {
      const scheduleSignOutSpy = jest.spyOn(
        sessionTimeout,
        'scheduleSignOut'
      );

      sessionTimeout.schedule();

      expect(scheduleSignOutSpy).toHaveBeenCalledTimes(1);
      expect(mockCloseButton.addEventListener).toHaveBeenCalledWith(
        'click',
        expect.any(Function)
      );
    });
  });

  describe('scheduleSignOut', () => {
    it('should schedule notification popup and sign out timers', () => {
      const notificationSpy = jest.spyOn(
        sessionTimeout,
        'scheduleNotificationPopup'
      );

      sessionTimeout.scheduleSignOut();

      expect(notificationSpy).toHaveBeenCalledTimes(1);
      expect(jest.getTimerCount()).toBe(2);
    });
  });

  describe('scheduleNotificationPopup', () => {
    it('should display notification popup two minutes before timeout', () => {
      const showPopupSpy = jest.spyOn(
        sessionTimeout,
        'showNotificationPopup'
      );

      sessionTimeout.scheduleNotificationPopup();

      jest.advanceTimersByTime(
        sessionTimeout.sessionTimeoutInterval -
        sessionTimeout.TIMEOUT_NOTICE
      );

      expect(showPopupSpy).toHaveBeenCalledWith(true);
    });
  });

  describe('showNotificationPopup', () => {
    it('should display the notification popup', () => {
      const countdownSpy = jest.spyOn(
        sessionTimeout,
        'startCountdown'
      );

      sessionTimeout.showNotificationPopup(true);

      expect(mockPopup.removeAttribute).toHaveBeenCalledWith('hidden');
      expect(sessionTimeout.notificationPopupIsOpen).toBe(true);
      expect(countdownSpy).toHaveBeenCalled();
    });

    it('should hide the notification popup', () => {
      sessionTimeout.showNotificationPopup(false);

      expect(mockPopup.setAttribute).toHaveBeenCalledWith(
        'hidden',
        'hidden'
      );

      expect(sessionTimeout.notificationPopupIsOpen).toBe(false);
    });
  });

  describe('convertToHumanReadableText', () => {
    it('should return seconds when less than one minute remains', () => {
      expect(
        sessionTimeout.convertToHumanReadableText(30000)
      ).toBe(' 30 seconds ');
    });

    it('should return default text when two minutes remain', () => {
      expect(
        sessionTimeout.convertToHumanReadableText(120000)
      ).toBe(' 2 minutes remaining ');
    });

    it('should return minutes and seconds when more than one minute remains', () => {
      expect(
        sessionTimeout.convertToHumanReadableText(90000)
      ).toBe(' 1 minutes 30 seconds ');
    });

    it('should return empty text when countdown element is unavailable', () => {
      sessionTimeout.countdownTimer = null;

      expect(
        sessionTimeout.convertToHumanReadableText(30000)
      ).toBe('');
    });
  });

  describe('startCountdown', () => {
    it('should update countdown every second', () => {
      jest.setSystemTime(new Date('2026-12-02T10:00:00'));

      sessionTimeout.startCountdown();

      jest.advanceTimersByTime(1000);

      expect(mockCountdownTimer.innerHTML).toBe(
        ' 1 minutes 59 seconds '
      );
    });
  });

  describe('clearCountdown', () => {
    it('should clear countdown interval and reset countdown text', () => {
      sessionTimeout.startCountdown();

      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');

      sessionTimeout.clearCountdown();

      expect(clearIntervalSpy).toHaveBeenCalled();
      expect(mockCountdownTimer.innerHTML).toBe(
        ' 2 minutes remaining '
      );
    });
  });

  describe('trapFocusInModal', () => {
    it('should focus the first focusable element', () => {
      sessionTimeout.trapFocusInModal();

      expect(mockFirstFocusable.focus).toHaveBeenCalled();

      expect(mockDocument.addEventListener).toHaveBeenCalledWith(
        'keydown',
        expect.any(Function)
      );
    });

    it('should move focus to last element when Shift+Tab is pressed on first element', () => {
      sessionTimeout.trapFocusInModal();

      mockDocument.activeElement = mockFirstFocusable;

      const keydownHandler = mockDocument.addEventListener.mock.calls.find(
        ([eventName]) => eventName === 'keydown'
      )?.[1] as (event: KeyboardEvent) => void;

      const event = {
        key: 'Tab',
        shiftKey: true,
        preventDefault: jest.fn(),
      } as unknown as KeyboardEvent;

      keydownHandler(event);

      expect(mockLastFocusable.focus).toHaveBeenCalled();
      expect(event.preventDefault).toHaveBeenCalled();
    });

    it('should move focus to first element when Tab is pressed on last element', () => {
      sessionTimeout.trapFocusInModal();

      mockDocument.activeElement = mockLastFocusable;

      const keydownHandler = mockDocument.addEventListener.mock.calls.find(
        ([eventName]) => eventName === 'keydown'
      )?.[1] as (event: KeyboardEvent) => void;

      const event = {
        key: 'Tab',
        shiftKey: false,
        preventDefault: jest.fn(),
      } as unknown as KeyboardEvent;

      keydownHandler(event);

      expect(mockFirstFocusable.focus).toHaveBeenCalledTimes(2);
      expect(event.preventDefault).toHaveBeenCalled();
    });
  });

  describe('announceTimeoutMessage', () => {
    it('should announce timeout message in live region', () => {
      sessionTimeout.announceTimeoutMessage();

      expect(mockLiveRegion.textContent).toBe('');

      jest.advanceTimersByTime(100);

      expect(mockLiveRegion.textContent).toBe(
        'Session timeout. Your session is about to expire'
      );
    });

    it('should not announce when live region is unavailable', () => {
      sessionTimeout.liveTimeoutRegion = null;

      sessionTimeout.announceTimeoutMessage();

      expect(mockLiveRegion.textContent).toBe('');
      expect(jest.getTimerCount()).toBe(0);
    });
  });

  describe('startRepeatedAnnouncements', () => {
    it('should announce repeatedly every thirty seconds when popup is open', () => {
      const announceSpy = jest.spyOn(
        sessionTimeout,
        'announceTimeoutMessage'
      );

      sessionTimeout.notificationPopupIsOpen = true;

      sessionTimeout.startRepeatedAnnouncements();

      jest.advanceTimersByTime(30000);

      expect(announceSpy).toHaveBeenCalledTimes(1);
    });

    it('should not announce when popup is closed', () => {
      const announceSpy = jest.spyOn(
        sessionTimeout,
        'announceTimeoutMessage'
      );

      sessionTimeout.notificationPopupIsOpen = false;

      sessionTimeout.startRepeatedAnnouncements();

      jest.advanceTimersByTime(30000);

      expect(announceSpy).not.toHaveBeenCalled();
    });
  });

  describe('stopRepeatedAnnouncements', () => {
    it('should stop repeated announcements', () => {
      const announceSpy = jest.spyOn(
        sessionTimeout,
        'announceTimeoutMessage'
      );

      sessionTimeout.notificationPopupIsOpen = true;

      sessionTimeout.startRepeatedAnnouncements();
      sessionTimeout.stopRepeatedAnnouncements();

      jest.advanceTimersByTime(60000);

      expect(announceSpy).not.toHaveBeenCalled();
    });
  });

  describe('pingUserActive', () => {
    it('should call active endpoint when user is active and popup is closed', async () => {
      const scheduleSpy = jest.spyOn(
        sessionTimeout,
        'scheduleSignOut'
      );

      const pingUser = sessionTimeout.pingUserActive();

      pingUser();

      expect(global.fetch).toHaveBeenCalledWith('/active');

      await Promise.resolve();

      expect(scheduleSpy).toHaveBeenCalled();
    });

    it('should not call active endpoint when notification popup is open', () => {
      sessionTimeout.notificationPopupIsOpen = true;

      const pingUser = sessionTimeout.pingUserActive();

      pingUser();

      expect(global.fetch).not.toHaveBeenCalled();
    });
  });

  describe('saveSessionAndRedirect', () => {
    it('should redirect to timed out page when there is no form', async () => {
      await sessionTimeout.saveSessionAndRedirect();

      expect(window.location.href).toContain('?lng=en');
    });
  });
});
