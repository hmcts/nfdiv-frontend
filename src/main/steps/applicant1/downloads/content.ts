import { AlternativeServiceType, DocumentType, State, YesOrNo } from '../../../app/case/definition';
import { TranslationFn } from '../../../app/controller/GetController';
import { findDocument } from '../../../modules/document-download/proxy-list';
import type { CommonContent } from '../../common/common.content';

const en = ({ isDivorce, userCase, serviceApplicationType, generalApplicationType }: CommonContent) => ({
  applicationDownload: {
    reference: 'Divorce-Application',
    link: `/downloads/${isDivorce ? 'divorce-application' : 'application-to-end-civil-partnership'}`,
    text: `View the ${isDivorce ? 'divorce application' : 'application to end your civil partnership'} (PDF)`,
  },
  hmctsCoversheetDownload: {
    reference: 'HMCTS-coversheet',
    link: '/downloads/hmcts-coversheet',
    text: 'Download the HMCTS coversheet (PDF)',
  },
  serviceApplicationDownload: {
    reference: 'Service-application',
    link: '/downloads/service-application',
    text: `View your ${serviceApplicationType} application (PDF)`,
  },
  generalApplicationDownload: {
    reference: 'General-application',
    link: '/downloads/general-application',
    text: `View your ${generalApplicationType} application (PDF)`,
  },
  certificateOfServiceDownload: {
    reference: 'Certificate-of-Service',
    link: '/downloads/certificate-of-service',
    text: "View your 'certificate of service' (PDF)",
  },
  bailiffServiceCertificateDownload: {
    downloadReference: 'Bailiff-certificate',
    link: '/downloads/bailiff-unsuccessful-certificate-of-service',
    text: "View the 'bailiff service certificate' (PDF)",
  },
  respondentAnswersDownload: {
    reference: 'Respondent-Answers',
    link: '/downloads/respondent-answers',
    text: `View the response to the ${
      isDivorce ? 'divorce application' : 'application to end your civil partnership'
    } (PDF)`,
  },
  bailiffServiceRefusedDownload: {
    downloadReference: 'bailiff-service-refused',
    link: '/downloads/bailiff-service-refused',
    text: 'View the court order refusing your application for bailiff service (PDF)',
  },
  deemedOrDispensedRefusedDownload: {
    reference:
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'dispense-with-service-refused'
        : userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DEEMED
          ? 'deemed-service-refused'
          : 'alternative-service-refused',
    link: `/downloads/${
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'dispense-with-service-refused'
        : userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DEEMED
          ? 'deemed-service-refused'
          : 'alternative-service-refused'
    }`,
    text: `View the court order refusing your application for
    ${
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'dispensed'
        : userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DEEMED
          ? 'deemed'
          : 'alternative'
    } service (PDF)`,
  },

  deemedOrDispensedDownload: {
    reference:
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'certificate-of-dispense-with-service'
        : 'certificate-of-deemed-as-service',

    link: `/downloads/${
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'certificate-of-dispense-with-service'
        : 'certificate-of-deemed-as-service'
    }`,
    text: `View the court order granting your application for
    ${
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'dispensed'
        : 'deemed'
    } service (PDF)`,
  },
  certificateOfEntitlementDownload: {
    reference: 'Certificate-of-Entitlement',
    link: '/downloads/certificate-of-entitlement',
    text: 'View the certificate of entitlement (PDF)',
  },
  conditionalOrderGrantedDocumentDownload: {
    reference: 'Conditional-Order-Granted',
    link: '/downloads/conditional-order-granted',
    text: 'View the conditional order (PDF)',
  },
  conditionalOrderAnswersPdf: {
    reference: 'Conditional-Order-Answers',
    link: '/downloads/conditional-order-answers',
    text: 'View the conditional order application (PDF)',
  },
  conditionalOrderApplicationDownload: {
    reference: 'Conditional-Order-Application',
    link: '/downloads/conditional-order-application',
    text: 'View the conditional order application (PDF)',
  },
  conditionalOrderRefusalPdf: {
    reference: 'Refusal-Order',
    link: '/downloads/conditional-order-refusal',
    text: 'View the conditional order refusal (PDF)',
  },
  finalOrderApplicationDownload: {
    reference: 'Final-Order-Application',
    link: '/downloads/final-order-application',
    text: 'View the final order application (PDF)',
  },
  finalOrderGrantedDocumentDownload: {
    reference: 'Final-Order-Granted',
    link: '/downloads/final-order-granted',
    text: 'Download a copy of your final order (PDF)',
  },
});

