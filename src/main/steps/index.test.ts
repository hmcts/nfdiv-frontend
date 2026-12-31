import { completeCase } from '../../test/functional/fixtures/completeCase';
import { jointApplicant2CompleteCase } from '../../test/functional/fixtures/jointApplicant2CompleteCase';
import { mockRequest } from '../../test/unit/utils/mockRequest';
import { CaseWithId, Checkbox } from '../app/case/case';
import { ApplicationType, Gender, State, YesOrNo } from '../app/case/definition';
import { AppRequest } from '../app/controller/AppRequest';

import { applicant1PostSubmissionSequence, applicant1PreSubmissionSequence } from './applicant1Sequence';
import { applicant2PostSubmissionSequence, applicant2PreSubmissionSequence } from './applicant2Sequence';
import { deemedServiceApplicationSequence } from './deemedServiceApplicationSequence';
import { respondentSequence } from './respondentSequence';
import {
  APPLICANT_2,
  CHECK_ANSWERS_URL,
  CHECK_JURISDICTION,
  CONFIRM_JOINT_APPLICATION,
  CONTINUE_WITH_YOUR_APPLICATION,
  DEEMED_INTERRUPTION,
  ENTER_YOUR_ACCESS_CODE,
  HAS_RELATIONSHIP_BROKEN_URL,
  HOME_URL,
  HUB_PAGE,
  IN_THE_UK,
  RELATIONSHIP_NOT_BROKEN_URL,
  RESPONDENT,
  REVIEW_THE_APPLICATION,
  UPLOAD_EVIDENCE_DEEMED,
  UPLOAD_YOUR_DOCUMENTS,
  WHERE_YOUR_LIVES_ARE_BASED_URL,
  YOUR_DETAILS_URL,
} from './urls';

import {
  getFirstErroredStep,
  getNextIncompleteStepUrl,
  getNextStepUrl,
  getUserSequence,
  isApplicationReadyToSubmit,
  isConditionalOrderReadyToSubmit,
} from './index';

