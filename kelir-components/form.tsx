"use client";

import type * as React from "react";
import type { FormProps } from "../kelir-kit/kit-forms-input";

// Sealed form wrapper (P1c STYLE.md §6): native <form> basis (MUI tidak
// mengekspor komponen Form mandiri) untuk multi-platform; hanya contract
// props yang diketahui - tidak ada ...rest ke DOM, tidak ada consumer
// style/sx/className. `onSubmit` semantic (terima plain data object dari
// kontrol bernama, bukan event mentah) - adaptasi event→data milik kit,
// bukan consumer.
export function Form({
  onSubmit,
  children,
  disabled = false,
  id,
  "aria-label": ariaLabel,
}: FormProps) {
  return (
    <form
      onSubmit={(e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const data: Record<string, unknown> = {};
        const form = e.currentTarget as HTMLFormElement;
        for (const [name, value] of new FormData(form)) {
          data[name] = value;
        }
        onSubmit(data);
      }}
      id={id}
      aria-label={ariaLabel}
    >
      {children}
    </form>
  );
}
