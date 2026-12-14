import { mockRequest } from '../../../../test/unit/utils/mockRequest';
import { mockResponse } from '../../../../test/unit/utils/mockResponse';
import { CITIZEN_UPDATE, YesOrNo } from '../../../app/case/definition';

import EnterSolicitorDetailsPostController from './post';

describe('EnterSolicitorDetailsPostController', () => {
  const userCase = {
    id: '1234',
    applicant2SolicitorEmail: {},
    applicant2SolicitorAddressPostcode: {},
    applicant2SolicitorFirmName: {},
    applicant2SolicitorAddress1: {},
    applicant2SolicitorAddress2: {},
    applicant2SolicitorAddressCounty: {},
    applicant2SolicitorAddressOverseas: {},
  };

  it('Set undefined isOverseas fields to No for applicant 2 solicitor only', async () => {
    const body = {};

    const expectedBody = {
      applicant2SolicitorAddressOverseas: YesOrNo.NO,
    };

    const enterSolicitorDetailsPostController = new EnterSolicitorDetailsPostController({});

    const req = mockRequest({ body, session: { userCase } });
    const res = mockResponse();
    await enterSolicitorDetailsPostController.post(req, res);

    expect(req.locals.api.triggerEvent).toHaveBeenCalledWith('1234', expectedBody, CITIZEN_UPDATE);
  });
});
