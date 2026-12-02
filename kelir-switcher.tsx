"use client";

import * as React from "react";
import { Select } from "./kelir-components/select/select";
import type { Theme } from "./kelir-kit/kit-provider";
import { useKelir } from "./kelir-provider";

export function KelirSwitcher() {
  const { theme, setTheme, themes, registerSwitcher, unregisterSwitcher } =
    useKelir();

  // Presence registration: while this switcher is mounted the provider keeps
  // the theme cookie (setTheme persists); when no switcher is mounted the
  // provider deletes the cookie so a shared origin stays clean.
  React.useEffect(() => {
    registerSwitcher();
    return () => {
      unregisterSwitcher();
    };
  }, [registerSwitcher, unregisterSwitcher]);

  return (
    <Select
      size="sm"
      width={240}
      value={theme}
      onChange={(v) => setTheme(v as Theme)}
      options={themes.map((t) => ({ value: t.slug, label: t.label }))}
      aria-label="Choose theme"
    />
  );
}
