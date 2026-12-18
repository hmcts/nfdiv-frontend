import { StateSequence } from '../../state-sequence';

const en = (isDivorce: boolean) => ({
  submitted: 'Submitted',
  courtChecks: 'Court checks',
  response: 'Response',
  conditionalOrder: 'Conditional order',
  finalOrder: `Final order (${isDivorce ? 'Divorced' : 'Civil partnership ended'})`,
});

const enArialLabels = {
  submitted:
    'A progress bar. Completed step: submitted. Pending steps: court checks, response received, conditional order granted, final order granted.',
  courtChecks:
    'A progress bar. Completed steps: submitted, court checks. Pending steps: response received, conditional order granted, final order granted.',
  response:
    'A progress bar. Completed steps: submitted, court checks, response received. Pending steps: conditional order granted, final order granted.',
  conditionalOrder:
    'A progress bar. Completed steps: submitted, court checks, response received, conditional order granted. Pending steps: final order granted.',
  finalOrder:
    'A progress bar. Completed steps: submitted, court checks, response received, conditional order granted, final order granted. Pending steps: None',
};

const cy: typeof en = (isDivorce: boolean) => ({
  submitted: "Wedi'i gyflwyno",
  courtChecks: 'Gwiriadau llys',
  response: 'Ymateb',
  conditionalOrder: 'Gorchymyn amodol',
  finalOrder: `Gorchymyn terfynol (${isDivorce ? 'Wedi ysgaru' : 'Partneriaeth sifil wedi dod i ben'})`,
});

const cyArialLabels: typeof enArialLabels = {
  submitted:
    'A progress bar. Completed step: submitted. Pending steps: court checks, response received, conditional order granted, final order granted.',
  courtChecks:
    'A progress bar. Completed steps: submitted, court checks. Pending steps: response received, conditional order granted, final order granted.',
  response:
    'A progress bar. Completed steps: submitted, court checks, response received. Pending steps: conditional order granted, final order granted.',
  conditionalOrder:
    'A progress bar. Completed steps: submitted, court checks, response received, conditional order granted. Pending steps: final order granted.',
  finalOrder:
    'A progress bar. Completed steps: submitted, court checks, response received, conditional order granted, final order granted. Pending steps: None',
};

export const getProgressBarContent = (
  isDivorce: boolean,
  displayState: StateSequence,
  isEnglish: boolean
): ProgressBar => {
  return {
    ...(isEnglish ? en(isDivorce) : cy(isDivorce)),
    progressBarAriaLabel: getAriaLabel(displayState, isEnglish),
  };
};

const getAriaLabel = (displayState: StateSequence, isEnglish: boolean): string => {
  const ariaLabels = isEnglish ? enArialLabels : cyArialLabels;
  if (displayState.state() === 'FinalOrderComplete') {
    return ariaLabels.finalOrder;
  } else if (displayState.isAfter('ConditionalOrderPronounced')) {
    return ariaLabels.conditionalOrder;
  } else if (displayState.isAfter('IssuedToBailiff')) {
    return ariaLabels.response;
  } else if (displayState.isAtOrAfter('AwaitingAos')) {
    return ariaLabels.courtChecks;
  }
  return ariaLabels.submitted;
};

interface ProgressBar {
  courtChecks;
  submitted: string;
  response: string;
  conditionalOrder: string;
  finalOrder: string;
  progressBarAriaLabel: string;
}
