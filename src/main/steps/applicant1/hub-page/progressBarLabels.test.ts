import { State } from '../../../app/case/definition';
import { currentStateFn } from '../../state-sequence';

import { getProgressBarContent } from './progressBarLabels';

describe('getProgressBarContent', () => {
  test('should return english divorce progress bar labels', () => {
    const displayState = currentStateFn(State.Submitted);
    const labels = getProgressBarContent(true, displayState, true);
    expect(labels).toEqual({
      submitted: 'Submitted',
      courtChecks: 'Court checks',
      response: 'Response',
      conditionalOrder: 'Conditional order',
      finalOrder: 'Final order (Divorced)',
      progressBarAriaLabel:
        'A progress bar. Completed step: submitted. Pending steps: court checks, response received, conditional order granted, final order granted.',
    });
  });

  test('should return english civil progress bar labels', () => {
    const displayState = currentStateFn(State.Submitted);
    const labels = getProgressBarContent(false, displayState, true);
    expect(labels).toEqual({
      submitted: 'Submitted',
      courtChecks: 'Court checks',
      response: 'Response',
      conditionalOrder: 'Conditional order',
      finalOrder: 'Final order (Civil partnership ended)',
      progressBarAriaLabel:
        'A progress bar. Completed step: submitted. Pending steps: court checks, response received, conditional order granted, final order granted.',
    });
  });

  test('should return welsh divorce progress bar labels', () => {
    const displayState = currentStateFn(State.Submitted);
    const labels = getProgressBarContent(true, displayState, false);
    expect(labels).toEqual({
      submitted: "Wedi'i gyflwyno",
      courtChecks: 'Gwiriadau llys',
      response: 'Ymateb',
      conditionalOrder: 'Gorchymyn amodol',
      finalOrder: 'Gorchymyn terfynol (Wedi ysgaru)',
      progressBarAriaLabel:
        'A progress bar. Completed step: submitted. Pending steps: court checks, response received, conditional order granted, final order granted.',
    });
  });

  test('should return welsh civil progress bar labels', () => {
    const displayState = currentStateFn(State.Submitted);
    const labels = getProgressBarContent(false, displayState, false);
    expect(labels).toEqual({
      submitted: "Wedi'i gyflwyno",
      courtChecks: 'Gwiriadau llys',
      response: 'Ymateb',
      conditionalOrder: 'Gorchymyn amodol',
      finalOrder: 'Gorchymyn terfynol (Partneriaeth sifil wedi dod i ben)',
      progressBarAriaLabel:
        'A progress bar. Completed step: submitted. Pending steps: court checks, response received, conditional order granted, final order granted.',
    });
  });

  test('should return submitted arial label', () => {
    const displayState = currentStateFn(State.Submitted);
    const labels = getProgressBarContent(true, displayState, true);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed step: submitted. Pending steps: court checks, response received, conditional order granted, final order granted.',
    });
  });

  test('should return response arial label', () => {
    const displayState = currentStateFn(State.Holding);
    const labels = getProgressBarContent(true, displayState, true);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed steps: submitted, court checks, response received. Pending steps: conditional order granted, final order granted.',
    });
  });

  test('should return response arial label when state is at  or after awaiting aos', () => {
    const displayState = currentStateFn(State.AwaitingAos);
    const labels = getProgressBarContent(true, displayState, true);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed steps: submitted, court checks. Pending steps: response received, conditional order granted, final order granted.',
    });
  });

  test('should return conditional order arial label', () => {
    const displayState = currentStateFn(State.AwaitingFinalOrder);
    const labels = getProgressBarContent(true, displayState, true);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed steps: submitted, court checks, response received, conditional order granted. Pending steps: final order granted.',
    });
  });

  test('should return final order arial label', () => {
    const displayState = currentStateFn(State.FinalOrderComplete);
    const labels = getProgressBarContent(true, displayState, true);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed steps: submitted, court checks, response received, conditional order granted, final order granted. Pending steps: None',
    });
  });

  test('should return submitted arial label in welsh', () => {
    const displayState = currentStateFn(State.Submitted);
    const labels = getProgressBarContent(true, displayState, false);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed step: submitted. Pending steps: court checks, response received, conditional order granted, final order granted.',
    });
  });

  test('should return response arial label in welsh', () => {
    const displayState = currentStateFn(State.Holding);
    const labels = getProgressBarContent(true, displayState, false);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed steps: submitted, court checks, response received. Pending steps: conditional order granted, final order granted.',
    });
  });

  test('should return conditional order arial label in welsh', () => {
    const displayState = currentStateFn(State.AwaitingFinalOrder);
    const labels = getProgressBarContent(true, displayState, false);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed steps: submitted, court checks, response received, conditional order granted. Pending steps: final order granted.',
    });
  });

  test('should return final order arial label in welsh', () => {
    const displayState = currentStateFn(State.FinalOrderComplete);
    const labels = getProgressBarContent(true, displayState, false);
    expect(labels).toMatchObject({
      progressBarAriaLabel:
        'A progress bar. Completed steps: submitted, court checks, response received, conditional order granted, final order granted. Pending steps: None',
    });
  });
});
