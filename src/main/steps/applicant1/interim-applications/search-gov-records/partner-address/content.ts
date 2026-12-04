import { YesOrNo } from '../../../../../app/case/definition';
import { TranslationFn } from '../../../../../app/controller/GetController';
import { FormContent } from '../../../../../app/form/Form';
import { isFieldFilledIn, isInvalidPostcode } from '../../../../../app/form/validation';
import { isUkAddress } from '../../../../applicant1Sequence';
import { CommonContent } from '../../../../common/common.content';

const en = ({ partner }: Partial<CommonContent>) => {
  const addressPostcode = {
    required: 'Enter a postcode.',
    invalid: 'You have not entered a valid UK postcode. Enter a valid UK postcode before continuing.',
    notSelected: `You have not selected your ${partner}’s address. Select their address from the list before continuing.`,
  };

  return {
    title: `What is your ${partner}'s last known address?`,
    partnerAddressHint: `If you’re able to provide your ${partner}’s last known address it may help with the search`,
    partnerDateAtAddresses: `Enter the dates your ${partner} lived at this address`,
    enterPostcode: 'Enter a postcode',
    buildingStreet: 'Enter a building or street address',
    line1: 'Address line 1',
    line2Optional: 'Address line 2 (optional)',
    line3Optional: 'Address line 3 (optional)',
    town: 'Town or city',
    townOptional: 'Town or city (optional)',
    county: 'County (optional)',
    countyOptional: 'County, district, state or province (optional)',
    postcode: 'Postcode',
    postcodeOptional: 'Postal code, zip code or area code',
    country: 'Country',
    findAddress: 'Find address',
    enterUkPostcode: 'Enter UK postcode',
    selectAddress: 'Select an address',
    addressesFound: (addressesFound: number) => `${addressesFound} address${addressesFound !== 1 ? 'es' : ''} found`,
    cannotFindAddress: 'I cannot find the address in the list',
    errors: {
      applicant1SearchGovRecordsPartnerLastKnownAddress1: {
        required: `You have not entered your ${partner}’s building and street address. Enter their building and street address before continuing.`,
      },
      applicant1SearchGovRecordsPartnerLastKnownAddressTown: {
        required: `You have not entered your ${partner}’s town or city. Enter their town or city before continuing.`,
      },
      addressPostcode,
      applicant1SearchGovRecordsPartnerLastKnownAddressPostcode: addressPostcode,
      applicant1SearchGovRecordsPartnerLastKnownAddressCountry: {
        required: `You have not entered your ${partner}’s country. Enter their country before continuing.`,
      },
      applicant1SearchGovRecordsPartnerLastKnownAddressDates: {
        required: `Enter the dates your ${partner} lived at this address`,
      },
    },
  };
};

// @TODO translations should be verified
const cy: typeof en = ({ partner }: Partial<CommonContent>) => {
  const addressPostcode = {
    required: `Nid ydych wedi nodi cod post eich ${partner}. Nodwch ei god post cyn parhau.`,
    invalid: 'Nid ydych wedi nodi cod post DU dilys. Nodwch god post DU dilys cyn parhau.',
    notSelected: `Nid ydych wedi dewis cyfeiriad eich ${partner}. Dewiswch eu cyfeiriad o'r rhestr cyn parhau.`,
  };

  return {
    title: `Beth yw cyfeiriad hysbys diwethaf eich ${partner}?`,
    partnerAddressHint: `Os ydych chi’n gallu darparu cyfeiriad hysbys diwethaf eich ${partner}, efallai y bydd yn helpu gyda'r chwiliad`,
    partnerDateAtAddresses: `Nodwch y dyddiadau y bu eich ${partner} yn byw yn y cyfeiriad hwn`,
    enterPostcode: 'Rhowch god post',
    buildingStreet: 'Rhowch gyfeiriad adeilad neu stryd',
    line1: 'Llinell cyfeiriad 1',
    line2Optional: 'Llinell cyfeiriad 2 (dewisol)',
    line3Optional: 'Llinell cyfeiriad 3 (dewisol)',
    town: 'Tref neu ddinas',
    townOptional: 'Tref neu ddinas (dewisol)',
    county: 'Sir',
    countyOptional: 'Sir, ardal, gwladwriaeth neu dalaith (dewisol)',
    postcode: 'Cod post',
    postcodeOptional: 'Cod post, cod zip neu god ardal (dewisol)',
    country: 'Gwlad',
    findAddress: 'Dod o hyd i gyfeiriad',
    enterUkPostcode: 'Nodwch god post yn y DU',
    selectAddress: 'Dewiswch gyfeiriad',
    addressesFound: (addressesFound: number) => `${addressesFound} address${addressesFound !== 1 ? 'es' : ''} found`,
    cannotFindAddress: "Ni allaf ddod o hyd i'r cyfeiriad yn y rhestr",
    errors: {
      applicant1SearchGovRecordsPartnerLastKnownAddress1: {
        required: `Nid ydych wedi nodi adeilad a chyfeiriad stryd eich ${partner}. Nodwch ei adeilad a'i gyfeiriad stryd cyn parhau.`,
      },
      applicant1SearchGovRecordsPartnerLastKnownAddressTown: {
        required: `Nid ydych wedi nodi tref neu ddinas eich ${partner}. Nodwch ei dref neu ddinas cyn parhau.`,
      },
      addressPostcode,
      applicant1SearchGovRecordsPartnerLastKnownAddressPostcode: addressPostcode,
      applicant1SearchGovRecordsPartnerLastKnownAddressCountry: {
        required: `Nid ydych wedi nodi gwlad eich ${partner}. Nodwch ei wlad cyn parhau.`,
      },
      applicant1SearchGovRecordsPartnerLastKnownAddressDates: {
        required: `Nodwch y dyddiadau y bu eich ${partner} yn byw yn y cyfeiriad hwn`,
      },
    },
  };
};

