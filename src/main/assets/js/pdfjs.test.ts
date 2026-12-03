/**
 * @jest-environment jsdom
 */

jest.mock('pdfjs-dist/build/pdf.mjs', () => ({
  getDocument: jest.fn(),
}));
jest.mock('pdfjs-dist/build/pdf.worker.mjs', () => ({}));

describe('pdfjs viewer', () => {
  let getDocumentMock: jest.Mock;
  let getPageMock: jest.Mock;
  let renderMock: jest.Mock;
  let viewportMock: jest.Mock;

  const element = (id: string): HTMLElement => {
    const found = document.getElementById(id);
    if (!found) {
      throw new Error(`Missing test fixture: #${id}`);
    }
    return found;
  };

  const canvas = (): HTMLCanvasElement => element('pdf-container').querySelector('canvas') as HTMLCanvasElement;

  const settle = async () => {
    // The module chains a loading promise, an async load(), and page rendering.
    for (let i = 0; i < 15; i++) {
      await Promise.resolve();
    }
  };

  const setPdf = (numPages = 3) => {
    renderMock = jest.fn().mockResolvedValue(undefined);
    viewportMock = jest.fn().mockReturnValue({ width: 600, height: 800 });
    getPageMock = jest.fn().mockImplementation(async () => ({
      getViewport: viewportMock,
      render: renderMock,
    }));
    getDocumentMock.mockReturnValue({
      promise: Promise.resolve({ numPages, getPage: getPageMock }),
    });
  };

  const loadViewer = async () => {
    // Import only after the DOM and getDocument mock are configured.
    require('./pdfjs');
    await settle();
  };

  beforeEach(() => {
    jest.resetModules();
    jest.clearAllMocks();

    // resetModules invalidates the old module instance. Retrieve the fresh mock.
    getDocumentMock = require('pdfjs-dist/build/pdf.mjs').getDocument as jest.Mock;

    document.body.innerHTML = `
      <div id="loading-msg">Loading PDF...</div>
      <div id="pdf-container" hidden>
        <button id="prev-page" hidden>Previous</button>
        <button id="next-page" hidden>Next</button>
        <span id="current-page"></span>
        <span id="pages-total"></span>
        <canvas></canvas>
      </div>
      <a id="download-link" hidden href="/downloads/respondent-answers">Download</a>
    `;

    jest.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({} as CanvasRenderingContext2D);
    jest.spyOn(console, 'log').mockImplementation(() => {});
    setPdf();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    document.body.innerHTML = '';
  });

  it('renders the first page, sizes the canvas, and hides the loading message', async () => {
    await loadViewer();

    expect(getDocumentMock).toHaveBeenCalledWith('/downloads/respondent-answers');
    expect(element('pdf-container').hidden).toBe(false);
    expect(element('loading-msg').hidden).toBe(true);
    expect(element('download-link').hidden).toBe(true);
    expect(canvas().width).toBe(600);
    expect(canvas().height).toBe(800);
    expect(element('current-page').textContent).toBe('1/');
    expect(element('pages-total').textContent).toBe('3');
    expect(viewportMock).toHaveBeenCalledWith({ scale: 1.5 });
  });

  it('shows navigation for a multi-page PDF', async () => {
    await loadViewer();
    expect(element('prev-page').hidden).toBe(false);
    expect(element('next-page').hidden).toBe(false);
  });

  it('keeps navigation hidden for a single-page PDF', async () => {
    setPdf(1);
    await loadViewer();
    expect(element('pdf-container').hidden).toBe(false);
    expect(element('prev-page').hidden).toBe(true);
    expect(element('next-page').hidden).toBe(true);
    expect(element('current-page').textContent).toBe('');
  });

  it('updates the visible page number when navigating forward and back', async () => {
    await loadViewer();
    element('next-page').click();
    await settle();
    expect(element('current-page').textContent).toBe('2/');

    element('prev-page').click();
    await settle();
    expect(element('current-page').textContent).toBe('1/');
  });

  it('does not go before page one', async () => {
    await loadViewer();
    element('prev-page').click();
    await settle();
    expect(element('current-page').textContent).toBe('1/');
    expect(getPageMock).toHaveBeenCalledTimes(1);
  });

  it('does not go beyond the final page', async () => {
    setPdf(2);
    await loadViewer();
    element('next-page').click();
    await settle();
    element('next-page').click();
    await settle();
    expect(element('current-page').textContent).toBe('2/');
    expect(getPageMock).toHaveBeenCalledTimes(2);
  });

  it('shows the download fallback and hides loading on a PDF load failure', async () => {
    getDocumentMock.mockReturnValue({
      promise: Promise.reject(new Error('PDF unavailable')),
    });
    await loadViewer();
    expect(element('download-link').hidden).toBe(false);
    expect(element('loading-msg').hidden).toBe(true);
    expect(element('pdf-container').hidden).toBe(true);
  });

  it('does not request a PDF if the container is absent', async () => {
    element('pdf-container').remove();
    await loadViewer();
    expect(getDocumentMock).not.toHaveBeenCalled();
  });

  it('still renders without the optional total-pages counter', async () => {
    element('pages-total').remove();
    await loadViewer();
    expect(element('pdf-container').hidden).toBe(false);
    expect(canvas().width).toBe(600);
  });

  it('still renders without the optional current-page counter', async () => {
    element('current-page').remove();
    await loadViewer();
    expect(element('pdf-container').hidden).toBe(false);
    expect(canvas().height).toBe(800);
  });

  it('does not reveal the PDF container when no 2D context is available', async () => {
    (HTMLCanvasElement.prototype.getContext as jest.Mock).mockReturnValue(null);
    await loadViewer();
    expect(element('pdf-container').hidden).toBe(true);
    // Current production behavior: loading is hidden despite no render.
    expect(element('loading-msg').hidden).toBe(true);
  });
});
