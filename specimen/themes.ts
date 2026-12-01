import balaio from "../src/styles/themes/balaio.css?inline";
import prosa from "../src/styles/themes/prosa.css?inline";
import vintem from "../src/styles/themes/vintem.css?inline";

export const THEMES = { vintem, balaio, prosa } as const;
export type ThemeName = keyof typeof THEMES;

export function isThemeName(value: string | null): value is ThemeName {
  return value !== null && value in THEMES;
}
