import type { Theme } from "../kelir-kit/kit-provider";
import { themeRegistry } from "./kelir-registry";

// Single source of truth: the theme list is derived from the registry so a
// label/slug change is made once. Order follows the registry (insertion order).
export const KELIR_THEMES: { slug: Theme; label: string }[] = Object.values(
  themeRegistry,
).map(({ slug, label }) => ({ slug, label }));
