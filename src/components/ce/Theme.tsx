"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type UiTheme = "dark" | "light";
export const UI_THEME_KEY = "pxl-ui-theme";

const Ctx = createContext<{ theme: UiTheme; setTheme: (t: UiTheme) => void; toggle: () => void }>({
  theme: "dark", setTheme: () => undefined, toggle: () => undefined,
});

/**
 * Runs in <head> before first paint: applies the saved page theme to <html>, so a light-mode
 * reader never sees a dark first frame. Dark is the source canvas's default.
 */
export const THEME_BOOT = `try{var t=localStorage.getItem("${UI_THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}`;

/**
 * The page theme. The design system themes by `[data-theme]`; the canvas defaulted to dark and
 * offered a toggle. The attribute lives on <html> (set before paint by THEME_BOOT); this
 * provider keeps it in step with the toggle and remembers the choice per browser.
 */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<UiTheme>("dark");
  useEffect(() => { if (document.documentElement.getAttribute("data-theme") === "light") setThemeState("light"); }, []);
  const setTheme = useCallback((t: UiTheme) => {
    setThemeState(t);
    document.documentElement.setAttribute("data-theme", t);
    try { localStorage.setItem(UI_THEME_KEY, t); } catch { /* ignore */ }
  }, []);
  const toggle = useCallback(() => setTheme(theme === "dark" ? "light" : "dark"), [theme, setTheme]);
  const value = useMemo(() => ({ theme, setTheme, toggle }), [theme, setTheme, toggle]);
  return (
    <Ctx.Provider value={value}>
      <div className="ce-shell">{children}</div>
    </Ctx.Provider>
  );
}

export const useTheme = () => useContext(Ctx);
