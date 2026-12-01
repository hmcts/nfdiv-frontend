import { Response } from 'express';

import { SIGNOUT_PAGE_URLS } from '../../steps/url-utils';
import { PageLink, SAVE_AND_SIGN_OUT } from '../../steps/urls';
import { getEndIdamSessionUrl } from '../auth/user/oidc';

import { AppRequest } from './AppRequest';
import { getServiceUrl } from './url';

export const SIGN_OUT_REDIRECT_TARGET_COOKIE = 'nfdiv-signout-target';
export const SIGN_OUT_REDIRECT_LANG_COOKIE = 'nfdiv-signout-lang';
export const SIGN_OUT_REDIRECT_COOKIE_MAX_AGE_MS = 5 * 60 * 1000;

export const destroySessionAndRedirectToSignOutPage = async (
  req: AppRequest,
  res: Response,
  target?: PageLink
): Promise<void> => {
  const lang = req.session.lang;
  const validTarget = !!target && target !== SAVE_AND_SIGN_OUT && SIGNOUT_PAGE_URLS.has(target);

  if (lang || validTarget) {
    const cookieParams = {
      httpOnly: true,
      maxAge: SIGN_OUT_REDIRECT_COOKIE_MAX_AGE_MS,
      sameSite: 'lax' as const,
      secure: !req.app.locals.developmentMode,
    };

    res.cookie(SIGN_OUT_REDIRECT_LANG_COOKIE, lang, cookieParams);

    res.cookie(SIGN_OUT_REDIRECT_TARGET_COOKIE, validTarget ? target : SAVE_AND_SIGN_OUT, cookieParams);
  }

  const postLogoutRedirectUri = getServiceUrl(req, res, SAVE_AND_SIGN_OUT);
  const idToken = req.session.user?.idToken;

  return new Promise((resolve, reject) => {
    req.session.destroy(err => {
      if (err) {
        reject(err);
        return;
      }

      if (!idToken) {
        res.redirect(303, postLogoutRedirectUri);
        resolve();
        return;
      }

      res.redirect(303, getEndIdamSessionUrl(postLogoutRedirectUri, idToken));
      resolve();
    });
  });
};

export const getPostLogoutRedirectPath = (req: AppRequest, res: Response): PageLink | undefined => {
  const redirectPath = req.cookies[SIGN_OUT_REDIRECT_TARGET_COOKIE] as PageLink | undefined;
  res.clearCookie(SIGN_OUT_REDIRECT_TARGET_COOKIE);

  if (redirectPath && SIGNOUT_PAGE_URLS.has(redirectPath)) {
    return redirectPath;
  }

  return undefined;
};