// @TODO translations
const cy: typeof en = ({ isDivorce, userCase, serviceApplicationType, generalApplicationType }: CommonContent) => ({
  applicationDownload: {
    reference: 'Divorce-Application',
    link: `/downloads/${isDivorce ? 'divorce-application' : 'application-to-end-civil-partnership'}`,
    text: `Gweld y cais ${isDivorce ? 'am ysgariad' : 'i ddod â’ch partneriaeth sifil i ben'} (PDF)`,
  },
  hmctsCoversheetDownload: {
    reference: 'HMCTS-coversheet',
    link: '/downloads/hmcts-coversheet',
    text: 'Gweld y dalen flaen HMCTS (PDF)',
  },
  serviceApplicationDownload: {
    reference: 'Service-application',
    link: '/downloads/service-application',
    text: `Gweld y cais am ${serviceApplicationType} (PDF)`,
  },
  generalApplicationDownload: {
    reference: 'General-application',
    link: '/downloads/general-application',
    text: `View your ${generalApplicationType} application (PDF)`,
  },
  certificateOfServiceDownload: {
    reference: 'Certificate-of-Service',
    link: '/downloads/certificate-of-service',
    text: 'Gweld eich ‘tystysgrif cyflwyno’ (PDF)',
  },
  bailiffServiceCertificateDownload: {
    downloadReference: 'Bailiff-certificate',
    link: '/downloads/bailiff-unsuccessful-certificate-of-service',
    text: "Gweld y 'dystysgrif a gyflwynir gan feili' (PDF)",
  },
  respondentAnswersDownload: {
    reference: 'Respondent-Answers',
    link: '/downloads/respondent-answers',
    text: `Gweld yr ymateb i'r cais ${isDivorce ? 'am ysgariad' : 'i ddod â’ch partneriaeth sifil i ben'} (PDF)`,
  },
  bailiffServiceRefusedDownload: {
    downloadReference: 'bailiff-service-refused',
    link: '/downloads/bailiff-service-refused',
    text: 'Gweld y gorchymyn llys yn gwrthod eich cais am wasanaeth beili (PDF)',
  },
  deemedOrDispensedRefusedDownload: {
    reference:
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'dispense-with-service-refused'
        : userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DEEMED
          ? 'deemed-service-refused'
          : 'alternative-service-refused',
    link: `/downloads/${
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'dispense-with-service-refused'
        : userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DEEMED
          ? 'deemed-service-refused'
          : 'alternative-service-refused'
    }`,
    text: `Gweld y gorchymyn llys yn gwrthod eich cais am
    ${
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'hepgor cyflwyno'
        : userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DEEMED
          ? 'gyflwyno tybiedig'
          : 'gyflwyno amgen'
    } (PDF)`,
  },

  deemedOrDispensedDownload: {
    reference:
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'certificate-of-dispense-with-service'
        : 'certificate-of-deemed-as-service',

    link: `/downloads/${
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'certificate-of-dispense-with-service'
        : 'certificate-of-deemed-as-service'
    }`,
    text: `Gweld y gorchymyn llys sy’n caniatáu eich cais am
    ${
      userCase.alternativeServiceOutcomes?.[0].value.alternativeServiceType === AlternativeServiceType.DISPENSED
        ? 'hepgor cyflwyno'
        : 'gyflwyno tybiedig'
    } (PDF)`,
  },
  certificateOfEntitlementDownload: {
    reference: 'Certificate-of-Entitlement',
    link: '/downloads/certificate-of-entitlement',
    text: 'Gweld y dystysgrif hawl (PDF)',
  },
  conditionalOrderGrantedDocumentDownload: {
    reference: 'Conditional-Order-Granted',
    link: '/downloads/conditional-order-granted',
    text: 'Gweld y gorchymyn amodol (PDF)',
  },
  conditionalOrderAnswersPdf: {
    reference: 'Conditional-Order-Answers',
    link: '/downloads/conditional-order-answers',
    text: 'Gweld y cais am orchymyn amodol (PDF) ',
  },
  conditionalOrderApplicationDownload: {
    reference: 'Conditional-Order-Application',
    link: '/downloads/conditional-order-application',
    text: 'Gweld y cais am orchymyn amodol (PDF) ',
  },
  conditionalOrderRefusalPdf: {
    reference: 'Refusal-Order',
    link: '/downloads/conditional-order-refusal',
    text: 'Gweld y gwrthodiad am orchymyn amodol (PDF)',
  },
  finalOrderApplicationDownload: {
    reference: 'Final-Order-Application',
    link: '/downloads/final-order-application',
    text: 'Gweld y cais am orchymyn terfynol (PDF)',
  },
  finalOrderGrantedDocumentDownload: {
    reference: 'Final-Order-Granted',
    link: '/downloads/final-order-granted',
    text: "Lawrlwythwch gopi o'r 'gorchymyn terfynol' (PDF)",
  },
});

