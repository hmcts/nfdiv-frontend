import { isUkAddress } from '../../steps/applicant1Sequence';

import {
  hideEnterPostcode,
  hideInternationalAddressFields,
  hideUkAddressFields,
  showEnterPostcode,
  showInternationalAddressFields,
  showUkAddressFields,
} from './address/links';
import { getById, qsa } from './selectors';

import './address/select';
import './address/submit';

const form = getById('main-form') as HTMLFormElement | null;
if (form && getById('enterPostcode')) {
  const formData = new FormData(form);
  const applicant1AddressCountry = formData.get('applicant1AddressCountry');
  const applicant1AddressOverseas = formData.get('applicant1AddressOverseas');
  const applicant2AddressCountry = formData.get('applicant2AddressCountry');
  const applicant2AddressOverseas = formData.get('applicant2AddressOverseas');
  const applicant1DispenseLivedTogetherAddressCountry = formData.get('applicant1DispenseLivedTogetherAddressCountry');
  const applicant1DispenseLivedTogetherAddressOverseas = formData.get('applicant1DispenseLivedTogetherAddressOverseas');
  const applicant1SearchGovRecordsPartnerLastKnownAddressCountry = formData.get(
    'applicant1SearchGovRecordsPartnerLastKnownAddressCountry'
  );
  const applicant1SearchGovRecordsPartnerLastKnownAddressOverseas = formData.get(
    'applicant1SearchGovRecordsPartnerLastKnownAddressOverseas'
  );
  const applicant1SearchGovRecordsPartnerLastKnownAddress1 = formData.get(
    'applicant1SearchGovRecordsPartnerLastKnownAddress1'
  );
  const addressCountry =
    applicant1AddressCountry ||
    applicant2AddressCountry ||
    applicant1SearchGovRecordsPartnerLastKnownAddressCountry ||
    applicant1DispenseLivedTogetherAddressCountry;
  const hasBackendError = qsa('.govuk-error-summary').length > 1;

  const isSearchGovRecordsForm = getById('applicant1SearchGovRecordsPartnerLastKnownAddressDates-hint') !== null;

  const addressOverseas =
    applicant1AddressOverseas ||
    applicant2AddressOverseas ||
    applicant1SearchGovRecordsPartnerLastKnownAddressOverseas ||
    applicant1DispenseLivedTogetherAddressOverseas;

  const isAddressUk = isUkAddress(addressCountry, addressOverseas);

  if (addressOverseas || addressCountry || hasBackendError) {
    hideEnterPostcode();

    if (!isAddressUk || ((!addressOverseas || !addressCountry) && hasBackendError)) {
      if (isSearchGovRecordsForm) {
        showUkAddressFields();
      } else {
        showInternationalAddressFields();
      }
    } else if (isSearchGovRecordsForm && !applicant1SearchGovRecordsPartnerLastKnownAddress1) {
      hideUkAddressFields();
      hideInternationalAddressFields();
      showEnterPostcode();
    } else {
      showUkAddressFields();
    }
  } else {
    hideUkAddressFields();
    hideInternationalAddressFields();
    showEnterPostcode();
  }
}
