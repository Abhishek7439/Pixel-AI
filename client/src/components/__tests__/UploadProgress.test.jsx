import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import UploadProgress from '../UploadProgress';
import api from '../../services/api';

vi.mock('../../services/api', () => ({
  default: {
    post: vi.fn(),
  },
}));

beforeEach(() => {
  URL.createObjectURL = vi.fn(() => 'blob:preview');
  URL.revokeObjectURL = vi.fn();
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

function selectFile(container, file) {
  const input = container.querySelector('input[type="file"]');
  fireEvent.change(input, { target: { files: [file] } });
}

describe('UploadProgress', () => {
  it('shows no provider names, caps progress below 100% until server responds, and completes on success', async () => {
    let resolvePost;
    api.post.mockImplementation((_url, _data, config) => {
      config.onUploadProgress?.({ loaded: 100, total: 100 });
      return new Promise((res) => {
        resolvePost = res;
      });
    });

    const onComplete = vi.fn();
    const { container } = render(
      <MotionConfig reducedMotion="always">
        <UploadProgress onComplete={onComplete} />
      </MotionConfig>
    );

    const file = new File(['abc'], 'photo.png', { type: 'image/png' });
    selectFile(container, file);

    await waitFor(() => expect(screen.getByRole('progressbar')).toBeTruthy());
    expect(document.body.textContent).not.toMatch(/cloudinary/i);
    expect(Number(screen.getByRole('progressbar').getAttribute('aria-valuenow'))).toBeLessThan(100);

    resolvePost({ data: { data: { image: { _id: 'img1' } } } });

    await waitFor(() => expect(screen.getByRole('progressbar').getAttribute('aria-valuenow')).toBe('100'));
    await waitFor(() => expect(onComplete).toHaveBeenCalledWith({ _id: 'img1' }), { timeout: 1000 });
  });

  it('aborts request on Cancel without error toast', async () => {
    let capturedSignal;
    api.post.mockImplementation((_url, _data, config) => {
      capturedSignal = config.signal;
      return new Promise(() => {});
    });

    const { container } = render(
      <MotionConfig reducedMotion="always">
        <UploadProgress onComplete={vi.fn()} />
      </MotionConfig>
    );

    const file = new File(['abc'], 'photo.png', { type: 'image/png' });
    selectFile(container, file);

    await waitFor(() => expect(screen.getByLabelText('Cancel upload')).toBeTruthy());
    fireEvent.click(screen.getByLabelText('Cancel upload'));

    expect(capturedSignal.aborted).toBe(true);
    await waitFor(() => expect(screen.queryByRole('progressbar')).toBeNull());
  });

  it('shows Retry button on upload error', async () => {
    api.post.mockRejectedValueOnce(new Error('Network error'));

    const { container } = render(
      <MotionConfig reducedMotion="always">
        <UploadProgress onComplete={vi.fn()} />
      </MotionConfig>
    );

    const file = new File(['abc'], 'photo.png', { type: 'image/png' });
    selectFile(container, file);

    await waitFor(() => expect(screen.getByText('Retry')).toBeTruthy());
    expect(document.body.textContent).not.toMatch(/cloudinary/i);
  });
});
