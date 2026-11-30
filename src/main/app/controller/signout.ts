import { Response } from 'express';

import { SIGNOUT_PAGE_URLS } from '../../steps/url-utils';
import { PageLink, SAVE_AND_SIGN_OUT } from '../../steps/urls';
import { getEndIdamSessionUrl } from '../auth/user/oidc';

import { AppRequest } from './AppRequest';
import { getServiceUrl } from './url';

export const SIGN_OUT_REDIRECT_TARGET_COOKIE = 'nfdiv-signout-target';
export const SIGN_OUT_REDIRECT_LANG_COOKIE = 'nfdiv-signout-lang';
export const SIGN_OUT_REDIRECT_COOKIE_MAX_AGE_MS = 5 * 60 * 1000;

const getLanguageQueryParam = (path: string, language?: string): string | undefined => {
  if (!language) {
    return undefined;
  }

  const separator = path.includes('?') ? '&' : '?';
  return `${separator}lng=${encodeURIComponent(language)}`;
};

export const destroySessionAndRedirectToSignOutPage = async (
  req: AppRequest,
  res: Response,
  redirectPath: PageLink = SAVE_AND_SIGN_OUT
): Promise<void> => {
  const lang = getLanguageQueryParam(redirectPath, req.session.lang);
  let setCookie = redirectPath !== SAVE_AND_SIGN_OUT && SIGNOUT_PAGE_URLS.has(redirectPath);

  if (lang && !setCookie) {
    redirectPath = SAVE_AND_SIGN_OUT;
    setCookie = true;
  }

  if (setCookie) {
    const cookieParams = {
      httpOnly: true,
      maxAge: SIGN_OUT_REDIRECT_COOKIE_MAX_AGE_MS,
      sameSite: 'lax' as const,
      secure: !req.app.locals.developmentMode,
    };

    res.cookie(SIGN_OUT_REDIRECT_TARGET_COOKIE, redirectPath, cookieParams);

    if (lang) {
      res.cookie(SIGN_OUT_REDIRECT_LANG_COOKIE, lang, cookieParams);
    }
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
  const lang = (req.cookies[SIGN_OUT_REDIRECT_LANG_COOKIE] as string | undefined) ?? '';
  res.clearCookie(SIGN_OUT_REDIRECT_TARGET_COOKIE);
  res.clearCookie(SIGN_OUT_REDIRECT_LANG_COOKIE);

  if (redirectPath && SIGNOUT_PAGE_URLS.has(redirectPath)) {
    return (redirectPath + lang) as PageLink;
  }

  return undefined;
};
