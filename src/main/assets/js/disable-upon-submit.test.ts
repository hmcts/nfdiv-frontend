/**
 * @jest-environment jsdom
 */

import { DISABLE_UPON_SUBMIT } from '../../steps/common/content.utils';

describe('disable-upon-submit', () => {
  const DEBOUNCE_TIMEOUT = 10000;

  const setupDOM = () => {
    document.body.innerHTML = `
      <button id="submit-1" class="${DISABLE_UPON_SUBMIT}">
        Submit
      </button>

      <button id="submit-2" class="${DISABLE_UPON_SUBMIT}">
        Submit another
      </button>

      <button id="other-button">
        Other
      </button>
    `;
  };

  const loadModule = () => {
    require('./disable-upon-submit');
  };

  const clickButton = (id: string): MouseEvent => {
    const button = document.getElementById(id);

    if (!button) {
      throw new Error(`Button ${id} not found`);
    }

    const event = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });

    button.dispatchEvent(event);

    return event;
  };

  beforeEach(() => {
    jest.resetModules();
    jest.useFakeTimers();

    setupDOM();
  });

  afterEach(() => {
    jest.clearAllTimers();
    jest.useRealTimers();

    document.body.innerHTML = '';
  });

  describe('initialization', () => {
    it('does not throw when no submit buttons exist', () => {
      document.body.innerHTML = '';

      expect(() => loadModule()).not.toThrow();
    });

    it('does not prevent clicks on buttons without the configured class', () => {
      loadModule();

      const event = clickButton('other-button');

      expect(event.defaultPrevented).toBe(false);
    });
  });

  describe('debounce behaviour', () => {
    it('allows the first submit click', () => {
      loadModule();

      const event = clickButton('submit-1');

      expect(event.defaultPrevented).toBe(false);
    });

    it('prevents a second submit click within 10 seconds', () => {
      loadModule();

      const firstClick = clickButton('submit-1');
      const secondClick = clickButton('submit-1');

      expect(firstClick.defaultPrevented).toBe(false);
      expect(secondClick.defaultPrevented).toBe(true);
    });

    it('prevents another click before the debounce timeout expires', () => {
      loadModule();

      clickButton('submit-1');

      jest.advanceTimersByTime(9999);

      const secondClick = clickButton('submit-1');

      expect(secondClick.defaultPrevented).toBe(true);
    });

    it('allows another click after 10 seconds', () => {
      loadModule();

      clickButton('submit-1');

      jest.advanceTimersByTime(DEBOUNCE_TIMEOUT);

      const secondClick = clickButton('submit-1');

      expect(secondClick.defaultPrevented).toBe(false);
    });

    it('starts a new debounce period after the timeout', () => {
      loadModule();

      clickButton('submit-1');

      jest.advanceTimersByTime(DEBOUNCE_TIMEOUT);

      const secondClick = clickButton('submit-1');
      const thirdClick = clickButton('submit-1');

      expect(secondClick.defaultPrevented).toBe(false);
      expect(thirdClick.defaultPrevented).toBe(true);
    });

    it('prevents rapid repeated clicks', () => {
      loadModule();

      const events = Array.from(
        { length: 5 },
        () => clickButton('submit-1')
      );

      expect(events[0].defaultPrevented).toBe(false);

      events.slice(1).forEach(event => {
        expect(event.defaultPrevented).toBe(true);
      });
    });
  });

  describe('multiple submit buttons', () => {
    it('prevents clicking another submit button during debounce', () => {
      loadModule();

      const firstClick = clickButton('submit-1');
      const secondClick = clickButton('submit-2');

      expect(firstClick.defaultPrevented).toBe(false);
      expect(secondClick.defaultPrevented).toBe(true);
    });

    it('allows another submit button after the timeout', () => {
      loadModule();

      clickButton('submit-1');

      jest.advanceTimersByTime(DEBOUNCE_TIMEOUT);

      const secondClick = clickButton('submit-2');

      expect(secondClick.defaultPrevented).toBe(false);
    });
  });
});
