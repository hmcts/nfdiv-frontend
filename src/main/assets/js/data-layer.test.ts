/**
 * @jest-environment jsdom
 */

type TestWindow = Window & {
  dataLayer?: Record<string, unknown>[];
};

const testWindow = window as TestWindow;

describe('data-layer', () => {
  const loadModule = () => {
    require('./data-layer');
  };

  const setupDOM = (language = 'en', errorMessages: string[] = []) => {
    document.documentElement.lang = language;
    document.body.innerHTML = '';

    const list = document.createElement('ul');
    list.className = 'govuk-error-summary__list';
    for (const message of errorMessages) {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = '#error';
      link.textContent = message;
      item.appendChild(link);
      list.appendChild(item);
    }
    document.body.appendChild(list);
  };

  beforeEach(() => {
    jest.resetModules();
    testWindow.dataLayer = [];
    document.body.innerHTML = '';
    document.documentElement.lang = 'en';
  });

  afterEach(() => {
    document.body.innerHTML = '';
    delete (window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer;
  });

  it.each(['en', 'cy'])('records the site language %s', language => {
    setupDOM(language);
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Site language', language },
    ]);
  });

  it('records an empty language when the lang attribute is absent', () => {
    document.documentElement.removeAttribute('lang');
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Site language', language: '' },
    ]);
  });

  it('preserves existing dataLayer events', () => {
    testWindow.dataLayer = [{ event: 'Existing event', value: 'previous' }];
    setupDOM();
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Existing event', value: 'previous' },
      { event: 'Site language', language: 'en' },
    ]);
  });

  it('records one validation error', () => {
    setupDOM('en', ['Enter your postcode']);
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Site language', language: 'en' },
      { event: 'Error shown', errormsg: 'Enter your postcode' },
    ]);
  });

  it('records multiple validation errors in DOM order', () => {
    setupDOM('en', ['Enter your postcode', 'Select your country', 'Enter your address']);
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Site language', language: 'en' },
      { event: 'Error shown', errormsg: 'Enter your postcode' },
      { event: 'Error shown', errormsg: 'Select your country' },
      { event: 'Error shown', errormsg: 'Enter your address' },
    ]);
  });

  it('records no error events when the error list is missing', () => {
    document.body.innerHTML = '<div class="govuk-error-summary"></div>';
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Site language', language: 'en' },
    ]);
  });

  it('records no error events when the error list is empty', () => {
    setupDOM();
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Site language', language: 'en' },
    ]);
  });

  it('extracts text from nested elements within an error link', () => {
    document.body.innerHTML = `
      <ul class="govuk-error-summary__list">
        <li><a href="#postcode-error"><span>Enter a valid postcode</span></a></li>
      </ul>
    `;
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Site language', language: 'en' },
      { event: 'Error shown', errormsg: 'Enter a valid postcode' },
    ]);
  });

  it('handles an error list item without a child element', () => {
    document.body.innerHTML = `
      <ul class="govuk-error-summary__list"><li></li></ul>
    `;
    loadModule();
    expect(testWindow.dataLayer).toEqual([
      { event: 'Site language', language: 'en' },
      { event: 'Error shown', errormsg: undefined },
    ]);
  });

  it('does not throw if window.dataLayer is missing', () => {
    delete (window as unknown as { dataLayer?: Record<string, unknown>[] }).dataLayer;
    setupDOM('en', ['Enter your postcode']);
    expect(() => loadModule()).not.toThrow();
    // The implementation creates a local array, not window.dataLayer.
    expect(testWindow.dataLayer).toBeUndefined();
  });
});
