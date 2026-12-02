import { AxiosResponse } from 'axios';
import { jwtDecode } from 'jwt-decode';
import { capitalize } from 'lodash';

import { OidcResponse, getIdamToken } from '../../../main/app/auth/user/oidc';
import { Gender } from '../../../main/app/case/definition';
import { UserDetails } from '../../../main/app/controller/AppRequest';
import {
  APPLICANT_2,
  ENTER_YOUR_ACCESS_CODE,
  HAS_RELATIONSHIP_BROKEN_URL,
  HOME_URL,
  PageLink,
  RESPONDENT,
  SIGN_OUT_URL,
  YOUR_DETAILS_URL,
} from '../../../main/steps/urls';
import { config as testConfig } from '../../config';

import {
  iClickSubmitAndExpectElement,
  iClickSubmitAndExpectUrl,
  iEnterValueIntoInput,
  iRejectCookies,
  iSelectRadioValue,
  iWaitForElement,
} from './element-interaction';
import { TestUserAndPassword, TestUserKey } from './idam-user-manager';
import { logAndThrow } from './logger';
import { iAmOnIdam, iAmOnNfd, iAmOnPage, iClickToNavigate, iGrabCurrentUrl, iWaitInUrl } from './navigation';

const LOGIN_TIMEOUT = 60;

export const APPLICANT_1_FIRST_NAME = 'Sarah';
export const APPLICANT_2_FIRST_NAME = 'John';
export const APPLICANTS_LAST_NAME = 'Smith';

export const iLoginAsUser = async (
  user: TestUserKey,
  expectedUrl?: string,
  expectedElementSelector?: string
): Promise<void> => {
  await login(user);
  if (expectedUrl && expectedUrl.trim().length > 0) {
    iWaitInUrl(expectedUrl);
  }
  if (expectedElementSelector && expectedElementSelector.trim().length > 0) {
    iWaitForElement(expectedElementSelector);
  }
};

export const iClickSignOut = async (): Promise<void> => {
  await iClickToNavigate(
    `#navigation > li > a[href="${SIGN_OUT_URL}"]`,
    LOGIN_TIMEOUT,
    new RegExp(`^${testConfig.IDAM_WEB_BASE_URL.replace(/\/+$/, '')}(?:/|$)`),
    'domcontentloaded'
  );
  testConfig.getIdamUserManager().clearCurrentUser();
};

export const iSignOut = (): void => {
  iAmOnPage(SIGN_OUT_URL);
  testConfig.getIdamUserManager().clearCurrentUser();
};

const iClickSignIn = async (): Promise<void> => {
  await iClickToNavigate(
    'a.govuk-button[href="/enter-email"]',
    LOGIN_TIMEOUT,
    `${testConfig.IDAM_WEB_BASE_URL}/enter-email`,
    'domcontentloaded'
  );
};

const iEnterEmail = async (email: string): Promise<void> => {
  iEnterValueIntoInput(email, '#email', LOGIN_TIMEOUT);
  await iClickSubmitAndExpectUrl(`${testConfig.IDAM_WEB_BASE_URL}/enter-password`, LOGIN_TIMEOUT, 'domcontentloaded');
};

const iEnterPassword = async (password: string): Promise<void> => {
  iEnterValueIntoInput(password, '#password', LOGIN_TIMEOUT);
  await iClickSubmitAndExpectElement('#nfdServiceNavigation', LOGIN_TIMEOUT);
};

const iRejectIdamCookies = async (): Promise<void> => iRejectCookies(true);
const iRejectServiceCookies = async (): Promise<void> => iRejectCookies(false);

const doIdamLogin = async (
  username: string,
  password: string,
  rejectCookies: boolean = true,
  homeUrl: PageLink = HOME_URL
): Promise<void> => {
  const currentUrl = await iGrabCurrentUrl();
  if (!(await iAmOnIdam(currentUrl)) && !(await iAmOnNfd(currentUrl))) {
    iAmOnPage(homeUrl);
  }
  if (await iAmOnNfd()) {
    await iClickSignOut();
  }
  if (await iAmOnIdam()) {
    if (rejectCookies) {
      await iRejectIdamCookies();
    }

    await iClickSignIn();
    await iEnterEmail(username);
    await iEnterPassword(password);
  }
  if (rejectCookies) {
    await iRejectServiceCookies();
  }
};

export const autoLogin = {
  login: async (createCase = true, rejectCookies: boolean = true): Promise<void> => {
    if (createCase) {
      await testConfig.getIdamUserManager().deleteUser(TestUserKey.APPLICANT_1);
    }
    const user = await testConfig.getIdamUserManager().getApplicant1();
    await doIdamLogin(user.username, user.password, rejectCookies);
    testConfig.getIdamUserManager().setCurrentUser(TestUserKey.APPLICANT_1);

    if (createCase) {
      iAmOnPage(YOUR_DETAILS_URL);
      iSelectRadioValue(Gender.MALE);
      await iClickSubmitAndExpectUrl(HAS_RELATIONSHIP_BROKEN_URL, LOGIN_TIMEOUT);
      iAmOnPage(YOUR_DETAILS_URL);
    }
  },
  check: async (): Promise<void> => {
    iAmOnPage(YOUR_DETAILS_URL);
  },
};

export const autoLoginForApplicant2 = {
  login: async (rejectCookies: boolean = true): Promise<void> => {
    const user = await testConfig.getIdamUserManager().getApplicant2();
    await doIdamLogin(user.username, user.password, rejectCookies, APPLICANT_2);
    testConfig.getIdamUserManager().setCurrentUser(TestUserKey.APPLICANT_2);
  },
  check: async (): Promise<void> => {
    iAmOnPage(APPLICANT_2 + ENTER_YOUR_ACCESS_CODE);
  },
};

