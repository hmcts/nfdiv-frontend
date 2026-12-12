/**
 * @jest-environment jsdom
 */

import {
  JURISDICTION_INTERSTITIAL_URL,
  PAY_AND_SUBMIT,
  PAY_YOUR_FEE,
  PAY_YOUR_FINAL_ORDER_FEE,
} from '../../steps/urls';

describe('go-back', () => {
  let historyGoSpy: jest.SpyInstance;

  const setupBackLink = () => {
    document.body.innerHTML = `
      <a class="govuk-back-link" href="/previous-page">
        Back
      </a>
    `;
  };

  const loadModule = () => {
    require('./go-back');
  };

  const clickBackLink = () => {
    const backLink = document.querySelector('.govuk-back-link') as HTMLAnchorElement;

    const event = new MouseEvent('click', {
      bubbles: true,
      cancelable: true,
    });

    backLink.dispatchEvent(event);

    return event;
  };

  beforeEach(() => {
    jest.resetModules();

    setupBackLink();

    historyGoSpy = jest.spyOn(window.history, 'go').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.body.innerHTML = '';
    window.history.replaceState({}, '', '/');
  });

  it('does not throw when the back link is missing', () => {
    document.body.innerHTML = '';

    expect(() => loadModule()).not.toThrow();
  });

  it('prevents default navigation when the back link is clicked', () => {
    window.history.replaceState({}, '', '/some-page');

    loadModule();

    const event = clickBackLink();

    expect(event.defaultPrevented).toBe(true);
  });

  it('navigates back one page for a normal URL', () => {
    window.history.replaceState({}, '', '/some-page');

    loadModule();
    clickBackLink();

    expect(historyGoSpy).toHaveBeenCalledWith(-1);
  });

  it('navigates back for a URL similar to a payment page', () => {
    window.history.replaceState({}, '', `${PAY_YOUR_FEE}-extra`);

    loadModule();
    clickBackLink();

    expect(historyGoSpy).toHaveBeenCalledWith(-1);
  });

  it('does not use history navigation for jurisdiction interstitial', () => {
    window.history.replaceState({}, '', JURISDICTION_INTERSTITIAL_URL);

    loadModule();
    clickBackLink();

    expect(historyGoSpy).not.toHaveBeenCalled();
  });

  it.each([PAY_YOUR_FEE, PAY_AND_SUBMIT, PAY_YOUR_FINAL_ORDER_FEE])(
    'uses history navigation for payment page %s with current implementation',
    page => {
      window.history.replaceState({}, '', page);

      loadModule();
      clickBackLink();

      expect(historyGoSpy).toHaveBeenCalledWith(-1);
    }
  );
});
