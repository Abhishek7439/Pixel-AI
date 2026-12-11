import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import Navbar from '../Navbar';

afterEach(() => {
  cleanup();
});

describe('Navbar (authenticated)', () => {
  it('has no max-w-7xl wrapper and renders 3 zones in order', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Navbar isAuthenticated={true} credits={10} user={{ name: 'Test' }} />
      </MemoryRouter>
    );

    const inner = container.querySelector('header > div');
    expect(inner.className).not.toContain('max-w-7xl');
    expect(inner.className).toContain('w-full');

    expect(screen.getByText('Pixel')).toBeTruthy();
    expect(screen.getByText('Dashboard')).toBeTruthy();
    expect(screen.getByText('Editor')).toBeTruthy();
    expect(screen.getByText('Library')).toBeTruthy();
    expect(screen.getByText('Billing')).toBeTruthy();
    expect(screen.getByText('10 Credits')).toBeTruthy();
    expect(screen.getByLabelText('Profile')).toBeTruthy();
  });

  it('highlights the active link based on the current route', () => {
    render(
      <MemoryRouter initialEntries={['/library']}>
        <Navbar isAuthenticated={true} credits={10} user={{ name: 'Test' }} />
      </MemoryRouter>
    );

    const libraryLink = screen.getByText('Library').closest('a');
    const dashboardLink = screen.getByText('Dashboard').closest('a');

    expect(libraryLink.className).toContain('text-white');
    expect(dashboardLink.className).toContain('text-on-surface-variant');
  });
});
