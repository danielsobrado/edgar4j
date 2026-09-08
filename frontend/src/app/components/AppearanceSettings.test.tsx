import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppearanceProvider } from '../appearance/AppearanceProvider';
import { UI_STYLE_STORAGE_KEY } from '../appearance/appearanceConfig';
import { AppearanceSettings } from './AppearanceSettings';

describe('AppearanceSettings', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-ui-style');
  });

  it('offers only Glass and White', () => {
    render(
      <AppearanceProvider>
        <AppearanceSettings />
      </AppearanceProvider>,
    );

    const choices = screen.getAllByRole('button');
    expect(choices).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Glass/ })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: /White/ })).toHaveAttribute('aria-pressed', 'false');
  });

  it('switches to White immediately and saves the choice', async () => {
    const user = userEvent.setup();
    render(
      <AppearanceProvider>
        <AppearanceSettings />
      </AppearanceProvider>,
    );

    await user.click(screen.getByRole('button', { name: /White/ }));

    expect(screen.getByRole('button', { name: /White/ })).toHaveAttribute('aria-pressed', 'true');
    expect(document.documentElement.dataset.uiStyle).toBe('white');
    expect(window.localStorage.getItem(UI_STYLE_STORAGE_KEY)).toBe('white');
  });
});
