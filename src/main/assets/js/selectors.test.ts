import { getById, hidden, qs, qsa } from './selectors';

describe('selectors', () => {
  let mockDocument: {
    getElementById: jest.Mock;
    querySelector: jest.Mock;
    querySelectorAll: jest.Mock;
  };

  beforeEach(() => {
    mockDocument = {
      getElementById: jest.fn(),
      querySelector: jest.fn(),
      querySelectorAll: jest.fn(),
    };

    Object.defineProperty(global, 'document', {
      value: mockDocument,
      writable: true,
      configurable: true,
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('exports the expected hidden class name', () => {
    expect(hidden).toBe('hidden');
  });

  it('getById returns the matching element, or null when it does not exist', () => {
    const element = {
      id: 'test-element',
      textContent: 'Test content',
    };

    mockDocument.getElementById.mockReturnValueOnce(element);

    const result = getById('test-element');

    expect(result).toBe(element);
    expect(result?.textContent).toBe('Test content');

    mockDocument.getElementById.mockReturnValueOnce(null);

    expect(getById('missing-element')).toBeNull();
  });

  it('qs returns the first matching element, or null when no element matches', () => {
    const element = {
      id: 'first',
      textContent: 'First matching item',
    };

    mockDocument.querySelector.mockReturnValueOnce(element);

    const result = qs('.item');

    expect(result).toBe(element);
    expect(result?.textContent).toBe('First matching item');

    mockDocument.querySelector.mockReturnValueOnce(null);

    expect(qs('.missing')).toBeNull();
  });

  it('qsa returns all matching elements, or an empty collection when none match', () => {
    const elements = [
      { id: 'first', textContent: 'First item' },
      { id: 'second', textContent: 'Second item' },
    ];

    mockDocument.querySelectorAll.mockReturnValueOnce(elements);

    const result = qsa('.item');

    expect(result).toBe(elements);
    expect(result).toHaveLength(2);
    expect(result[0].textContent).toBe('First item');
    expect(result[1].textContent).toBe('Second item');

    mockDocument.querySelectorAll.mockReturnValueOnce([]);

    expect(qsa('.missing')).toHaveLength(0);
  });
});
