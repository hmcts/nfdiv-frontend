/**
 * @jest-environment jsdom
 */

// Mock dependencies before importing the module under test.
jest.mock('../../steps/applicant1Sequence', () => ({
  isCountryUk: jest.fn(),
}));

jest.mock('./address/links', () => ({
  hideEnterPostcode: jest.fn(),
  hideInternationalAddressFields: jest.fn(),
  hideUkAddressFields: jest.fn(),
  showEnterPostcode: jest.fn(),
  showInternationalAddressFields: jest.fn(),
  showUkAddressFields: jest.fn(),
}));

jest.mock('./address/select', () => ({}));
jest.mock('./address/submit', () => ({}));

type CountryField =
  | 'applicant1AddressCountry'
  | 'applicant2AddressCountry'
  | 'applicant1SearchGovRecordsPartnerLastKnownAddress1'
  | 'applicant1DispenseLivedTogetherAddressCountry';

type SetupOptions = {
  countries?: Partial<Record<CountryField, string>>;
  backendErrors?: number;
  searchGovRecords?: boolean;
  includeForm?: boolean;
  includePostcode?: boolean;
};

describe('enter-address', () => {
  let isCountryUk: jest.Mock;
  let links: Record<string, jest.Mock>;

  const setupDOM = ({
    countries = {},
    backendErrors = 0,
    searchGovRecords = false,
    includeForm = true,
    includePostcode = true,
  }: SetupOptions = {}) => {
    document.body.innerHTML = '';
    if (includeForm) {
      const form = document.createElement('form');
      form.id = 'main-form';
      for (const [name, value] of Object.entries(countries)) {
        const input = document.createElement('input');
        input.name = name;
        input.value = value ?? '';
        form.appendChild(input);
      }
      document.body.appendChild(form);
    }
    if (includePostcode) {
      const postcode = document.createElement('div');
      postcode.id = 'enterPostcode';
      document.body.appendChild(postcode);
    }
    if (searchGovRecords) {
      const hint = document.createElement('div');
      hint.id = 'applicant1SearchGovRecordsPartnerLastKnownAddressDates-hint';
      document.body.appendChild(hint);
    }
    for (let i = 0; i < backendErrors; i++) {
      const error = document.createElement('div');
      error.className = 'govuk-error-summary';
      document.body.appendChild(error);
    }
  };

  const loadModule = () => require('./enter-address');

  beforeEach(() => {
    jest.resetModules();
    // Important: obtain fresh mocks after resetModules().
    isCountryUk = require('../../steps/applicant1Sequence').isCountryUk as jest.Mock;
    links = require('./address/links') as Record<string, jest.Mock>;
    isCountryUk.mockImplementation((country: string) => country === 'United Kingdom');
    setupDOM();
  });

  afterEach(() => {
    document.body.innerHTML = '';
    jest.clearAllMocks();
  });

  it('does nothing if the main form is missing', () => {
    setupDOM({ includeForm: false });
    expect(() => loadModule()).not.toThrow();
    expect(links.showEnterPostcode).not.toHaveBeenCalled();
    expect(links.hideEnterPostcode).not.toHaveBeenCalled();
  });

  it('does nothing if enterPostcode is missing', () => {
    setupDOM({ includePostcode: false });
    expect(() => loadModule()).not.toThrow();
    expect(links.showEnterPostcode).not.toHaveBeenCalled();
    expect(links.hideEnterPostcode).not.toHaveBeenCalled();
  });

  it('shows postcode entry when no country or backend errors exist', () => {
    loadModule();
    expect(links.hideUkAddressFields).toHaveBeenCalledTimes(1);
    expect(links.hideInternationalAddressFields).toHaveBeenCalledTimes(1);
    expect(links.showEnterPostcode).toHaveBeenCalledTimes(1);
    expect(links.showUkAddressFields).not.toHaveBeenCalled();
    expect(links.showInternationalAddressFields).not.toHaveBeenCalled();
  });

  it('does not treat one error summary as a backend error', () => {
    setupDOM({ backendErrors: 1 });
    loadModule();
    expect(links.showEnterPostcode).toHaveBeenCalledTimes(1);
  });

  it('shows international fields for multiple backend errors without a country', () => {
    setupDOM({ backendErrors: 2 });
    loadModule();
    expect(links.hideEnterPostcode).toHaveBeenCalledTimes(1);
    expect(links.showInternationalAddressFields).toHaveBeenCalledTimes(1);
    expect(links.showUkAddressFields).not.toHaveBeenCalled();
  });

  it('shows UK fields for Search Gov Records with backend errors and no country', () => {
    setupDOM({ backendErrors: 2, searchGovRecords: true });
    loadModule();
    expect(links.hideEnterPostcode).toHaveBeenCalledTimes(1);
    expect(links.showUkAddressFields).toHaveBeenCalledTimes(1);
    expect(links.showInternationalAddressFields).not.toHaveBeenCalled();
  });

  const fields: CountryField[] = [
    'applicant1AddressCountry',
    'applicant2AddressCountry',
    'applicant1SearchGovRecordsPartnerLastKnownAddress1',
    'applicant1DispenseLivedTogetherAddressCountry',
  ];

  it.each(fields)('shows UK fields for UK country in %s', field => {
    setupDOM({ countries: { [field]: 'United Kingdom' } });
    loadModule();
    expect(links.hideEnterPostcode).toHaveBeenCalledTimes(1);
    expect(links.showUkAddressFields).toHaveBeenCalledTimes(1);
    expect(links.showInternationalAddressFields).not.toHaveBeenCalled();
  });

  it.each(fields)('shows international fields for non-UK country in %s', field => {
    setupDOM({ countries: { [field]: 'France' } });
    loadModule();
    expect(links.hideEnterPostcode).toHaveBeenCalledTimes(1);
    expect(links.showInternationalAddressFields).toHaveBeenCalledTimes(1);
    expect(links.showUkAddressFields).not.toHaveBeenCalled();
  });

  it('shows UK fields for Search Gov Records even when country is non-UK', () => {
    setupDOM({
      countries: { applicant1SearchGovRecordsPartnerLastKnownAddress1: 'France' },
      searchGovRecords: true,
    });
    loadModule();
    expect(links.showUkAddressFields).toHaveBeenCalledTimes(1);
    expect(links.showInternationalAddressFields).not.toHaveBeenCalled();
  });

  it('uses applicant 1 country before applicant 2 when both are populated', () => {
    setupDOM({
      countries: {
        applicant1AddressCountry: 'United Kingdom',
        applicant2AddressCountry: 'France',
      },
    });
    loadModule();
    expect(isCountryUk).toHaveBeenCalledWith('United Kingdom');
    expect(links.showUkAddressFields).toHaveBeenCalledTimes(1);
    expect(links.showInternationalAddressFields).not.toHaveBeenCalled();
  });

  it('falls back to applicant 2 when applicant 1 country is empty', () => {
    setupDOM({
      countries: {
        applicant1AddressCountry: '',
        applicant2AddressCountry: 'France',
      },
    });
    loadModule();
    expect(isCountryUk).toHaveBeenCalledWith('France');
    expect(links.showInternationalAddressFields).toHaveBeenCalledTimes(1);
  });
});
