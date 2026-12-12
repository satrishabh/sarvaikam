import { useEffect, useId, useState } from "react";
import {
  onAppearanceChange,
  readAppearance,
  saveAppearance,
  SITE_THEMES,
  TEXT_SIZES,
  type Appearance,
} from "../appearance";

/**
 * Colours and text size for the whole site. Shown in Settings and in the header's Accessibility panel; both copies
 * stay in step through onAppearanceChange. Changes apply at once and are saved in this browser.
 */
export default function AppearanceSettings() {
  const [value, setValue] = useState<Appearance>(readAppearance);
  const id = useId();
  useEffect(() => onAppearanceChange(setValue), []);
  const change = (next: Partial<Appearance>) => saveAppearance({ ...value, ...next });
  const theme = SITE_THEMES.find((item) => item.value === value.theme)!;
  return (
    <div className="space-y-7">
      <fieldset aria-describedby={`${id}-theme-note`}>
        <legend className="font-medium">Colours</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {SITE_THEMES.map((item) => (
            <label key={item.value} className="filter-chip relative cursor-pointer">
              <input
                className="sr-only"
                type="radio"
                name={`${id}-theme`}
                checked={value.theme === item.value}
                onChange={() => change({ theme: item.value })}
              />
              {item.label}
            </label>
          ))}
        </div>
        <p id={`${id}-theme-note`} className="mt-2 text-caption text-muted">
          {theme.note}.
        </p>
      </fieldset>
      <fieldset>
        <legend className="font-medium">Text size</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {TEXT_SIZES.map((item) => (
            <label key={item.value} className="filter-chip relative cursor-pointer">
              <input
                className="sr-only"
                type="radio"
                name={`${id}-text`}
                checked={value.text === item.value}
                onChange={() => change({ text: item.value })}
              />
              {item.label}
              <span className="text-caption">{item.value}%</span>
            </label>
          ))}
        </div>
        <p className="mt-2 text-caption text-muted">
          Enlarges text on every page. Lessons also have their own text size, in Reading settings.
        </p>
      </fieldset>
      <p className="text-caption text-muted">Saved in this browser.</p>
    </div>
  );
}
