import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup, waitFor } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import ImageLightbox from '../ImageLightbox';

const sampleImages = [
  { _id: '1', title: 'First Image', originalUrl: 'https://example.com/1.jpg' },
  { _id: '2', title: 'Second Image', originalUrl: 'https://example.com/2.jpg' },
];

afterEach(() => {
  cleanup();
  document.body.style.overflow = '';
});

describe('ImageLightbox', () => {
  it('renders dialog when open and locks body scroll', () => {
    render(
      <MotionConfig reducedMotion="always">
        <ImageLightbox images={sampleImages} initialIndex={0} isOpen={true} onClose={vi.fn()} />
      </MotionConfig>
    );

    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(screen.getByText('First Image')).toBeTruthy();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('calls onClose when Escape key is pressed', () => {
    const onClose = vi.fn();
    render(
      <MotionConfig reducedMotion="always">
        <ImageLightbox images={sampleImages} initialIndex={0} isOpen={true} onClose={onClose} />
      </MotionConfig>
    );

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('restores body scroll and focus to trigger when closed', async () => {
    const triggerBtn = document.createElement('button');
    document.body.appendChild(triggerBtn);
    const focusSpy = vi.spyOn(triggerBtn, 'focus');
    const triggerRef = { current: triggerBtn };

    const { rerender } = render(
      <MotionConfig reducedMotion="always">
        <ImageLightbox
          images={sampleImages}
          initialIndex={0}
          isOpen={true}
          onClose={vi.fn()}
          triggerRef={triggerRef}
        />
      </MotionConfig>
    );

    expect(document.body.style.overflow).toBe('hidden');

    rerender(
      <MotionConfig reducedMotion="always">
        <ImageLightbox
          images={sampleImages}
          initialIndex={0}
          isOpen={false}
          onClose={vi.fn()}
          triggerRef={triggerRef}
        />
      </MotionConfig>
    );

    await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 2000 });
    expect(document.body.style.overflow).toBe('');
    expect(focusSpy).toHaveBeenCalled();
    triggerBtn.remove();
  });
});
