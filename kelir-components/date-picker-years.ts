"use client";

import * as React from "react";

export function useYearScroll(
  pickerMode: "days" | "months" | "years",
  ref: React.RefObject<HTMLDivElement | null>,
) {
  React.useEffect(() => {
    if (pickerMode !== "years" || !ref.current) return;
    const container = ref.current;
    const selected = container.querySelector("[data-selected='true']");
    if (!(selected instanceof HTMLElement)) return;
    container.scrollTop =
      selected.offsetTop -
      container.clientHeight / 2 +
      selected.clientHeight / 2;
  }, [pickerMode, ref]);
}
