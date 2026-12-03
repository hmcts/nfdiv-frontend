import { mockRequest } from '../../test/unit/utils/mockRequest';
import { CaseWithId } from '../app/case/case';
import { ApplicationType, State, YesOrNo } from '../app/case/definition';
import { AppRequest } from '../app/controller/AppRequest';

import { ROUTE_HIDE_CONDITIONS, shouldHideRouteFromUser, shouldRedirectRouteToHub } from './routeHiding';
import {
  ACCESSIBILITY_STATEMENT_URL,
  APPLICANT_2,
  CHECK_ANSWERS_ALTERNATIVE,
  CHECK_ANSWERS_BAILIFF,
  CHECK_ANSWERS_DEEMED,
  CHECK_YOUR_ANSWERS_GOV_RECORDS,
  FINALISING_YOUR_APPLICATION,
  GENERAL_APPLICATION_SUBMITTED,
  HAVE_THEY_RECEIVED,
  MAKE_AN_APPLICATION,
  OPTIONS_FOR_PROGRESSING,
  PAY_YOUR_SERVICE_FEE,
  PageLink,
  RESPONDENT,
  REVIEW_THE_APPLICATION,
  SERVICE_APPLICATION_SUBMITTED,
} from './urls';

describe('routeHiding', () => {
  let mockReq: AppRequest;
  beforeEach(() => {
    mockReq = mockRequest();
    mockReq.session.userCase = {
      id: '1234',
      applicationType: ApplicationType.JOINT_APPLICATION,
    } as CaseWithId;
  });

  describe('shouldHideRouteFromUser()', () => {
    test('return false if no userCase in session', () => {
      mockReq.session.userCase = false as unknown as CaseWithId;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of conditions', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of conditions and has a trailing slash', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL + '/';
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of conditions and has parameters', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL + '?lng=en';
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of conditions and has a trailing slash and parameters', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL + '/?lng=en';
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of conditions and has a value', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL + '#value';
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });

    test('return true if URL fulfils the hide condition', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION;
      mockReq.session.userCase = {
        id: '1234',
        state: State.FinalOrderRequested,
        applicationType: ApplicationType.JOINT_APPLICATION,
      } as CaseWithId;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('return true if URL is in the list of conditions but has a trailing slash', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION + '/';
      mockReq.session.userCase = {
        id: '1234',
        state: State.FinalOrderRequested,
        applicationType: ApplicationType.JOINT_APPLICATION,
      } as CaseWithId;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('return true if URL is in the list of conditions but has parameters', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION + '?lng=en';
      mockReq.session.userCase = {
        id: '1234',
        state: State.FinalOrderRequested,
        applicationType: ApplicationType.JOINT_APPLICATION,
      } as CaseWithId;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('return true if URL is in the list of conditions but has a trailing slash and parameters', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION + '/?lng=en';
      mockReq.session.userCase = {
        id: '1234',
        state: State.FinalOrderRequested,
        applicationType: ApplicationType.JOINT_APPLICATION,
      } as CaseWithId;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('return true if URL is in the list of conditions but has a value', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION + '#value';
      mockReq.session.userCase = {
        id: '1234',
        state: State.FinalOrderRequested,
        applicationType: ApplicationType.JOINT_APPLICATION,
      } as CaseWithId;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('Should return true for generalApplicationD11SubmittedJourneySequence URLs when the case is issued', () => {
      mockReq.url = MAKE_AN_APPLICATION;
      mockReq.session.userCase = { issueDate: new Date().toString() } as CaseWithId;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('Should return false for generalApplicationD11SubmittedJourneySequence URLs before the case is issued', () => {
      mockReq.url = MAKE_AN_APPLICATION + '/?lng=en';
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });
  });

  describe('shouldRedirectRouteToHub()', () => {
    test('return false if URL is not in the list of routes to redirect to hub', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL;
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of routes to redirect to hub and has a trailing slash', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL + '/';
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of routes to redirect to hub and has parameters', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL + '?lng=en';
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of routes to redirect to hub and has a trailing slash and parameters', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL + '/?lng=en';
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeFalsy();
    });

    test('return false if URL is not in the list of routes to redirect to hub and has a value', () => {
      mockReq.url = ACCESSIBILITY_STATEMENT_URL + '#value';
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeFalsy();
    });

    test('return true if URL is in the list of routes to redirect to hub', () => {
      mockReq.url = CHECK_ANSWERS_DEEMED;
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeTruthy();
    });

    test('return true if URL is in the list of routes to redirect to hub but has a trailing slash', () => {
      mockReq.url = CHECK_ANSWERS_DEEMED + '/';
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeTruthy();
    });

    test('return true if URL is in the list of routes to redirect to hub but has parameters', () => {
      mockReq.url = CHECK_ANSWERS_DEEMED + '?lng=en';
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeTruthy();
    });

    test('return true if URL is in the list of routes to redirect to hub but has a trailing slash and parameters', () => {
      mockReq.url = CHECK_ANSWERS_DEEMED + '/?lng=en';
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeTruthy();
    });

    test('return true if URL is in the list of routes to redirect to hub but has a value', () => {
      mockReq.url = CHECK_ANSWERS_DEEMED + '#value';
      const result = shouldRedirectRouteToHub(mockReq);
      expect(result).toBeTruthy();
    });
  });

  describe('ROUTE_HIDE_CONDITIONS', () => {
    test('URLs should only be associated with one condition each', () => {
      const allUrls: PageLink[] = ROUTE_HIDE_CONDITIONS.map(i => i.urls).flat();
      expect(new Set(allUrls).size).toEqual(allUrls.length);
    });

    test('check FINALISING_YOUR_APPLICATION condition (state)', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION;
      mockReq.session.userCase.state = State.FinalOrderRequested;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('check FINALISING_YOUR_APPLICATION condition (applicant1AppliedForFinalOrderFirst)', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION;
      mockReq.session.userCase.applicant1AppliedForFinalOrderFirst = YesOrNo.YES;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('Dont hide FINALISING_YOUR_APPLICATION when s2s-fo not submitted yet (app1)', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION;
      mockReq.session.userCase.applicant1AppliedForFinalOrderFirst = YesOrNo.YES;
      mockReq.session.userCase.doesApplicant1IntendToSwitchToSole = YesOrNo.YES;
      mockReq.session.userCase.dateApplicant1DeclaredIntentionToSwitchToSoleFo = '2022-10-10';

      mockReq.session.userCase.state = State.AwaitingJointFinalOrder;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });

    test('Hide FINALISING_YOUR_APPLICATION when s2s-fo has been submitted (app1)', () => {
      mockReq.url = FINALISING_YOUR_APPLICATION;
      mockReq.session.userCase.applicant1AppliedForFinalOrderFirst = YesOrNo.YES;
      mockReq.session.userCase.doesApplicant1IntendToSwitchToSole = YesOrNo.YES;
      mockReq.session.userCase.dateApplicant1DeclaredIntentionToSwitchToSoleFo = '2022-10-10';

      mockReq.session.userCase.state = State.FinalOrderRequested;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('check RESPONDENT/FINALISING_YOUR_APPLICATION condition (state)', () => {
      mockReq.url = `${RESPONDENT}${FINALISING_YOUR_APPLICATION}`;
      mockReq.session.userCase.state = State.FinalOrderRequested;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('check RESPONDENT/FINALISING_YOUR_APPLICATION condition (applicant2AppliedForFinalOrderFirst)', () => {
      mockReq.url = `${RESPONDENT}${FINALISING_YOUR_APPLICATION}`;
      mockReq.session.userCase.applicant2AppliedForFinalOrderFirst = YesOrNo.YES;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('Dont hide RESPONDENT/FINALISING_YOUR_APPLICATION when s2s-fo not submitted yet (app2)', () => {
      mockReq.url = `${RESPONDENT}${FINALISING_YOUR_APPLICATION}`;
      mockReq.session.userCase.applicant2AppliedForFinalOrderFirst = YesOrNo.YES;
      mockReq.session.userCase.doesApplicant2IntendToSwitchToSole = YesOrNo.YES;
      mockReq.session.userCase.dateApplicant2DeclaredIntentionToSwitchToSoleFo = '2022-10-10';

      mockReq.session.userCase.state = State.AwaitingJointFinalOrder;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeFalsy();
    });

    test('Hide RESPONDENT/FINALISING_YOUR_APPLICATION when s2s-fo has been submitted (app2)', () => {
      mockReq.url = `${RESPONDENT}${FINALISING_YOUR_APPLICATION}`;
      mockReq.session.userCase.applicant2AppliedForFinalOrderFirst = YesOrNo.YES;
      mockReq.session.userCase.doesApplicant2IntendToSwitchToSole = YesOrNo.YES;
      mockReq.session.userCase.dateApplicant2DeclaredIntentionToSwitchToSoleFo = '2022-10-10';

      mockReq.session.userCase.state = State.FinalOrderRequested;
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    test('check AoS URL condition', () => {
      mockReq.url = `${RESPONDENT}${REVIEW_THE_APPLICATION}`;
      mockReq.session.userCase.dateAosSubmitted = '2021-05-10';
      const result = shouldHideRouteFromUser(mockReq);
      expect(result).toBeTruthy();
    });

    describe('No response journey', () => {
      test('Visible in AosOverdue state', () => {
        mockReq.url = OPTIONS_FOR_PROGRESSING;
        mockReq.session.userCase.state = State.AosOverdue;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });

      test('Not visible in AwaitingAos state', () => {
        mockReq.url = OPTIONS_FOR_PROGRESSING;
        mockReq.session.userCase.state = State.AwaitingAos;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('Not visible in AwaitingService state', () => {
        mockReq.url = OPTIONS_FOR_PROGRESSING;
        mockReq.session.userCase.state = State.AwaitingService;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });
    });

    describe('Service Application Submitted URL condition', () => {
      test('Visible when service application was made online', () => {
        mockReq.url = SERVICE_APPLICATION_SUBMITTED;
        mockReq.session.userCase.state = State.AwaitingServiceConsideration;
        mockReq.session.userCase.serviceApplicationSubmittedOnline = YesOrNo.YES;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });

      test('Not visible when service application was made offline', () => {
        mockReq.url = SERVICE_APPLICATION_SUBMITTED;
        mockReq.session.userCase.state = State.AwaitingServiceConsideration;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });
    });

    describe('Service Application step URL condition', () => {
      test('Not visible in AwaitingServiceConsideration state', () => {
        mockReq.url = CHECK_ANSWERS_DEEMED;
        mockReq.session.userCase.state = State.AwaitingServiceConsideration;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('Not visible in AwaitingDocuments state', () => {
        mockReq.url = CHECK_ANSWERS_BAILIFF;
        mockReq.session.userCase.state = State.AwaitingDocuments;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('Not visible in AwaitingServicePayment state', () => {
        mockReq.url = CHECK_ANSWERS_ALTERNATIVE;
        mockReq.session.userCase.state = State.AwaitingServicePayment;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('Visible in AosOverdue state', () => {
        mockReq.url = CHECK_ANSWERS_DEEMED;
        mockReq.session.userCase.state = State.AosOverdue;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });

      test('Visible in AosDrafted state', () => {
        mockReq.url = CHECK_ANSWERS_DEEMED;
        mockReq.session.userCase.state = State.AosDrafted;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });
    });

    describe('Pay Service Fee URL condition', () => {
      test('Visible when service application was made online', () => {
        mockReq.url = PAY_YOUR_SERVICE_FEE;
        mockReq.session.userCase.state = State.AwaitingServicePayment;
        mockReq.session.userCase.serviceApplicationSubmittedOnline = YesOrNo.YES;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });

      test('Not visible when service application was made offline', () => {
        mockReq.url = PAY_YOUR_SERVICE_FEE;
        mockReq.session.userCase.state = State.AwaitingServicePayment;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });
    });

    describe('General Application Submitted URL condition', () => {
      test('Visible when case is in GeneralApplicationReceived', () => {
        mockReq.url = GENERAL_APPLICATION_SUBMITTED;
        mockReq.session.userCase.state = State.GeneralApplicationReceived;
        mockReq.session.userCase.serviceApplicationSubmittedOnline = YesOrNo.YES;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });
    });

    describe('General Application step URL condition', () => {
      test('Not visible in AwaitingGeneralConsideration state', () => {
        mockReq.url = CHECK_YOUR_ANSWERS_GOV_RECORDS;
        mockReq.session.userCase.state = State.AwaitingGeneralConsideration;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('Not visible in GeneralApplicationReceived state', () => {
        mockReq.url = CHECK_YOUR_ANSWERS_GOV_RECORDS;
        mockReq.session.userCase.state = State.GeneralApplicationReceived;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('Not visible in AwaitingDocuments state', () => {
        mockReq.url = CHECK_YOUR_ANSWERS_GOV_RECORDS;
        mockReq.session.userCase.state = State.AwaitingDocuments;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('Not visible in AwaitingGeneralApplicationPayment state', () => {
        mockReq.url = CHECK_YOUR_ANSWERS_GOV_RECORDS;
        mockReq.session.userCase.state = State.AwaitingGeneralApplicationPayment;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('Visible in AosOverdue state', () => {
        mockReq.url = CHECK_YOUR_ANSWERS_GOV_RECORDS;
        mockReq.session.userCase.state = State.AosOverdue;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });

      test('Visible in AosDrafted state', () => {
        mockReq.url = CHECK_YOUR_ANSWERS_GOV_RECORDS;
        mockReq.session.userCase.state = State.AosDrafted;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });
    });

    describe('HAVE_THEY_RECEIVED URL condition', () => {
      test('applicant2AddressPrivate is Yes', () => {
        mockReq.url = HAVE_THEY_RECEIVED;
        mockReq.session.userCase.applicant2AddressPrivate = YesOrNo.YES;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('state is AwaitingServicePayment', () => {
        mockReq.url = HAVE_THEY_RECEIVED;
        mockReq.session.userCase.state = State.AwaitingServicePayment;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('state is AwaitingServiceConsideration', () => {
        mockReq.url = HAVE_THEY_RECEIVED;
        mockReq.session.userCase.state = State.AwaitingServiceConsideration;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('state is AwaitingDocuments', () => {
        mockReq.url = HAVE_THEY_RECEIVED;
        mockReq.session.userCase.state = State.AwaitingDocuments;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('state is AwaitingService', () => {
        mockReq.url = HAVE_THEY_RECEIVED;
        mockReq.session.userCase.state = State.AwaitingService;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('state is AwaitingAos', () => {
        mockReq.url = HAVE_THEY_RECEIVED;
        mockReq.session.userCase.state = State.AwaitingAos;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });
    });

    describe('Applicant Gen App MAKE_AN_APPLICATION url condition', () => {
      test('State is General Application received', () => {
        mockReq.url = MAKE_AN_APPLICATION;
        mockReq.session.userCase.state = State.GeneralApplicationReceived;
        mockReq.session.isApplicant2 = false;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('State is Submitted', () => {
        mockReq.url = MAKE_AN_APPLICATION;
        mockReq.session.userCase.state = State.Submitted;
        mockReq.session.isApplicant2 = false;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });
    });

    describe('Applicant2 Gen App MAKE_AN_APPLICATION url condition', () => {
      test('State is Service Admin Refusal', () => {
        mockReq.url = APPLICANT_2 + MAKE_AN_APPLICATION;
        mockReq.session.userCase.state = State.ServiceAdminRefusal;
        mockReq.session.userCase.applicationType = ApplicationType.JOINT_APPLICATION;
        mockReq.session.isApplicant2 = true;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('State is Submitted', () => {
        mockReq.url = APPLICANT_2 + MAKE_AN_APPLICATION;
        mockReq.session.userCase.state = State.Submitted;
        mockReq.session.userCase.applicationType = ApplicationType.JOINT_APPLICATION;
        mockReq.session.isApplicant2 = true;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });
    });

    describe('Respondent Gen App MAKE_AN_APPLICATION url condition', () => {
      test('State is Service Adminn refusal', () => {
        mockReq.url = RESPONDENT + MAKE_AN_APPLICATION;
        mockReq.session.userCase.state = State.ServiceAdminRefusal;
        mockReq.session.userCase.applicationType = ApplicationType.SOLE_APPLICATION;
        mockReq.session.isApplicant2 = true;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeTruthy();
      });

      test('State is Holding', () => {
        mockReq.url = RESPONDENT + MAKE_AN_APPLICATION;
        mockReq.session.userCase.state = State.Holding;
        mockReq.session.userCase.applicationType = ApplicationType.SOLE_APPLICATION;
        mockReq.session.userCase.dateAosSubmitted = '2021-05-10';
        mockReq.session.isApplicant2 = true;
        const result = shouldHideRouteFromUser(mockReq);
        expect(result).toBeFalsy();
      });
    });
  });
});
