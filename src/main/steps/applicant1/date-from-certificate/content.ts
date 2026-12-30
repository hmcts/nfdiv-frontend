import { CaseDate } from '../../../app/case/case';
import { TranslationFn } from '../../../app/controller/GetController';
import { FormContent, FormFieldsFn } from '../../../app/form/Form';
import { covertToDateObject } from '../../../app/form/parser';
import { areDateFieldsFilledIn, isDateInputInvalid, isFutureDate } from '../../../app/form/validation';
import { SupportedLanguages } from '../../../modules/i18n';

const en = ({ isDivorce }) => ({
  title: isDivorce ? 'When did you get married?' : 'When did you form your civil partnership?',
  line1: `Enter the exact date from your ${isDivorce ? 'marriage certificate' : 'civil partnership certificate'}`,
  hint: 'For example, 31 3 2002',
  errors: {
    relationshipDate: {
      required: 'You have not entered a date. Enter a date to continue.',
      year: 'You have not entered the year. Enter the year you got married.',
      month: 'You have not entered the month. Enter the month you got married.',
      day: 'You have not entered the day. Enter the day you got married.',
      dayMonth: 'You have not entered the day and month. Enter the day and month you got married.',
      dayYear: 'You have not entered the day and year. Enter the day and year you got married.',
      monthYear: 'You have not entered the month and year. Enter the month and year you got married.',
      invalidDate: 'You have entered an invalid date. Enter the date using the following format: 31 3 2002.',
      invalidYear: 'You have entered the year in an invalid format. Enter the whole year, for example 2002.',
      invalidDateInFuture:
        'You have entered a date that is in the future. Enter a date that is in the past before continuing.',
      invalidDateTooFarInPast: 'You have entered a year which is too far in the past. Enter the year you got married.',
    },
  },
});

const cy: typeof en = ({ isDivorce }) => ({
  title: `Pryd wnaethoch chi ${isDivorce ? 'briodi' : 'ffurfio eich partneriaeth sifil'}?`,
  line1: `Nodwch y dyddiad sydd ar eich ${isDivorce ? 'tystysgrif priodas' : 'tystysgrif partneriaeth sifil'}`,
  hint: 'Er enghraifft, 31 3 2002',
  errors: {
    relationshipDate: {
      required: 'Nid ydych wedi nodi dyddiad. Nodwch ddyddiad i barhau.',
      year: "Nid ydych wedi nodi'r flwyddyn. Nodwch y flwyddyn i barhau.",
      month: "Nid ydych wedi nodi'r mis. Nodwch y mis i barhau.",
      day: "Nid ydych wedi nodi'r diwrnod. Nodwch y diwrnod i barhau.",
      dayMonth: "Nid ydych wedi nodi'r diwrnod a'r mis. Nodwch y diwrnod a'r mis i barhau.",
      dayYear: "Nid ydych wedi nodi'r diwrnod a'r flwyddyn. Nodwch y diwrnod a'r flwyddyn i barhau.",
      monthYear: "Nid ydych wedi nodi'r mis a'r flwyddyn. Nodwch y mis a'r flwyddyn i barhau.",
      invalidDate: 'Rydych chi wedi rhoi nod annilys. Nodwch y dyddiad gan ddefnyddio rhifau.',
      invalidYear: 'Rydych chi wedi rhoi nod annilys. Nodwch y dyddiad gan ddefnyddio rhifau.',
      invalidDateInFuture:
        'Rydych wedi nodi dyddiad sydd yn y dyfodol. Nodwch ddyddiad sydd yn y gorffennol cyn parhau.',
      invalidDateTooFarInPast: 'Rydych chi wedi rhoi nod annilys. Nodwch y dyddiad gan ddefnyddio rhifau.',
    },
  },
});

export const form: FormContent = {
  fields: (userCase, language) => ({
    relationshipDate: {
      type: 'date',
      classes: 'govuk-date-input',
      label: l => l.title,
      labelHidden: true,
      hint: l => l.hint,
      errorId: 'relationshipDate-day',
      values: [
        {
          label: language === SupportedLanguages.Cy ? 'Diwrnod' : 'Day',
          name: 'day',
          classes: 'govuk-input--width-2',
          attributes: { maxLength: 2 },
        },
        {
          label: language === SupportedLanguages.Cy ? 'Mis' : 'Month',
          name: 'month',
          classes: 'govuk-input--width-2',
          attributes: { maxLength: 2 },
        },
        {
          label: language === SupportedLanguages.Cy ? 'Blwyddyn' : 'Year',
          name: 'year',
          classes: 'govuk-input--width-4',
          attributes: { maxLength: 4 },
        },
      ],
      parser: body => covertToDateObject('relationshipDate', body as Record<string, unknown>),
      validator: value =>
        areDateFieldsFilledIn(value as CaseDate) ||
        isDateInputInvalid(value as CaseDate) ||
        isFutureDate(value as CaseDate),
    },
  }),
  submit: {
    text: l => l.continue,
  },
};

const languages = {
  en,
  cy,
};

export const generateContent: TranslationFn = content => {
  const translations = languages[content.language](content);
  return {
    ...translations,
    form: { ...form, fields: (form.fields as FormFieldsFn)(content.userCase || {}, content.language) },
  };
};
