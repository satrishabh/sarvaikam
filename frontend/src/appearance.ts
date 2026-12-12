/**
 * Site-wide appearance: the colour theme and the text size, for every page (the lesson reader keeps its own page
 * colours and text size on top). Saved in this browser. index.html applies the saved choice before the page draws,
 * so a dark or enlarged page never flashes light or small first.
 */
export type SiteTheme = "device" | "light" | "dark" | "contrast";

export const SITE_THEMES: { value: SiteTheme; label: string; note: string }[] = [
  { value: "device", label: "Device", note: "Light or dark, as your device is set" },
  { value: "light", label: "Light", note: "Dark text on white" },
  { value: "dark", label: "Dark", note: "Light text on near-black" },
  { value: "contrast", label: "High contrast", note: "Black on white, stronger lines and colours" },
];

/** Percent of the browser's own text size. Type is set in rem, so this scales every page's text. */
export const TEXT_SIZES: { value: number; label: string }[] = [
  { value: 100, label: "Default" },
  { value: 115, label: "Large" },
  { value: 130, label: "Larger" },
  { value: 150, label: "Largest" },
];

export interface Appearance {
  theme: SiteTheme;
  text: number;
}

// Read by the inline script in index.html too: keep the key and the shape in step with it.
export const APPEARANCE_KEY = "sarvaikam.appearance.v1";
export const DEFAULT_APPEARANCE: Appearance = { theme: "device", text: 100 };

export function readAppearance(): Appearance {
  try {
    const saved = JSON.parse(localStorage.getItem(APPEARANCE_KEY) || "null") as Partial<Appearance> | null;
    return {
      theme: SITE_THEMES.some((t) => t.value === saved?.theme) ? saved!.theme! : DEFAULT_APPEARANCE.theme,
      text: TEXT_SIZES.some((t) => t.value === saved?.text) ? saved!.text! : DEFAULT_APPEARANCE.text,
    };
  } catch {
    return DEFAULT_APPEARANCE;
  }
}

/** The value for <html data-theme>: tokens.css reads "auto" as "follow the device". */
export function themeAttribute(theme: SiteTheme): string {
  return theme === "device" ? "auto" : theme;
}

export function applyAppearance(value: Appearance) {
  const root = document.documentElement;
  root.dataset.theme = themeAttribute(value.theme);
  root.style.fontSize = value.text === 100 ? "" : `${value.text}%`;
  // Lets CSS make room on narrow screens when text is enlarged (index.css, .brand-sub).
  if (value.text === 100) delete root.dataset.text;
  else root.dataset.text = String(value.text);
}

const listeners = new Set<(value: Appearance) => void>();

export function saveAppearance(value: Appearance) {
  applyAppearance(value);
  try {
    localStorage.setItem(APPEARANCE_KEY, JSON.stringify(value));
  } catch {
    /* private mode: the choice holds for this visit only */
  }
  listeners.forEach((listener) => listener(value));
}

export function onAppearanceChange(listener: (value: Appearance) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Whether pages should be dark: the site's own choice first, then the device's. */
export function siteIsDark(value: Appearance = readAppearance()): boolean {
  if (value.theme === "dark") return true;
  if (value.theme !== "device") return false;
  try {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  } catch {
    return false;
  }
}
