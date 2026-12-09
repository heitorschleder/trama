"use client";

import { Monitor, Moon, Sun } from "lucide-react";
import { useEffect, useId, useState } from "react";
import { Icon } from "./Icon.js";

/** `system` follows the OS (prefers-color-scheme); `light` and `dark` pin the page. */
export type ColorScheme = "system" | "light" | "dark";

const KEY = "trama-color-scheme";

const OPTIONS = [
  { value: "system", label: "System", icon: Monitor },
  { value: "light", label: "Light", icon: Sun },
  { value: "dark", label: "Dark", icon: Moon },
] as const;

/**
 * Put this in <head> as an inline script (`<script dangerouslySetInnerHTML={{ __html: colorSchemeScript }} />`)
 * so a stored choice applies before the first paint and a server-rendered page does not flash light.
 */
export const colorSchemeScript = `try{var s=localStorage.getItem("${KEY}");if(s==="light"||s==="dark")document.documentElement.setAttribute("data-color-scheme",s)}catch(e){}`;

function stored(): ColorScheme {
  try {
    const value = localStorage.getItem(KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
}

function apply(scheme: ColorScheme) {
  const root = document.documentElement;
  if (scheme === "system") root.removeAttribute("data-color-scheme");
  else root.setAttribute("data-color-scheme", scheme);
  try {
    if (scheme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, scheme);
  } catch {
    // Storage blocked (private mode, cookies off): the choice holds for this page view only.
  }
}

/**
 * Lets a person pick light, dark or the OS setting. The choice is kept in localStorage and set as
 * `data-color-scheme` on <html>, which tokens.css turns into `color-scheme`.
 */
export function ColorSchemeToggle({ label = "Color scheme" }: { label?: string }) {
  const name = useId();
  // Starts at "system" so the server and the first client render agree; the stored choice follows.
  const [scheme, setScheme] = useState<ColorScheme>("system");
  useEffect(() => setScheme(stored()), []);

  function choose(next: ColorScheme) {
    setScheme(next);
    apply(next);
  }

  return (
    <fieldset className="tr-segmented">
      <legend className="tr-visually-hidden">{label}</legend>
      {OPTIONS.map((option) => (
        <label key={option.value} className="tr-segmented__option">
          <input type="radio" name={name} value={option.value} checked={scheme === option.value} onChange={() => choose(option.value)} />
          <Icon icon={option.icon} size="sm" />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
