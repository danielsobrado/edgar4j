import { act, render, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Layout } from './Layout';

describe('Layout', () => {
  it('renders the analysis trigger and icon-only utility links in the desktop nav without a horizontal scrollbar', () => {
    const { container } = render(
      <MemoryRouter>
        <Layout>
          <div>Content</div>
        </Layout>
      </MemoryRouter>,
    );

    const desktopNav = container.querySelector('header nav');
    expect(desktopNav).not.toBeNull();
    expect(desktopNav).not.toHaveClass('overflow-x-auto');
    expect(desktopNav).toHaveClass('overflow-hidden');

    const nav = within(desktopNav as HTMLElement);
    expect(nav.getByRole('button', { name: 'Analysis' })).toBeInTheDocument();
    expect(nav.getByTitle('Alerts')).toBeInTheDocument();
    expect(nav.getByTitle('Downloads')).toBeInTheDocument();
    expect(nav.getByTitle('Settings')).toBeInTheDocument();
    expect(nav.queryByRole('link', { name: 'Insider Buys' })).not.toBeInTheDocument();
  });

  it('marks the analysis dropdown active on insider analysis routes', () => {
    const { container } = render(
      <MemoryRouter initialEntries={['/insider-purchases']}>
        <Layout>
          <div>Content</div>
        </Layout>
      </MemoryRouter>,
    );

    const desktopNav = container.querySelector('header nav');
    expect(desktopNav).not.toBeNull();

    const nav = within(desktopNav as HTMLElement);
    expect(nav.getByRole('button', { name: 'Analysis' })).toHaveClass('edgar-nav-link-active');
  });

  it('compacts the desktop menu to icons when labels do not fit and restores labels when space returns', () => {
    let availableWidth = 600;
    const contentWidth = 860;
    const observers: Array<() => void> = [];

    class MockResizeObserver {
      private cb: () => void;
      constructor(cb: ResizeObserverCallback) {
        this.cb = () => cb([], this as unknown as ResizeObserver);
        observers.push(this.cb);
      }
      observe() {}
      unobserve() {}
      disconnect() {}
    }

    const originalResizeObserver = globalThis.ResizeObserver;
    globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver;

    const clientWidthDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'clientWidth');
    const scrollWidthDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'scrollWidth');

    Object.defineProperty(HTMLElement.prototype, 'clientWidth', {
      configurable: true,
      get() {
        return this.tagName === 'NAV' ? availableWidth : 0;
      },
    });
    Object.defineProperty(HTMLElement.prototype, 'scrollWidth', {
      configurable: true,
      get() {
        return this.tagName === 'DIV' && this.parentElement?.tagName === 'NAV' ? contentWidth : 0;
      },
    });

    try {
      const { container } = render(
        <MemoryRouter>
          <Layout>
            <div>Content</div>
          </Layout>
        </MemoryRouter>,
      );

      const desktopNav = container.querySelector('header nav') as HTMLElement;
      expect(desktopNav.dataset.compact).toBe('true');

      const nav = within(desktopNav);
      expect(nav.getByRole('link', { name: 'Dashboard' })).toHaveAttribute('title', 'Dashboard');
      expect(nav.getByText('Dashboard')).toHaveClass('sr-only');
      expect(nav.getByText('Forms')).toHaveClass('sr-only');
      expect(nav.getByText('Analysis')).toHaveClass('sr-only');

      availableWidth = 1000;
      act(() => {
        observers.forEach((cb) => cb());
      });

      expect(desktopNav.dataset.compact).toBe('false');
      expect(nav.getByText('Dashboard')).not.toHaveClass('sr-only');
      expect(nav.getByText('Forms')).not.toHaveClass('sr-only');
      expect(nav.getByText('Analysis')).not.toHaveClass('sr-only');
    } finally {
      globalThis.ResizeObserver = originalResizeObserver;
      if (clientWidthDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'clientWidth', clientWidthDescriptor);
      }
      if (scrollWidthDescriptor) {
        Object.defineProperty(HTMLElement.prototype, 'scrollWidth', scrollWidthDescriptor);
      }
    }
  });
});
