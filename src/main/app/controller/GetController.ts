import autobind from 'autobind-decorator';
import { Response } from 'express';

import { SupportedLanguages } from '../../modules/i18n';
import { getNextIncompleteStepUrl } from '../../steps';
import { CommonContent, generateCommonContent } from '../../steps/common/common.content';
import { getPageTitleIdFromUrl } from '../../steps/url-utils';
import { PageLink } from '../../steps/urls';
import { DivorceOrDissolution } from '../case/definition';

import { AppRequest } from './AppRequest';
import { SIGN_OUT_REDIRECT_LANG_COOKIE } from './signout';

export type PageContent = Record<string, unknown>;
export type TranslationFn = (content: CommonContent) => PageContent;

@autobind
export class GetController {
  constructor(
    protected readonly view: string,
    protected readonly pageContent: TranslationFn,
    protected readonly url: PageLink
  ) {}

  public async get(req: AppRequest, res: Response): Promise<void> {
    if (res.locals.isError || res.headersSent) {
      // If there's an async error, it wil have already rendered an error page upstream,
      // so we don't want to call render again
      return;
    }

    const language =
      (req.cookies?.[SIGN_OUT_REDIRECT_LANG_COOKIE] as SupportedLanguages) ||
      (req.session?.lang as SupportedLanguages) ||
      res.locals['lang'];
    if (req.cookies[SIGN_OUT_REDIRECT_LANG_COOKIE]) {
      res.clearCookie(SIGN_OUT_REDIRECT_LANG_COOKIE);
    }

    const sessionErrors = req.session?.errors || [];

    if (req.session?.errors) {
      req.session.errors = undefined;
    }

    if (req.session) {
      this.setSessionDefaults(req);
      this.setSessionOverrides(req);
    }

    res.render(this.view, {
      ...this.getPageContent(req, res, language),
      titleId: getPageTitleIdFromUrl(this.url),
      sessionErrors,
      htmlLang: language,
      pageUrl: req.url,
      getNextIncompleteStepUrl: () => getNextIncompleteStepUrl(req),
    });
  }

  public getPageContent(req: AppRequest, res: Response, language: SupportedLanguages): PageContent {
    const content = {
      ...this.getCommonContent(req, res, language),
    };

    if (this.pageContent) {
      Object.assign(content, this.pageContent(content));
    }
    return content;
  }

  public getCommonContent(req: AppRequest, res: Response, language: SupportedLanguages): CommonContent {
    const isDivorce = res.locals.serviceType === DivorceOrDissolution.DIVORCE;
    const isApplicant2 = req.session?.isApplicant2;
    const userCase = req.session?.userCase;
    return generateCommonContent({
      language,
      isDivorce,
      isApplicant2,
      userCase,
      userEmail: req.session?.user?.email,
    });
  }

  private setSessionDefaults(req: AppRequest) {
    req.session.fileUploadJourney = undefined;
  }

  protected setSessionOverrides(_req: AppRequest): void {}
}
