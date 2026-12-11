import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { downloadImage, openInNewTab, buildDownloadUrl, buildFilename } from '../downloadImage';

vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

describe('downloadImage', () => {
  const originalFetch = globalThis.fetch;
  const originalOpen = window.open;

  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => 'blob:mock-url');
    URL.revokeObjectURL = vi.fn();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    window.open = originalOpen;
    vi.restoreAllMocks();
  });

  it('builds fl_attachment URLs and filenames', () => {
    expect(buildDownloadUrl('https://res.cloudinary.com/demo/image/upload/v1/a.png')).toContain(
      '/upload/fl_attachment/'
    );
    expect(buildFilename('resize', '1234567890', 'https://example.com/a.webp')).toBe(
      'pixel-ai-resize-567890.webp'
    );
  });

  it('downloads via blob without changing window.location', async () => {
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      blob: () => Promise.resolve(new Blob(['img'], { type: 'image/png' })),
    });

    const beforeHref = window.location.href;
    await downloadImage('https://res.cloudinary.com/demo/image/upload/v1/a.png', 'test.png');

    expect(globalThis.fetch).toHaveBeenCalledTimes(1);
    expect(URL.createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(window.location.href).toBe(beforeHref);
  });

  it('falls back to window.open with noopener,noreferrer when fetch fails', async () => {
    globalThis.fetch = vi.fn().mockRejectedValue(new Error('CORS'));
    window.open = vi.fn().mockReturnValue({});

    await downloadImage('https://res.cloudinary.com/demo/image/upload/v1/a.png', 'test.png');

    expect(window.open).toHaveBeenCalledWith(
      'https://res.cloudinary.com/demo/image/upload/fl_attachment/v1/a.png',
      '_blank',
      'noopener,noreferrer'
    );
  });

  it('uses anchor fallback when window.open is blocked (returns null)', () => {
    window.open = vi.fn().mockReturnValue(null);
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    openInNewTab('https://example.com/a.png');

    expect(window.open).toHaveBeenCalledWith('https://example.com/a.png', '_blank', 'noopener,noreferrer');
    expect(clickSpy).toHaveBeenCalledTimes(1);
  });
});
