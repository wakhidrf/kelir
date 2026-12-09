// Theme state + persistence for KelirProvider. Split out of
// kelir-provider.tsx (SRP, <= 100 lines). kelir-provider.tsx composes it.
// Behavior (hook order, effects, persistence) is unchanged.

import * as React from "react";
import { flushSync } from "react-dom";
import { persistThemeCookie } from "@/controllers/theme-actions";
import { THEME_ATTRIBUTE } from "./kelir-design/kelir-style-constants";
import { KELIR_THEMES } from "./kelir-design/kelir-theme-list";
import {
  readStoredTheme,
  writeStoredTheme,
} from "./kelir-design/kelir-theme-storage";
import type { Theme, ThemeMode } from "./kelir-kit/kit-provider";
import { useSwitcherRegistry } from "./kelir-switcher-registry";

export function useKelirThemeState(defaultTheme: Theme, themeMode: ThemeMode) {
  // Cookie mode: server-driven — the provider starts at the theme the server
  // already rendered. Client mode: the pre-paint inline script owns the first
  // paint, so state starts from the stored theme (read lazily on the client)
  // to keep React's first render in agreement with the painted DOM — no flash.
  // On the server (no window) we keep the default so SSR stays deterministic.
  const isClient = themeMode === "client";
  const [themeName, setThemeName] = React.useState<Theme>(() =>
    isClient && typeof window !== "undefined"
      ? readStoredTheme(defaultTheme)
      : defaultTheme,
  );
  const [mounted, setMounted] = React.useState(false);
  const { registerSwitcher, unregisterSwitcher, switcherCountRef } =
    useSwitcherRegistry(isClient);

  // Client mode only: mark as mounted so the attribute-sync layout effect is
  // allowed to run after the initial commit (the pre-paint script already
  // stamped the stored theme, so we must not overwrite it with the default).
  React.useEffect(() => {
    if (!isClient) return;
    setThemeName(readStoredTheme(defaultTheme));
    setMounted(true);
  }, [isClient, defaultTheme]);

  // Keep the attribute in sync so CSS-variable-driven styling follows the theme.
  // In client mode the initial commit must not overwrite the script's pre-paint
  // value with the server default before the mount effect adopts the stored one.
  React.useLayoutEffect(() => {
    if (typeof document === "undefined") return;
    if (isClient && !mounted) return;
    document.documentElement.setAttribute(THEME_ATTRIBUTE, themeName);
  }, [themeName, isClient, mounted]);

  // Setter updates the local value (drives MUI and the attribute synchronously so
  // CSS-var-driven text doesn't flash). Persistence follows the mode: client
  // mode always writes localStorage (the user's stored preference, no server);
  // cookie mode persists through a Server Action only while a switcher is
  // mounted, so a page with no switcher keeps a shared origin clean.
  const setTheme = React.useCallback(
    (next: Theme) => {
      const apply = () => {
        setThemeName(next);
        if (typeof document !== "undefined") {
          document.documentElement.setAttribute(THEME_ATTRIBUTE, next);
        }
      };
      const doc =
        typeof document !== "undefined"
          ? (document as Document & {
              startViewTransition?: (callback: () => void) => unknown;
            })
          : null;
      const reduced =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (doc?.startViewTransition && !reduced) {
        doc.startViewTransition(() => flushSync(apply));
      } else {
        apply();
      }
      if (isClient) {
        writeStoredTheme(next);
        return;
      }
      if (switcherCountRef.current > 0) {
        void persistThemeCookie(next).catch(() => {
          // ignore persistence errors; local state stays consistent
        });
      }
    },
    [isClient, switcherCountRef],
  );

  // Available lists
  const themesList = React.useMemo(() => KELIR_THEMES, []);

  return {
    themeName,
    setTheme,
    themesList,
    registerSwitcher,
    unregisterSwitcher,
  };
}
