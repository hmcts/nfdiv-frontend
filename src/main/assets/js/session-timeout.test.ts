/**
 * @jest-environment jsdom
 */

import type { SessionTimeout as SessionTimeoutType } from './session-timeout';

jest.mock('lodash', () => ({
  throttle: jest.fn((callback: () => void) => callback),
}));

jest.mock('../../steps/urls', () => ({
  TIMED_OUT_URL: '/timed-out',
  WEBCHAT_URL: '/webchat',
}));

const TWENTY_MINUTES = 20 * 60 * 1000;
const TWO_MINUTES = 2 * 60 * 1000;
const TWELVE_HOURS = 12 * 60 * 60 * 1000;

describe('SessionTimeout', () => {
  let sessionTimeout: SessionTimeoutType;
  let fetchMock: jest.Mock;

  const setupDOM = (): void => {
    document.documentElement.lang = 'en';

    document.body.innerHTML = `
      <form id="main-form">
        <input name="_csrf" value="test-csrf-token" />
        <input name="firstName" value="Test" />
      </form>

      <div id="timeout-modal-container" hidden>
        <div id="timeout-modal" tabindex="-1">
          <h1>Session timeout warning</h1>

          <p id="timeout-message">
            Your session is about to expire
          </p>

          <span
            id="countdown-timer"
            data-default="2 minutes"
            data-minutes="minutes"
            data-seconds="seconds"
          ></span>

          <button
            id="timeout-modal-close-button"
            type="button"
          >
            Continue session
          </button>

          <a id="timeout-signout-link" href="/sign-out">
            Sign out
          </a>
        </div>
      </div>

      <div id="timeout-live-region" aria-live="assertive"></div>
    `;
  };

  const loadModule = (): void => {
    const module = require('./session-timeout') as {
      SessionTimeout: typeof SessionTimeoutType;
    };

    sessionTimeout = new module.SessionTimeout();
  };

  beforeEach(() => {
    jest.resetModules();
    jest.useFakeTimers();

    jest.setSystemTime(new Date('2026-01-01T12:00:00Z'));

    window.history.replaceState({}, '', '/application');

    setupDOM();

    fetchMock = jest.fn().mockResolvedValue({
      ok: true,
    });

    Object.defineProperty(globalThis, 'fetch', {
      configurable: true,
      writable: true,
      value: fetchMock,
    });

    loadModule();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();

    document.body.innerHTML = '';

    jest.restoreAllMocks();
  });

  describe('initialisation', () => {
    it('initialises timeout constants correctly', () => {
      expect(sessionTimeout.TWELVE_HOURS).toBe(TWELVE_HOURS);
      expect(sessionTimeout.TWENTY_MINUTES).toBe(TWENTY_MINUTES);
      expect(sessionTimeout.TIMEOUT_NOTICE).toBe(TWO_MINUTES);
    });

    it('initialises with notification popup closed', () => {
      expect(sessionTimeout.notificationPopupIsOpen).toBe(false);
    });

    it('finds required DOM elements', () => {
      expect(sessionTimeout.notificationPopup).not.toBeNull();
      expect(sessionTimeout.popupCloseBtn).not.toBeNull();
      expect(sessionTimeout.countdownTimer).not.toBeNull();
      expect(sessionTimeout.form).not.toBeNull();
      expect(sessionTimeout.liveTimeoutRegion).not.toBeNull();
    });

    it('uses twenty minutes as the default timeout', () => {
      expect(sessionTimeout.sessionTimeoutInterval).toBe(
        TWENTY_MINUTES
      );
    });
  });

  describe('scheduleSignOut', () => {
    it('schedules the timeout notification', () => {
      const popupSpy = jest.spyOn(
        sessionTimeout,
        'showNotificationPopup'
      );

      sessionTimeout.scheduleSignOut();

      jest.advanceTimersByTime(
        TWENTY_MINUTES - TWO_MINUTES
      );

      expect(popupSpy).toHaveBeenCalledWith(true);
    });

    it('does not display the popup before the notification time', () => {
      const popupSpy = jest.spyOn(
        sessionTimeout,
        'showNotificationPopup'
      );

      sessionTimeout.scheduleSignOut();

      jest.advanceTimersByTime(
        TWENTY_MINUTES - TWO_MINUTES - 1000
      );

      expect(popupSpy).not.toHaveBeenCalled();
    });
  });

  describe('showNotificationPopup', () => {
    it('removes the hidden attribute when opening', () => {
      sessionTimeout.showNotificationPopup(true);

      expect(
        sessionTimeout.notificationPopup?.hasAttribute('hidden')
      ).toBe(false);

      expect(sessionTimeout.notificationPopupIsOpen).toBe(true);
    });

    it('adds the hidden attribute when closing', () => {
      sessionTimeout.showNotificationPopup(true);
      sessionTimeout.showNotificationPopup(false);

      expect(
        sessionTimeout.notificationPopup?.getAttribute('hidden')
      ).toBe('hidden');

      expect(sessionTimeout.notificationPopupIsOpen).toBe(false);
    });

    it('starts the countdown when opening', () => {
      const countdownSpy = jest.spyOn(
        sessionTimeout,
        'startCountdown'
      );

      sessionTimeout.showNotificationPopup(true);

      expect(countdownSpy).toHaveBeenCalledTimes(1);
    });

    it('starts screen reader announcements when opening', () => {
      const announcementSpy = jest.spyOn(
        sessionTimeout,
        'startRepeatedAnnouncements'
      );

      sessionTimeout.showNotificationPopup(true);

      expect(announcementSpy).toHaveBeenCalledTimes(1);
    });

    it('stops announcements when closing', () => {
      const stopSpy = jest.spyOn(
        sessionTimeout,
        'stopRepeatedAnnouncements'
      );

      sessionTimeout.showNotificationPopup(false);

      expect(stopSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('countdown', () => {
    it('updates the countdown after one second', () => {
      sessionTimeout.startCountdown();

      jest.advanceTimersByTime(1000);

      expect(sessionTimeout.countdownTimer?.textContent).toBe(
        ' 1 minutes 59 seconds '
      );
    });

    it('updates the countdown after thirty seconds', () => {
      sessionTimeout.startCountdown();

      jest.advanceTimersByTime(30_000);

      expect(sessionTimeout.countdownTimer?.textContent).toBe(
        ' 1 minutes 30 seconds '
      );
    });

    it('displays seconds only when less than one minute remains', () => {
      sessionTimeout.startCountdown();

      jest.advanceTimersByTime(90_000);

      expect(sessionTimeout.countdownTimer?.textContent).toBe(
        ' 30 seconds '
      );
    });

    it('clears the countdown and restores the default text', () => {
      sessionTimeout.startCountdown();

      jest.advanceTimersByTime(30_000);

      sessionTimeout.clearCountdown();

      expect(sessionTimeout.countdownTimer?.textContent).toBe(
        ' 2 minutes '
      );
    });

    it('does not update the countdown after it is cleared', () => {
      sessionTimeout.startCountdown();

      jest.advanceTimersByTime(30_000);

      sessionTimeout.clearCountdown();

      jest.advanceTimersByTime(10_000);

      expect(sessionTimeout.countdownTimer?.textContent).toBe(
        ' 2 minutes '
      );
    });
  });

  describe('convertToHumanReadableText', () => {
    it('returns the default text for two minutes', () => {
      expect(
        sessionTimeout.convertToHumanReadableText(120_000)
      ).toBe(' 2 minutes ');
    });

    it('returns minutes and seconds', () => {
      expect(
        sessionTimeout.convertToHumanReadableText(90_000)
      ).toBe(' 1 minutes 30 seconds ');
    });

    it('returns seconds only for less than one minute', () => {
      expect(
        sessionTimeout.convertToHumanReadableText(45_000)
      ).toBe(' 45 seconds ');
    });

    it('returns zero seconds when countdown reaches zero', () => {
      expect(
        sessionTimeout.convertToHumanReadableText(0)
      ).toBe(' 0 seconds ');
    });

    it('returns an empty string when countdown element is missing', () => {
      sessionTimeout.countdownTimer = null;

      expect(
        sessionTimeout.convertToHumanReadableText(60_000)
      ).toBe('');
    });
  });

  describe('focus management', () => {
    it('focuses the modal when opened', () => {
      sessionTimeout.showNotificationPopup(true);

      expect(document.activeElement?.id).toBe('timeout-modal');
    });

    it('moves focus to the sign-out link on Shift+Tab', () => {
      sessionTimeout.showNotificationPopup(true);

      const event = new KeyboardEvent('keydown', {
        key: 'Tab',
        shiftKey: true,
        bubbles: true,
        cancelable: true,
      });

      document.dispatchEvent(event);

      expect(document.activeElement?.id).toBe(
        'timeout-signout-link'
      );

      expect(event.defaultPrevented).toBe(true);
    });

    it('moves focus back to the modal on Tab', () => {
      sessionTimeout.showNotificationPopup(true);

      const signoutLink = document.getElementById(
        'timeout-signout-link'
      );

      signoutLink?.focus();

      const event = new KeyboardEvent('keydown', {
        key: 'Tab',
        bubbles: true,
        cancelable: true,
      });

      document.dispatchEvent(event);

      expect(document.activeElement?.id).toBe('timeout-modal');
      expect(event.defaultPrevented).toBe(true);
    });

    it('does not prevent unrelated keyboard events', () => {
      sessionTimeout.showNotificationPopup(true);

      const event = new KeyboardEvent('keydown', {
        key: 'Escape',
        bubbles: true,
        cancelable: true,
      });

      document.dispatchEvent(event);

      expect(event.defaultPrevented).toBe(false);
    });
  });

  describe('screen reader announcements', () => {
    it('announces the timeout title and message', () => {
      sessionTimeout.announceTimeoutMessage();

      jest.advanceTimersByTime(100);

      expect(sessionTimeout.liveTimeoutRegion?.textContent).toBe(
        'Session timeout warning. Your session is about to expire'
      );
    });

    it('clears the live region before announcing', () => {
      if (sessionTimeout.liveTimeoutRegion) {
        sessionTimeout.liveTimeoutRegion.textContent =
          'Previous announcement';
      }

      sessionTimeout.announceTimeoutMessage();

      expect(sessionTimeout.liveTimeoutRegion?.textContent).toBe('');
    });

    it('does not announce when the live region is missing', () => {
      sessionTimeout.liveTimeoutRegion = null;

      expect(() => {
        sessionTimeout.announceTimeoutMessage();
      }).not.toThrow();
    });

    it('does not announce when the countdown element is missing', () => {
      sessionTimeout.countdownTimer = null;

      expect(() => {
        sessionTimeout.announceTimeoutMessage();
      }).not.toThrow();
    });

    it('repeats announcements every thirty seconds', () => {
      const announcementSpy = jest.spyOn(
        sessionTimeout,
        'announceTimeoutMessage'
      );

      sessionTimeout.notificationPopupIsOpen = true;

      sessionTimeout.startRepeatedAnnouncements();

      jest.advanceTimersByTime(60_000);

      expect(announcementSpy).toHaveBeenCalledTimes(2);
    });

    it('does not repeat announcements when popup is closed', () => {
      const announcementSpy = jest.spyOn(
        sessionTimeout,
        'announceTimeoutMessage'
      );

      sessionTimeout.notificationPopupIsOpen = false;

      sessionTimeout.startRepeatedAnnouncements();

      jest.advanceTimersByTime(30_000);

      expect(announcementSpy).not.toHaveBeenCalled();
    });

    it('stops repeated announcements', () => {
      const announcementSpy = jest.spyOn(
        sessionTimeout,
        'announceTimeoutMessage'
      );

      sessionTimeout.notificationPopupIsOpen = true;

      sessionTimeout.startRepeatedAnnouncements();

      jest.advanceTimersByTime(30_000);

      expect(announcementSpy).toHaveBeenCalledTimes(1);

      sessionTimeout.stopRepeatedAnnouncements();

      jest.advanceTimersByTime(60_000);

      expect(announcementSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('popup close behaviour', () => {
    it('closes the popup when the continue button is clicked', () => {
      sessionTimeout.schedule();

      sessionTimeout.showNotificationPopup(true);

      sessionTimeout.popupCloseBtn?.click();

      expect(sessionTimeout.notificationPopupIsOpen).toBe(false);

      expect(
        sessionTimeout.notificationPopup?.hasAttribute('hidden')
      ).toBe(true);
    });

    it('resets the session timeout when the popup is closed', () => {
      const scheduleSpy = jest.spyOn(
        sessionTimeout,
        'scheduleSignOut'
      );

      sessionTimeout.schedule();

      sessionTimeout.showNotificationPopup(true);

      sessionTimeout.popupCloseBtn?.click();

      expect(scheduleSpy).toHaveBeenCalledTimes(2);
    });

    it('stops the countdown when the popup is closed', () => {
      sessionTimeout.schedule();

      sessionTimeout.showNotificationPopup(true);

      jest.advanceTimersByTime(30_000);

      sessionTimeout.popupCloseBtn?.click();

      expect(sessionTimeout.countdownTimer?.textContent).toBe(
        ' 2 minutes '
      );
    });
  });

  describe('pingUserActive', () => {
    it('calls the active endpoint when the popup is closed', async () => {
      sessionTimeout.notificationPopupIsOpen = false;

      const handler = sessionTimeout.pingUserActive();

      handler();

      expect(fetchMock).toHaveBeenCalledWith('/active');
    });

    it('does not call the active endpoint when popup is open', () => {
      sessionTimeout.notificationPopupIsOpen = true;

      const handler = sessionTimeout.pingUserActive();

      handler();

      expect(fetchMock).not.toHaveBeenCalled();
    });

    it('reschedules sign-out after successful activity ping', async () => {
      const scheduleSpy = jest.spyOn(
        sessionTimeout,
        'scheduleSignOut'
      );

      const handler = sessionTimeout.pingUserActive();

      handler();

      await Promise.resolve();

      expect(scheduleSpy).toHaveBeenCalledTimes(1);
    });
  });

  describe('saveSessionAndRedirect', () => {
    it('sends form data to the current page', async () => {
      // jsdom does not implement full navigation.
      // Suppress its navigation error during this test.
      const consoleErrorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);

      await sessionTimeout.saveSessionAndRedirect();

      expect(fetchMock).toHaveBeenCalledWith(
        '/application',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'csrf-token': 'test-csrf-token',
          },
        })
      );

      consoleErrorSpy.mockRestore();
    });

    it('adds saveBeforeSessionTimeout to the submitted form', async () => {
      const consoleErrorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);

      await sessionTimeout.saveSessionAndRedirect();

      const requestOptions = fetchMock.mock.calls[0][1] as {
        body: URLSearchParams;
      };

      expect(
        requestOptions.body.get('saveBeforeSessionTimeout')
      ).toBe('true');

      consoleErrorSpy.mockRestore();
    });

    it('does not submit a form when no form exists', async () => {
      const consoleErrorSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => undefined);

      sessionTimeout.form = null;

      await sessionTimeout.saveSessionAndRedirect();

      expect(fetchMock).not.toHaveBeenCalled();

      consoleErrorSpy.mockRestore();
    });
  });

  describe('getSessionTimeoutInterval', () => {
    it('returns twenty minutes for a normal application page', () => {
      expect(sessionTimeout.getSessionTimeoutInterval()).toBe(
        TWENTY_MINUTES
      );
    });

    it('returns twelve hours for the webchat page', () => {
      window.history.replaceState({}, '', '/webchat');

      expect(sessionTimeout.getSessionTimeoutInterval()).toBe(
        TWELVE_HOURS
      );
    });

    it('returns twelve hours for the timed-out page', () => {
      window.history.replaceState({}, '', '/timed-out');

      expect(sessionTimeout.getSessionTimeoutInterval()).toBe(
        TWELVE_HOURS
      );
    });

    it('ignores the timeout query parameter outside development', () => {
      window.history.replaceState(
        {},
        '',
        '/application?timeout=5000'
      );

      expect(sessionTimeout.getSessionTimeoutInterval()).toBe(
        TWENTY_MINUTES
      );
    });
  });
});