const languages = {
  en,
  cy,
};

const getDownloadLogic: TranslationFn = content => {
  const { userCase } = content;

  const bailiffService =
    userCase.alternativeServiceOutcomes?.[0]?.value?.alternativeServiceType &&
    [AlternativeServiceType.BAILIFF].includes(userCase.alternativeServiceOutcomes[0].value.alternativeServiceType)
      ? userCase.alternativeServiceOutcomes?.[0]
      : undefined;

  const deemedOrDispensedService =
    userCase.alternativeServiceOutcomes?.[0]?.value?.alternativeServiceType &&
    [AlternativeServiceType.DEEMED, AlternativeServiceType.DISPENSED].includes(
      userCase.alternativeServiceOutcomes[0].value.alternativeServiceType
    )
      ? userCase.alternativeServiceOutcomes?.[0]
      : undefined;

  const deemedOrDispensedOrAlternativeService =
    userCase.alternativeServiceOutcomes?.[0]?.value?.alternativeServiceType &&
    [
      AlternativeServiceType.DEEMED,
      AlternativeServiceType.DISPENSED,
      AlternativeServiceType.ALTERNATIVE_SERVICE,
    ].includes(userCase.alternativeServiceOutcomes[0].value.alternativeServiceType)
      ? userCase.alternativeServiceOutcomes?.[0]
      : undefined;

  const isAwaitingAmendedApplicationState = userCase.state === State.AwaitingAmendedApplication;

  const applicant1OrJointApplicant2 = {
    hasConditionalOrderAnswersAndAccess: content.userCase.documentsGenerated?.find(
      doc => doc.value.documentType === DocumentType.CONDITIONAL_ORDER_ANSWERS
    ),
    hasConditionalOrderApplicationAndAccess: content.userCase.documentsGenerated?.find(
      doc => doc.value.documentType === DocumentType.CONDITIONAL_ORDER_APPLICATION
    ),
    isAwaitingAmendedApplicationStateAndAccess: isAwaitingAmendedApplicationState,
  };

  const applicant1Only = {
    app1OnlineServiceAppInProgress:
      content.hasServiceApplicationInProgress && content.serviceApplicationSubmittedOnline,
    app1OnlineGeneralApp: content.generalApplicationDate && content.generalApplicationSubmittedOnline,
    hasCertificateOfBailiffServiceRefused:
      bailiffService &&
      bailiffService.value.serviceApplicationGranted === YesOrNo.NO &&
      !!findDocument(userCase, DocumentType.BAILIFF_SERVICE_REFUSED),
    hasCertificateOfDeemedOrDispensedServiceRefused:
      deemedOrDispensedOrAlternativeService &&
      deemedOrDispensedOrAlternativeService.value.serviceApplicationGranted === YesOrNo.NO &&
      deemedOrDispensedOrAlternativeService.value.refusalReason === 'refusalOrderToApplicant' &&
      !!findDocument(
        userCase,
        getRefusedDocumentType(deemedOrDispensedOrAlternativeService.value.alternativeServiceType)
      ),
    hasBailiffServiceCertificate:
      bailiffService &&
      bailiffService.value.successfulServedByBailiff === YesOrNo.NO &&
      bailiffService.value.certificateOfServiceDocument?.documentType === DocumentType.CERTIFICATE_OF_SERVICE,
    ...applicant1OrJointApplicant2,
  };

  const bothApplicants = {
    hasHmctsCoverSheet: !!findDocument(userCase, DocumentType.HMCTS_COVERSHEET),
    hasCertificateOfService:
      bailiffService &&
      bailiffService.value.successfulServedByBailiff === YesOrNo.YES &&
      bailiffService.value.certificateOfServiceDocument?.documentType === DocumentType.CERTIFICATE_OF_SERVICE,
    hasCertificateOfDeemedOrDispensedServiceGranted:
      deemedOrDispensedService && deemedOrDispensedService.value.serviceApplicationGranted === YesOrNo.YES,
    hasDivorceOrDissolutionApplication: !!findDocument(userCase, DocumentType.APPLICATION),
    isAosSubmitted:
      userCase.dateAosSubmitted &&
      (userCase.documentsUploaded?.find(doc => doc.value.documentType === DocumentType.RESPONDENT_ANSWERS) ||
        userCase.documentsGenerated?.find(doc => doc.value.documentType === DocumentType.RESPONDENT_ANSWERS)),
    hasCertificateOfEntitlement: content.userCase.coCertificateOfEntitlementDocument,
    hasConditionalOrderGranted: content.userCase.coConditionalOrderGrantedDocument,
    hasFinalOrderGranted: content.userCase.documentsGenerated?.find(
      doc => doc.value.documentType === DocumentType.FINAL_ORDER_GRANTED
    ),
    hasFinalOrderApplicationAndFinalOrderRequested: userCase.documentsGenerated?.find(
      doc => doc.value.documentType === DocumentType.FINAL_ORDER_APPLICATION
    ),
  };

  return {
    ...(!content.isApplicant2 && applicant1Only),
    ...(content.isJointApplication && content.isApplicant2 && applicant1OrJointApplicant2),
    ...bothApplicants,
  };
};

export const generateContent: TranslationFn = content => {
  return {
    ...getDownloadLogic(content),
    ...languages[content.language](content),
  };
};

export const areDownloadsAvailable = (content: CommonContent): boolean => {
  const downloadLogic = getDownloadLogic(content);
  return Object.values(downloadLogic).some(value => !!value);
};

const getRefusedDocumentType = (alternativeServiceType: AlternativeServiceType) => {
  switch (alternativeServiceType) {
    case AlternativeServiceType.DEEMED:
      return DocumentType.DEEMED_SERVICE_REFUSED;
    case AlternativeServiceType.DISPENSED:
      return DocumentType.DISPENSE_WITH_SERVICE_REFUSED;
    case AlternativeServiceType.ALTERNATIVE_SERVICE:
      return DocumentType.ALTERNATIVE_SERVICE_REFUSED;
    case AlternativeServiceType.BAILIFF:
      return DocumentType.BAILIFF_SERVICE_REFUSED;
  }
};
