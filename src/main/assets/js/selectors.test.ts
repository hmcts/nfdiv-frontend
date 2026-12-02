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

  describe('hidden', () => {
    it('should return hidden class name', () => {
      expect(hidden).toBe('hidden');
    });
  });

  describe('getById', () => {
    it('should return element matching the supplied ID', () => {
      const mockElement = { id: 'test-element' };
      mockDocument.getElementById.mockReturnValue(mockElement);

      expect(getById('test-element')).toBe(mockElement);
      expect(mockDocument.getElementById).toHaveBeenCalledWith('test-element');
    });

    it('should return null when element is not found', () => {
      mockDocument.getElementById.mockReturnValue(null);

      expect(getById('missing-element')).toBeNull();
    });
  });

  describe('qs', () => {
    it('should return the first matching element', () => {
      const mockElement = { id: 'first' };
      mockDocument.querySelector.mockReturnValue(mockElement);

      expect(qs('.item')).toBe(mockElement);
      expect(mockDocument.querySelector).toHaveBeenCalledWith('.item');
    });

    it('should return null when no element matches', () => {
      mockDocument.querySelector.mockReturnValue(null);

      expect(qs('.missing')).toBeNull();
    });
  });

  describe('qsa', () => {
    it('should return all matching elements', () => {
      const mockElements = [{ id: 'first' }, { id: 'second' }];
      mockDocument.querySelectorAll.mockReturnValue(mockElements);

      expect(qsa('.item')).toBe(mockElements);
      expect(mockDocument.querySelectorAll).toHaveBeenCalledWith('.item');
    });

    it('should return an empty collection when no elements match', () => {
      mockDocument.querySelectorAll.mockReturnValue([]);

      expect(qsa('.missing')).toEqual([]);
    });
  });
});