export const autoLoginForRespondent = {
  login: async (rejectCookies: boolean = true): Promise<void> => {
    const user = await testConfig.getIdamUserManager().getRespondent();
    await doIdamLogin(user.username, user.password, rejectCookies, RESPONDENT);
    testConfig.getIdamUserManager().setCurrentUser(TestUserKey.RESPONDENT);
  },
  check: async (): Promise<void> => {
    iAmOnPage(APPLICANT_2 + ENTER_YOUR_ACCESS_CODE);
  },
};

export const login = async (
  userKey: TestUserKey,
  createCase: boolean = false,
  rejectCookies: boolean = true
): Promise<void> => {
  if (userKey === TestUserKey.APPLICANT_1) {
    await autoLogin.login(createCase, rejectCookies);
  } else if (userKey === TestUserKey.APPLICANT_2) {
    await autoLoginForApplicant2.login(rejectCookies);
  } else if (userKey === TestUserKey.RESPONDENT) {
    await autoLoginForRespondent.login(rejectCookies);
  }
};

export const createNewUserAndLogin = async (
  userKey: TestUserKey,
  createCase: boolean = false,
  rejectCookies: boolean = true
): Promise<void> => {
  if (userKey === TestUserKey.APPLICANT_1) {
    await login(userKey, createCase, rejectCookies);
    if (!createCase) {
      await autoLogin.check();
    }
  } else if (userKey === TestUserKey.APPLICANT_2) {
    await login(userKey, rejectCookies);
    await autoLoginForApplicant2.check();
  } else if (userKey === TestUserKey.RESPONDENT) {
    await login(userKey, rejectCookies);
    await autoLoginForRespondent.check();
  }
};

export const getCurrentUser = (): TestUserAndPassword => {
  const idamUserManager = testConfig.getIdamUserManager();
  return idamUserManager.getCurrentUser();
};

export const getCurrentUserKey = (): TestUserKey => {
  const idamUserManager = testConfig.getIdamUserManager();
  return idamUserManager.getCurrentUserKey();
};

export const getUser = async (userKey: TestUserKey): Promise<TestUserAndPassword> => {
  const idamUserManager = testConfig.getIdamUserManager();
  return idamUserManager.getUser(userKey);
};

export const getUserKeyByIndex = (index: number): TestUserKey => {
  const idamUserManager = testConfig.getIdamUserManager();
  if (index === 1) {
    return TestUserKey.APPLICANT_1;
  } else if (index === 2) {
    return idamUserManager.hasUser(TestUserKey.APPLICANT_2) ? TestUserKey.APPLICANT_2 : TestUserKey.RESPONDENT;
  }
  return logAndThrow(`Invalid applicant user index: ${index}`);
};

export const getUserEmail = async (index: number): Promise<string> => {
  const idamUserManager = testConfig.getIdamUserManager();
  const userKey = getUserKeyByIndex(index);
  const user = await idamUserManager.getUser(userKey);
  return user.username;
};

export const clearNewUsers = async (): Promise<void> => {
  const idamUserManager = testConfig.getIdamUserManager();
  await idamUserManager.clearAndKeepOnlyOriginalUser();
};

export const iGetTheTestUser = async (
  user: { username: string; password: string } = getCurrentUser()
): Promise<UserDetails> => {
  const params = { username: user.username, password: user.password };
  const response: AxiosResponse<OidcResponse> = await getIdamToken(params, params.username);

  const jwt = jwtDecode(response.data.id_token) as {
    uid: string;
    sub: string;
    given_name: string;
    family_name: string;
    roles: string[];
  };

  return {
    accessToken: response.data.access_token,
    id: jwt.uid,
    idToken: response.data.id_token,
    email: jwt.sub,
    givenName: jwt.given_name,
    familyName: jwt.family_name,
    roles: jwt.roles,
  };
};

export const switchApplicant1AndApplicant2 = (): void => {
  const idamUserManager = testConfig.getIdamUserManager();
  idamUserManager.switchApplicant1AndApplicant2();
};

export const isApplicant2 = (): boolean => {
  const idamUserManager = testConfig.getIdamUserManager();
  return idamUserManager.isApplicant2();
};

export const isRespondent = (): boolean => {
  const idamUserManager = testConfig.getIdamUserManager();
  return idamUserManager.isRespondent();
};

export const getApplicantNumber = (): number => {
  return isApplicant2() || isRespondent() ? 2 : 1;
};

export const getOtherApplicantNumber = (): number => {
  return isApplicant2() || isRespondent() ? 1 : 2;
};

export const getApplicantString = (): string => {
  return `applicant${getApplicantNumber()}`;
};
export const getCapitalisedApplicantString = (): string => {
  return capitalize(getApplicantString());
};

export const getOtherApplicantString = (): string => {
  return `applicant${getOtherApplicantNumber()}`;
};
export const getCapitalisedOtherApplicantString = (): string => {
  return capitalize(getOtherApplicantString());
};

const getFirstName = (otherParty: boolean = false): string => {
  if (otherParty) {
    return isApplicant2() || isRespondent() ? APPLICANT_1_FIRST_NAME : APPLICANT_2_FIRST_NAME;
  }
  return isApplicant2() || isRespondent() ? APPLICANT_2_FIRST_NAME : APPLICANT_1_FIRST_NAME;
};

export const getMyName = (): { firstName: string; lastName: string } => {
  return { firstName: getFirstName(), lastName: APPLICANTS_LAST_NAME };
};

export const getTheirName = (): { firstName: string; lastName: string } => {
  return { firstName: getFirstName(true), lastName: APPLICANTS_LAST_NAME };
};
