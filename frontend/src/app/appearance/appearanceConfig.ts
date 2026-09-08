export const UI_STYLE_STORAGE_KEY = 'edgar4j-ui-style';

export const UI_STYLE_OPTIONS = [
  {
    value: 'glass',
    label: 'Glass',
    description: 'Translucent surfaces, ambient depth, larger radii, and layered glass panels.',
  },
  {
    value: 'white',
    label: 'White',
    description: 'Clean white surfaces, thin borders, restrained shadows, and compact console styling.',
  },
] as const;

export type UiStyle = (typeof UI_STYLE_OPTIONS)[number]['value'];

export const DEFAULT_UI_STYLE: UiStyle = 'glass';

export function isUiStyle(value: string | null): value is UiStyle {
  return UI_STYLE_OPTIONS.some((option) => option.value === value);
}
