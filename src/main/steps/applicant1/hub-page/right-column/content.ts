import { State } from '../../../../app/case/definition';
import { TranslationFn } from '../../../../app/controller/GetController';
import { currentStateFn } from '../../../state-sequence';

const en = () => ({
  iWantTo: 'I want to...',
  gettingHelp: 'Getting help',
  moneyAndPropertyLinkText: 'Find out about dividing money and property',
  domesticAbuseHelp: 'Find out about domestic abuse: how to get help',
  legalAdviceAndInformation: 'Find legal advice and information',
  callCharges: 'Find out about call charges and phone numbers',
});

const cy: typeof en = () => ({
  iWantTo: 'Rwyf eisiau...',
  gettingHelp: 'Cael help',
  moneyAndPropertyLinkText: 'Rhagor o wybodaeth am rannu arian ac eiddo',
  domesticAbuseHelp: 'Gwybodaeth am gam-drin domestig: sut i gael cymorth',
  legalAdviceAndInformation: 'Dod o hyd i gyngor cyfreithiol a gwybodaeth gyfreithiol',
  callCharges: 'Gwybodaeth am gostau galwadau a rhifau ffôn',
});

const languages = {
  en,
  cy,
};

export const generateContent: TranslationFn = content => {
  const currentState = currentStateFn(content.userCase?.state);
  const showMoneyAndPropertySidebarLink =
    currentState.isAfter(State.AwaitingDocuments) || currentState.isAtOrAfter(State.AwaitingHWFDecision);
  return {
    ...languages[content.language](),
    showMoneyAndPropertySidebarLink,
  };
};
