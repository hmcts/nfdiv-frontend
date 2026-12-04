import { ApplicationType, YesOrNo } from '../app/case/definition';

import { Step, applicant1PreSubmissionSequence, isCountryUk, isOverseas, isUkAddress } from './applicant1Sequence';
import {
  ENTER_THEIR_ADDRESS,
  MONEY_PROPERTY,
  OTHER_COURT_CASES,
  UPLOAD_YOUR_DOCUMENTS,
  WHO_IS_THE_FINANCIAL_ORDER_FOR,
  YOU_NEED_TO_SERVE,
} from './urls';

describe('Applicant 1 Sequence test', () => {
  describe('ENTER_THEIR_ADDRESS', () => {
    const caseData = {
      applicationType: ApplicationType.SOLE_APPLICATION,
      applicant2AddressCountry: 'United Kingdom',
    };

    test('Applicant 2 Country - United Kingdom', () => {
      const step = applicant1PreSubmissionSequence.find(obj => obj.url === ENTER_THEIR_ADDRESS) as Step;
      expect(step.getNextStep(caseData)).toBe(OTHER_COURT_CASES);
    });

    test('Applicant 2 Country - u.k', () => {
      caseData.applicant2AddressCountry = 'u.k';
      const step = applicant1PreSubmissionSequence.find(obj => obj.url === ENTER_THEIR_ADDRESS) as Step;
      expect(step.getNextStep(caseData)).toBe(OTHER_COURT_CASES);
    });

    test('Applicant 2 Country - France', () => {
      caseData.applicant2AddressCountry = 'France';
      const step = applicant1PreSubmissionSequence.find(obj => obj.url === ENTER_THEIR_ADDRESS) as Step;
      expect(step.getNextStep(caseData)).toBe(YOU_NEED_TO_SERVE);
    });
  });

  describe('MONEY_PROPERTY', () => {
    test('applicant1ApplyForFinancialOrder - YES', () => {
      const caseData = {
        applicant1ApplyForFinancialOrder: YesOrNo.YES,
      };

      const step = applicant1PreSubmissionSequence.find(obj => obj.url === MONEY_PROPERTY) as Step;
      expect(step.getNextStep(caseData)).toBe(WHO_IS_THE_FINANCIAL_ORDER_FOR);
    });

    test('applicant1ApplyForFinancialOrder - NO', () => {
      const caseData = {
        applicant1ApplyForFinancialOrder: YesOrNo.NO,
      };

      const step = applicant1PreSubmissionSequence.find(obj => obj.url === MONEY_PROPERTY) as Step;
      expect(step.getNextStep(caseData)).toBe(UPLOAD_YOUR_DOCUMENTS);
    });
  });
});

describe('isCountryUk test', () => {
  test('True UK terms', () => {
    const ukTermsTest = ['uk', 'unitedkingdom', 'u.k', 'u.k.'];
    for (const term of ukTermsTest) {
      expect(isCountryUk(term)).toBe(true);
    }
  });

  test('False UK term', () => {
    const nonUkCountry = 'France';
    expect(isCountryUk(nonUkCountry)).toBe(false);
  });

  test('Country field set, Not-Formatted, Contains String type', () => {
    expect(isCountryUk('uk' as FormDataEntryValue)).toBe(true);
  });

  test('Country field set, Not-Formatted, Contains File type', () => {
    expect(isCountryUk(new File([] as BlobPart[], '') as FormDataEntryValue)).toBe(false);
  });

  test('Undefined country', () => {
    expect(isCountryUk(undefined)).toBe(false);
  });

  test('null country', () => {
    expect(isCountryUk(null)).toBe(false);
  });
});

describe('isOverseas test', () => {
  test('Overseas field set, Pre-Formatted', () => {
    expect(isOverseas(YesOrNo.YES)).toBe(true);
  });

  test('Overseas field set, Not-Formatted, Contains String type', () => {
    expect(isOverseas('Yes' as FormDataEntryValue)).toBe(true);
  });

  test('Overseas field set, Not-Formatted, Contains File type', () => {
    expect(isOverseas(new File([] as BlobPart[], '') as FormDataEntryValue)).toBe(false);
  });

  test('Undefined overseas field', () => {
    expect(isOverseas(undefined)).toBe(false);
  });

  test('Null overseas field', () => {
    expect(isOverseas(null)).toBe(false);
  });
});

describe('isUkAddress test', () => {
  test('True UK address, Overseas field set to no', () => {
    expect(isUkAddress('United Kingdom', YesOrNo.NO)).toBe(true);
  });

  test('False UK address, Overseas field set to yes', () => {
    expect(isUkAddress('France', YesOrNo.YES)).toBe(false);
  });

  test('False UK address, Overseas field set to no', () => {
    expect(isUkAddress('France', YesOrNo.NO)).toBe(false);
  });

  test('True UK address, Overseas field set to yes', () => {
    expect(isUkAddress('United Kingdom', YesOrNo.YES)).toBe(false);
  });
});
