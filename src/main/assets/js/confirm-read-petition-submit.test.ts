/**
 * @jest-environment jsdom
 */

const loadModule = () => require('./confirm-read-petition-submit');

describe('confirm read petition on submit', () => {
  const setupDOM = ({
    includeForm = true,
    includeField = true,
    disabled = true,
  }: {
    includeForm?: boolean;
    includeField?: boolean;
    disabled?: boolean;
  } = {}) => {
    document.body.innerHTML = '';
    if (!includeForm) {
      return;
    }

    const form = document.createElement('form');
    form.id = 'main-form';
    if (includeField) {
      const checkbox = document.createElement('input');
      checkbox.id = 'confirmReadPetitionId';
      checkbox.name = 'confirmReadPetition';
      checkbox.type = 'checkbox';
      checkbox.checked = true;
      checkbox.disabled = disabled;
      form.appendChild(checkbox);
    }
    document.body.appendChild(form);
  };

  const field = () => document.getElementById('confirmReadPetitionId') as HTMLInputElement;
  const form = () => document.getElementById('main-form') as HTMLFormElement;

  const submit = () => {
    const event = new Event('submit', { bubbles: true, cancelable: true });
    form().dispatchEvent(event);
    return event;
  };

  beforeEach(() => {
    jest.resetModules();
    setupDOM();
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('keeps the confirmation field disabled until form submission', () => {
    loadModule();
    expect(field().disabled).toBe(true);
  });

  it('enables the disabled confirmation field when the form is submitted', () => {
    loadModule();
    submit();
    expect(field().disabled).toBe(false);
    expect(field().hasAttribute('disabled')).toBe(false);
  });

  it('includes the previously disabled checked field in FormData after submission', () => {
    loadModule();
    expect(new FormData(form()).has('confirmReadPetition')).toBe(false);
    submit();
    expect(new FormData(form()).get('confirmReadPetition')).toBe('on');
  });

  it('does not change an already enabled field', () => {
    setupDOM({ disabled: false });
    loadModule();
    expect(field().disabled).toBe(false);
    submit();
    expect(field().disabled).toBe(false);
  });

  it('does not throw when the confirmation field is missing', () => {
    setupDOM({ includeField: false });
    expect(() => loadModule()).not.toThrow();
    expect(() => submit()).not.toThrow();
  });

  it('does not throw when the form and confirmation field are both missing', () => {
    setupDOM({ includeForm: false });
    expect(() => loadModule()).not.toThrow();
  });

  it('does not enable the field when an unrelated form is submitted', () => {
    loadModule();
    const otherForm = document.createElement('form');
    document.body.appendChild(otherForm);
    otherForm.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(field().disabled).toBe(true);
  });
});
