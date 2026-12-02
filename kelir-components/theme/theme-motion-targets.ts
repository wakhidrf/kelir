export const INTERACTIVE = [
  ".MuiButton-root",
  ".MuiIconButton-root",
  ".MuiCard-root",
  "[data-kelir-motion]",
  ".MuiAccordionSummary-root",
  ".MuiTab-root",
  ".MuiToggleButton-root",
  ".MuiChip-root",
  ".MuiSwitch-root",
  ".MuiCheckbox-root",
  ".MuiSlider-root",
  ".MuiInputBase-root",
  ".MuiSelect-root",
  ".MuiNativeSelect-root",
  ".MuiPaginationItem-root",
  ".MuiMenuItem-root",
  ".MuiDialog-paper",
  ".MuiDrawer-paper",
  ".MuiPopover-paper",
  ".MuiMenu-paper",
].join(",");
export const SKIP = "[data-kelir-no-motion]";

export function closestMotionTarget(target: EventTarget | null) {
  if (!(target instanceof Element)) return null;
  const element = target.closest<HTMLElement>(INTERACTIVE);
  if (!element || element.closest(SKIP)) return null;
  return element;
}

export function isStableSurface(element: HTMLElement) {
  return element.matches(".MuiCard-root, .MuiDialog-paper");
}
