/**
 * @jest-environment jsdom
 */

import { getById, hidden, qs, qsa } from './selectors';

describe('selectors', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="test-div" class="test-class">Test content</div>
      <span class="test-class">First</span>
      <span class="test-class">Second</span>
    `;
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('exports the hidden constant', () => {
    expect(hidden).toBe('hidden');
  });

  it('getById returns the matching element', () => {
    expect(getById('test-div')?.textContent).toBe('Test content');
  });

  it('getById returns null when element does not exist', () => {
    expect(getById('missing')).toBeNull();
  });

  it('qs returns the first matching element', () => {
    expect(qs('.test-class')?.id).toBe('test-div');
  });

  it('qsa returns all matching elements', () => {
    const elements = qsa('span');

    expect(elements).toHaveLength(2);
    expect(elements[0].textContent).toBe('First');
    expect(elements[1].textContent).toBe('Second');
  });
});
