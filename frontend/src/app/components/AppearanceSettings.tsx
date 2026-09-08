import { Check } from 'lucide-react';
import { useAppearance } from '../appearance/AppearanceProvider';
import { UI_STYLE_OPTIONS, UiStyle } from '../appearance/appearanceConfig';

function PresetPreview({ uiStyle }: { uiStyle: UiStyle }) {
  return (
    <div className="ui-preset-preview" data-preview={uiStyle} aria-hidden="true">
      <div className="ui-preset-preview-sidebar" />
      <div className="ui-preset-preview-main">
        <div className="ui-preset-preview-topbar" />
        <div className="ui-preset-preview-content">
          <div className="ui-preset-preview-card" />
          <div className="ui-preset-preview-card" />
        </div>
      </div>
    </div>
  );
}

export function AppearanceSettings() {
  const { uiStyle, setUiStyle } = useAppearance();
  const currentLabel = UI_STYLE_OPTIONS.find((option) => option.value === uiStyle)?.label ?? uiStyle;

  return (
    <section className="appearance-settings max-w-4xl mx-auto mb-6" aria-labelledby="appearance-settings-title">
      <div className="appearance-settings-header">
        <div>
          <h2 id="appearance-settings-title">Appearance</h2>
          <p>Choose the complete application style. Changes apply immediately and are saved in this browser.</p>
        </div>
        <span className="appearance-current">Current: {currentLabel}</span>
      </div>

      <div className="appearance-options">
        {UI_STYLE_OPTIONS.map((option) => {
          const isSelected = uiStyle === option.value;

          return (
            <button
              key={option.value}
              type="button"
              className={`appearance-option${isSelected ? ' appearance-option-selected' : ''}`}
              aria-pressed={isSelected}
              onClick={() => setUiStyle(option.value)}
            >
              <PresetPreview uiStyle={option.value} />
              <div className="appearance-option-copy">
                <div className="appearance-option-title-row">
                  <span className="appearance-option-title">{option.label}</span>
                  {isSelected && (
                    <span className="appearance-selected-badge">
                      <Check className="w-3 h-3" />
                      Selected
                    </span>
                  )}
                </div>
                <span className="appearance-option-description">{option.description}</span>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
