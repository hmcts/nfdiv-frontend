import { mockRequest } from '../../../../../test/unit/utils/mockRequest';
import { mockResponse } from '../../../../../test/unit/utils/mockResponse';
import { getEndIdamSessionUrl } from '../../../../app/auth/user/oidc';
import { SIGN_OUT_REDIRECT_TARGET_COOKIE } from '../../../../app/controller/signout';
import { SAVE_AND_SIGN_OUT, WITHDRAW_CONFIRMATION } from '../../../urls';

import { ApplicationWithdrawnPreIssueGetController } from './get';

describe('ApplicationWithdrawnPreIssueGetController', () => {
  const controller = new ApplicationWithdrawnPreIssueGetController();

  test('Should destroy session and redirect to IDAM logout', async () => {
    const req = mockRequest();
    const res = mockResponse();
    (res.locals as Record<string, string>).host = 'localhost';
    req.url = WITHDRAW_CONFIRMATION;

    await controller.get(req, res);

    expect(req.session.destroy).toHaveBeenCalled();
    expect(res.cookie).toHaveBeenCalledWith(
      SIGN_OUT_REDIRECT_TARGET_COOKIE,
      WITHDRAW_CONFIRMATION,
      expect.objectContaining({ httpOnly: true, sameSite: 'lax' })
    );
    expect(res.redirect).toHaveBeenCalledWith(
      303,
      getEndIdamSessionUrl(`https://localhost${SAVE_AND_SIGN_OUT}`, 'test-id-token')
    );
  });
});