describe('Steps', () => {
  describe('getNextStepUrl()', () => {
    let mockReq: AppRequest;
    beforeEach(() => {
      mockReq = mockRequest();
    });

    it('returns the next step when correct details a passed', () => {
      mockReq.originalUrl = YOUR_DETAILS_URL;
      const data = { gender: Gender.MALE };
      expect(getNextStepUrl(mockReq, data)).toBe(HAS_RELATIONSHIP_BROKEN_URL);
    });

    it('moves into a dead end when the response matches', () => {
      mockReq.originalUrl = HAS_RELATIONSHIP_BROKEN_URL;
      const data = { applicant1ScreenHasUnionBroken: YesOrNo.NO };
      const actual = getNextStepUrl(mockReq, data);
      expect(actual).toBe(RELATIONSHIP_NOT_BROKEN_URL);
    });

    it('keeps the query string', () => {
      mockReq.originalUrl = `${YOUR_DETAILS_URL}?customQueryString`;
      const data = { gender: Gender.MALE };
      expect(getNextStepUrl(mockReq, data)).toBe(`${HAS_RELATIONSHIP_BROKEN_URL}?customQueryString`);
    });

    it.each([APPLICANT_2, RESPONDENT])('returns / when the next step for applicant 2 is /applicant2/', prefixUrl => {
      mockReq.originalUrl = prefixUrl + HUB_PAGE;
      expect(getNextStepUrl(mockReq, {})).toBe(HOME_URL);
    });
  });

  describe('getNextIncompleteStepUrl()', () => {
    let mockReq: AppRequest;
    beforeEach(() => {
      mockReq = mockRequest();
    });

    it('returns the first url that fails validation', () => {
      expect(getNextIncompleteStepUrl(mockReq)).toBe(YOUR_DETAILS_URL);
    });

    it('returns the next incomplete step if previous is valid', () => {
      mockReq.session.userCase.gender = Gender.MALE;
      mockReq.session.userCase.sameSex = Checkbox.Unchecked;
      expect(getNextIncompleteStepUrl(mockReq)).toBe(HAS_RELATIONSHIP_BROKEN_URL);
    });

    it('returns the previous step if its a dead end', () => {
      mockReq.session.userCase.gender = Gender.MALE;
      mockReq.session.userCase.sameSex = Checkbox.Unchecked;
      mockReq.session.userCase.applicant1ScreenHasUnionBroken = YesOrNo.NO;
      const actual = getNextIncompleteStepUrl(mockReq);
      expect(actual).toBe(HAS_RELATIONSHIP_BROKEN_URL);
    });

    it('keeps the query string', () => {
      mockReq.originalUrl = `${YOUR_DETAILS_URL}?customQueryString`;
      mockReq.session.userCase.gender = Gender.MALE;
      mockReq.session.userCase.sameSex = Checkbox.Unchecked;
      expect(getNextIncompleteStepUrl(mockReq)).toBe(`${HAS_RELATIONSHIP_BROKEN_URL}?customQueryString`);
    });

    it('returns the upload-your-documents step if user has not completed the form', () => {
      mockReq.session.userCase = {
        ...mockReq.session.userCase,
        ...completeCase,
        applicant1CannotUpload: Checkbox.Unchecked,
        applicant1CannotUploadDocuments: [],
      };
      const actual = getNextIncompleteStepUrl(mockReq);
      expect(actual).toBe(UPLOAD_YOUR_DOCUMENTS);
    });

    it('returns the check-your-answers step if user has completed the form', () => {
      mockReq.session.userCase = {
        ...mockReq.session.userCase,
        ...completeCase,
      };
      const actual = getNextIncompleteStepUrl(mockReq);
      expect(actual).toBe(CHECK_ANSWERS_URL);
    });

    it("uses applicant 2's sequence if they are logged in as applicant 2", () => {
      mockReq.originalUrl = `${APPLICANT_2}${ENTER_YOUR_ACCESS_CODE}`;
      mockReq.session.isApplicant2 = true;
      mockReq.session.userCase.caseReference = '1234123412341234';
      mockReq.session.userCase.accessCode = 'QWERTY78';
      mockReq.session.userCase.applicationType = ApplicationType.JOINT_APPLICATION;
      const actual = getNextIncompleteStepUrl(mockReq);
      expect(actual).toBe(`${APPLICANT_2}${HAS_RELATIONSHIP_BROKEN_URL}`);
    });

    it("uses respondent's sequence if they are logged in as respondent", () => {
      mockReq.originalUrl = `${RESPONDENT}${ENTER_YOUR_ACCESS_CODE}`;
      mockReq.session.isApplicant2 = true;
      mockReq.session.userCase.caseReference = '1234123412341234';
      mockReq.session.userCase.accessCode = 'QWERTY78';
      mockReq.session.userCase.applicationType = ApplicationType.SOLE_APPLICATION;
      const actual = getNextIncompleteStepUrl(mockReq);
      expect(actual).toBe(`${RESPONDENT}${REVIEW_THE_APPLICATION}`);
    });

    it('returns the last step if applicant2 has completed the form', () => {
      mockReq.originalUrl = `${APPLICANT_2}${ENTER_YOUR_ACCESS_CODE}`;
      mockReq.session.isApplicant2 = true;
      mockReq.session.userCase = {
        ...mockReq.session.userCase,
        ...jointApplicant2CompleteCase,
        state: State.AwaitingApplicant2Response,
        applicant2Confirmation: YesOrNo.YES,
        applicant2Explanation: YesOrNo.NO,
        applicant2IConfirmPrayer: Checkbox.Checked,
        applicant2StatementOfTruth: Checkbox.Checked,
        applicant2InRefuge: YesOrNo.NO,
      };

      const actual = getNextIncompleteStepUrl(mockReq);
      expect(actual).toBe(`${APPLICANT_2}${CONFIRM_JOINT_APPLICATION}`);
    });

    it("uses applicant 1's CO sequence if state is ConditionalOrderDrafted/ConditionalOrderPending", () => {
      const testStates = [State.ConditionalOrderPending, State.ConditionalOrderDrafted];
      for (const state of testStates) {
        mockReq.session.userCase.state = state;
        mockReq.session.isApplicant2 = false;
        const actual = getNextIncompleteStepUrl(mockReq);
        expect(actual).toBe(CONTINUE_WITH_YOUR_APPLICATION);
      }
    });

    it("uses applicant 2's CO sequence if state is ConditionalOrderDrafted/ConditionalOrderPending", () => {
      const testStates = [State.ConditionalOrderPending, State.ConditionalOrderDrafted];
      for (const state of testStates) {
        mockReq.session.userCase.state = state;
        mockReq.session.isApplicant2 = true;
        const actual = getNextIncompleteStepUrl(mockReq);
        expect(actual).toBe(`${APPLICANT_2}${CONTINUE_WITH_YOUR_APPLICATION}`);
      }
    });
  });

  describe('isApplicationReadyToSubmit()', () => {
    it('returns false if nextStepUrl is /irretrievable-breakdown', () => {
      const isApplicationReadyToSubmitBoolean = isApplicationReadyToSubmit(HAS_RELATIONSHIP_BROKEN_URL);
      expect(isApplicationReadyToSubmitBoolean).toBeFalsy();
    });

    it('returns true if nextStepUrl is /', () => {
      const isApplicationReadyToSubmitBoolean = isApplicationReadyToSubmit(HOME_URL);
      expect(isApplicationReadyToSubmitBoolean).toBeTruthy();
    });

    it('returns true if nextStepUrl starts with /pay', () => {
      const isApplicationReadyToSubmitBoolean = isApplicationReadyToSubmit('/pay/?lng=eng');
      expect(isApplicationReadyToSubmitBoolean).toBeTruthy();
    });
  });

  describe('isConditionalOrderReadyToSubmit()', () => {
    let mockReq: AppRequest;
    beforeEach(() => {
      mockReq = mockRequest();
    });

    it('returns true if is app1 and applicant1ConfirmInformationStillCorrect not empty', () => {
      mockReq.session.userCase.applicant1ConfirmInformationStillCorrect = YesOrNo.YES;
      mockReq.session.userCase.applicant2ConfirmInformationStillCorrect = undefined;
      const isApp2 = false;
      const isConditionalOrderReadyToSubmitResult = isConditionalOrderReadyToSubmit(mockReq.session.userCase, isApp2);
      expect(isConditionalOrderReadyToSubmitResult).toBe(true);
    });

    it('returns true if is app2 and applicant2ConfirmInformationStillCorrect not empty', () => {
      mockReq.session.userCase.applicant1ConfirmInformationStillCorrect = undefined;
      mockReq.session.userCase.applicant2ConfirmInformationStillCorrect = YesOrNo.NO;
      const isApp2 = true;
      const isConditionalOrderReadyToSubmitResult = isConditionalOrderReadyToSubmit(mockReq.session.userCase, isApp2);
      expect(isConditionalOrderReadyToSubmitResult).toBe(true);
    });

    it('returns false if is app1 and applicant1ConfirmInformationStillCorrect is empty', () => {
      mockReq.session.userCase.applicant1ConfirmInformationStillCorrect = undefined;
      mockReq.session.userCase.applicant2ConfirmInformationStillCorrect = YesOrNo.YES;
      const isApp2 = false;
      const isConditionalOrderReadyToSubmitResult = isConditionalOrderReadyToSubmit(mockReq.session.userCase, isApp2);
      expect(isConditionalOrderReadyToSubmitResult).toBe(false);
    });

    it('returns false if is app2 and applicant2ConfirmInformationStillCorrect is empty', () => {
      mockReq.session.userCase.applicant1ConfirmInformationStillCorrect = YesOrNo.YES;
      mockReq.session.userCase.applicant2ConfirmInformationStillCorrect = undefined;
      const isApp2 = true;
      const isConditionalOrderReadyToSubmitResult = isConditionalOrderReadyToSubmit(mockReq.session.userCase, isApp2);
      expect(isConditionalOrderReadyToSubmitResult).toBe(false);
    });
  });

  describe('getUserSequence()', () => {
    let mockReq: AppRequest;
    beforeEach(() => {
      mockReq = mockRequest();
    });

    it('returns respondentSequence if is applicant2 and sole', () => {
      mockReq.session.userCase = {
        id: '1234',
        state: State.Holding,
        applicationType: ApplicationType.SOLE_APPLICATION,
      } as CaseWithId;
      mockReq.session.isApplicant2 = true;

      const result = getUserSequence(mockReq);
      expect(result).toEqual(respondentSequence);
    });

    it('returns applicant2PreSubmissionSequence if is applicant2, joint and pre-submission state', () => {
      mockReq.session.userCase = {
        id: '1234',
        state: State.Draft,
        applicationType: ApplicationType.JOINT_APPLICATION,
      } as CaseWithId;
      mockReq.session.isApplicant2 = true;

      const result = getUserSequence(mockReq);
      expect(result).toEqual(applicant2PreSubmissionSequence);
    });

    it('returns applicant2PreSubmissionSequence if is applicant2, joint and post-submission state', () => {
      mockReq.session.userCase = {
        id: '1234',
        state: State.AwaitingFinalOrder,
        applicationType: ApplicationType.JOINT_APPLICATION,
      } as CaseWithId;
      mockReq.session.isApplicant2 = true;

      const result = getUserSequence(mockReq);
      expect(result).toEqual(applicant2PostSubmissionSequence);
    });

    test.each([[ApplicationType.JOINT_APPLICATION, ApplicationType.SOLE_APPLICATION]])(
      'returns applicant1PreSubmissionSequence if is applicant 1, %s and pre-submission state',
      async applicationType => {
        mockReq.session.userCase = {
          id: '1234',
          state: State.Draft,
          applicationType,
        } as CaseWithId;
        mockReq.session.isApplicant2 = false;

        const result = getUserSequence(mockReq);
        expect(result).toEqual(applicant1PreSubmissionSequence);
      }
    );

    test.each([[ApplicationType.JOINT_APPLICATION, ApplicationType.SOLE_APPLICATION]])(
      'returns applicant1PostSubmissionSequence if is applicant 1, %s and pre-submission state',
      async applicationType => {
        mockReq.session.userCase = {
          id: '1234',
          state: State.AwaitingConditionalOrder,
          applicationType,
        } as CaseWithId;
        mockReq.session.isApplicant2 = false;

        const result = getUserSequence(mockReq);
        expect(result).toEqual(applicant1PostSubmissionSequence);
      }
    );
  });

  describe('getFirstErroredStep', () => {
    let mockReq: AppRequest;
    beforeEach(() => {
      mockReq = mockRequest();

      const completeDeemedServiceApplication = {
        applicant1InterimAppsIUnderstand: Checkbox.Checked,
        applicant1InterimAppsUseHelpWithFees: YesOrNo.NO,
        applicant1InterimAppsCanUploadEvidence: YesOrNo.NO,
        applicant1DeemedNoEvidenceStatement: 'No evidence statement',
        applicant1InterimAppsStatementOfTruth: Checkbox.Checked,
      };

      mockReq.session.userCase = {
        id: '1234',
        state: State.Holding,
        applicationType: ApplicationType.SOLE_APPLICATION,
        ...completeDeemedServiceApplication,
      } as CaseWithId;
    });

    it('returns undefined if all steps are complete', () => {
      const result = getFirstErroredStep(mockReq, deemedServiceApplicationSequence);
      expect(result).toEqual(undefined);
    });

    it('returns the first errored step if a step is incomplete', () => {
      mockReq.session.userCase.applicant1InterimAppsCanUploadEvidence = YesOrNo.YES;

      const result = getFirstErroredStep(mockReq, deemedServiceApplicationSequence);
      expect(result).toEqual(UPLOAD_EVIDENCE_DEEMED);
    });

    it('handles repeated steps', () => {
      const dummySequence = [
        {
          url: DEEMED_INTERRUPTION,
          getNextStep: () => DEEMED_INTERRUPTION,
        },
        {
          url: DEEMED_INTERRUPTION,
          getNextStep: () => DEEMED_INTERRUPTION,
        },
      ];

      const result = getFirstErroredStep(mockReq, dummySequence);
      expect(result).toEqual(undefined);
    });

    it('handles empty sequences', () => {
      const dummySequence = [];
      const result = getFirstErroredStep(mockReq, dummySequence);
      expect(result).toEqual(undefined);
    });
  });

  describe('getNextStepUrl() when changing an answer from check your answers', () => {
    const queryParam = 'checkAnswersBackLink=true';
    const answered = { ...completeCase, state: State.Draft };
    const missingJurisdiction = { ...answered, applicant1LifeBasedInEnglandAndWales: undefined };

    const nextUrl = (originalUrl: string, userCase: Record<string, unknown>) => {
      const req = mockRequest({ userCase });
      req.originalUrl = originalUrl;
      return getNextStepUrl(req, req.session.userCase);
    };

    it('returns to check your answers and removes the flag', () => {
      expect(nextUrl(`${YOUR_DETAILS_URL}?${queryParam}`, answered)).toBe(CHECK_ANSWERS_URL);
    });

    it('keeps other query parameters', () => {
      expect(nextUrl(`${YOUR_DETAILS_URL}?${queryParam}&lng=cy`, answered)).toBe(`${CHECK_ANSWERS_URL}?lng=cy`);
    });

    it('goes to an unanswered page and keeps the flag', () => {
      expect(nextUrl(`${IN_THE_UK}?${queryParam}`, { state: State.Draft })).toBe(`${YOUR_DETAILS_URL}?${queryParam}`);
    });

    it('goes to the jurisdiction start page from outside that section', () => {
      expect(nextUrl(`${YOUR_DETAILS_URL}?${queryParam}`, missingJurisdiction)).toBe(
        `${CHECK_JURISDICTION}?${queryParam}`
      );
    });

    it('does not reload the jurisdiction start page', () => {
      expect(nextUrl(`${CHECK_JURISDICTION}?${queryParam}`, missingJurisdiction)).toBe(
        `${WHERE_YOUR_LIVES_ARE_BASED_URL}?${queryParam}`
      );
    });
  });
});
