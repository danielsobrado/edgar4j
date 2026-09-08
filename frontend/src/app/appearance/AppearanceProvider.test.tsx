import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AppearanceProvider, useAppearance } from './AppearanceProvider';
import { DEFAULT_UI_STYLE, UI_STYLE_STORAGE_KEY } from './appearanceConfig';

function AppearanceConsumer() {
  const { uiStyle, setUiStyle } = useAppearance();
  return (
    <div>
      <span>{uiStyle}</span>
      <button type="button" onClick={() => setUiStyle('white')}>Use White</button>
    </div>
  );
}

describe('AppearanceProvider', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute('data-ui-style');
    document.documentElement.classList.add('dark');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('defaults to glass and applies it to the document', () => {
    render(
      <AppearanceProvider>
        <AppearanceConsumer />
      </AppearanceProvider>,
    );

    expect(screen.getByText(DEFAULT_UI_STYLE)).toBeInTheDocument();
    expect(document.documentElement.dataset.uiStyle).toBe('glass');
    expect(document.documentElement).not.toHaveClass('dark');
  });

  it('restores a valid saved style', () => {
    window.localStorage.setItem(UI_STYLE_STORAGE_KEY, 'white');

    render(
      <AppearanceProvider>
        <AppearanceConsumer />
      </AppearanceProvider>,
    );

    expect(screen.getByText('white')).toBeInTheDocument();
    expect(document.documentElement.dataset.uiStyle).toBe('white');
  });

  it('persists style changes', async () => {
    const user = userEvent.setup();
    render(
      <AppearanceProvider>
        <AppearanceConsumer />
      </AppearanceProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Use White' }));

    expect(window.localStorage.getItem(UI_STYLE_STORAGE_KEY)).toBe('white');
    expect(document.documentElement.dataset.uiStyle).toBe('white');
  });

  it('falls back to glass when browser storage cannot be read', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('Storage disabled', 'SecurityError');
    });

    render(
      <AppearanceProvider>
        <AppearanceConsumer />
      </AppearanceProvider>,
    );

    expect(screen.getByText('glass')).toBeInTheDocument();
    expect(document.documentElement.dataset.uiStyle).toBe('glass');
  });

  it('still applies changes when browser storage cannot be written', async () => {
    const user = userEvent.setup();
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage disabled', 'SecurityError');
    });

    render(
      <AppearanceProvider>
        <AppearanceConsumer />
      </AppearanceProvider>,
    );

    await user.click(screen.getByRole('button', { name: 'Use White' }));

    expect(screen.getByText('white')).toBeInTheDocument();
    expect(document.documentElement.dataset.uiStyle).toBe('white');
  });
});
