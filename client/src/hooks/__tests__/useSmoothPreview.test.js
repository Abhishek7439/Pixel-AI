import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useSmoothPreview } from '../useSmoothPreview';

describe('useSmoothPreview', () => {
  let instances = [];

  beforeEach(() => {
    vi.useFakeTimers();
    instances = [];
    globalThis.Image = class MockImage {
      constructor() {
        this._src = '';
        this.onload = null;
        this.onerror = null;
        instances.push(this);
      }
      set src(val) {
        this._src = val;
      }
      get src() {
        return this._src;
      }
      decode() {
        return Promise.resolve();
      }
    };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('keeps old displayedUrl while new URL loads and swaps only on load', async () => {
    const { result, rerender } = renderHook(({ url }) => useSmoothPreview(url, 250), {
      initialProps: { url: 'https://example.com/1.jpg' },
    });

    expect(instances.length).toBe(1);
    await act(async () => {
      await instances[0].onload();
    });
    expect(result.current.displayedUrl).toBe('https://example.com/1.jpg');

    rerender({ url: 'https://example.com/2.jpg' });
    expect(result.current.displayedUrl).toBe('https://example.com/1.jpg');

    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    expect(instances.length).toBe(2);
    expect(result.current.displayedUrl).toBe('https://example.com/1.jpg');

    await act(async () => {
      await instances[1].onload();
    });
    expect(result.current.displayedUrl).toBe('https://example.com/2.jpg');
  });

  it('ignores out-of-date responses', async () => {
    const { result, rerender } = renderHook(({ url }) => useSmoothPreview(url, 250), {
      initialProps: { url: 'https://example.com/1.jpg' },
    });
    await act(async () => {
      await instances[0].onload();
    });

    rerender({ url: 'https://example.com/2.jpg' });
    await act(async () => {
      vi.advanceTimersByTime(250);
    });

    rerender({ url: 'https://example.com/3.jpg' });
    await act(async () => {
      vi.advanceTimersByTime(250);
    });

    // Finish older request (2.jpg) after newer request (3.jpg) was started
    await act(async () => {
      await instances[1].onload();
    });
    expect(result.current.displayedUrl).toBe('https://example.com/1.jpg');

    await act(async () => {
      await instances[2].onload();
    });
    expect(result.current.displayedUrl).toBe('https://example.com/3.jpg');
  });

  it('keeps old image on error and sets error=true', async () => {
    const { result, rerender } = renderHook(({ url }) => useSmoothPreview(url, 250), {
      initialProps: { url: 'https://example.com/1.jpg' },
    });
    await act(async () => {
      await instances[0].onload();
    });

    rerender({ url: 'https://example.com/bad.jpg' });
    await act(async () => {
      vi.advanceTimersByTime(250);
    });
    await act(async () => {
      instances[1].onerror();
    });

    expect(result.current.displayedUrl).toBe('https://example.com/1.jpg');
    expect(result.current.error).toBe(true);
  });

  it('debounces rapid changes to a single request', async () => {
    const { rerender } = renderHook(({ url }) => useSmoothPreview(url, 250), {
      initialProps: { url: 'https://example.com/1.jpg' },
    });
    await act(async () => {
      await instances[0].onload();
    });

    rerender({ url: 'https://example.com/2.jpg' });
    rerender({ url: 'https://example.com/3.jpg' });
    rerender({ url: 'https://example.com/4.jpg' });

    await act(async () => {
      vi.advanceTimersByTime(250);
    });

    expect(instances.length).toBe(2);
    expect(instances[1].src).toBe('https://example.com/4.jpg');
  });
});