export const form: FormContent = {
  fields: {
    applicant1SearchGovRecordsPartnerLastKnownAddress1: {
      id: 'address1',
      type: 'text',
      classes: 'govuk-label',
      label: l => l.buildingStreet,
      labelSize: null,
      validator: isFieldFilledIn,
    },
    applicant1SearchGovRecordsPartnerLastKnownAddress2: {
      id: 'address2',
      type: 'text',
      classes: 'govuk-label',
      label: l => l.line2Optional,
      labelSize: null,
    },
    applicant1SearchGovRecordsPartnerLastKnownAddress3: {
      id: 'address3',
      type: 'text',
      classes: 'govuk-label',
      label: l => l.line3Optional,
      labelSize: null,
    },
    applicant1SearchGovRecordsPartnerLastKnownAddressTown: {
      id: 'addressTown',
      type: 'text',
      classes: 'govuk-label govuk-!-width-two-thirds',
      label: l => l.town,
      labelSize: null,
      validator: (value, formData) => {
        if (
          !isUkAddress(
            formData.applicant1SearchGovRecordsPartnerLastKnownAddressCountry,
            formData.applicant1SearchGovRecordsPartnerLastKnownAddressOverseas
          )
        ) {
          return;
        }
        return isFieldFilledIn(value);
      },
    },
    applicant1SearchGovRecordsPartnerLastKnownAddressCounty: {
      id: 'addressCounty',
      type: 'text',
      classes: 'govuk-label govuk-!-width-two-thirds',
      label: l => l.county,
      labelSize: null,
    },
    applicant1SearchGovRecordsPartnerLastKnownAddressPostcode: {
      id: 'addressPostcode',
      type: 'text',
      classes: 'govuk-label govuk-input--width-10',
      autocomplete: 'postal-code',
      label: l => l.postcode,
      labelSize: null,
      attributes: {
        maxLength: 14,
      },
      validator: (value, formData) => {
        if (
          !isUkAddress(
            formData.applicant1SearchGovRecordsPartnerLastKnownAddressCountry,
            formData.applicant1SearchGovRecordsPartnerLastKnownAddressOverseas
          )
        ) {
          return;
        }
        return isInvalidPostcode(value);
      },
    },
    applicant1SearchGovRecordsPartnerLastKnownAddressCountry: {
      id: 'addressCountry',
      type: 'hidden',
      classes: 'govuk-visually--hidden',
      label: l => l.null,
      value: 'UK',
    },
    applicant1SearchGovRecordsPartnerLastKnownAddressOverseas: {
      id: 'addressOverseas',
      type: 'hidden',
      classes: 'govuk-visually--hidden',
      label: l => l.null,
      value: YesOrNo.NO,
    },
    applicant1SearchGovRecordsPartnerLastKnownAddressDates: {
      type: 'textarea',
      classes: 'govuk-input--width-40',
      label: l => l.partnerDateAtAddresses,
      labelSize: 'normal',
      validator: isFieldFilledIn,
    },
  },
  submit: {
    text: l => l.continue,
  },
};

const languages = {
  en,
  cy,
};

export const generateContent: TranslationFn = content => {
  const translations = languages[content.language](content);
  return {
    form,
    ...translations,
  };
};
