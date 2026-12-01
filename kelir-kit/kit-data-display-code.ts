// 81. CodeBlock — sealed code block + kit-owned copy button.
// `code` code text (required); `language?` language label (none = "code");
// `copyLabel?`/`copiedLabel?` button labels (default "Copy"/"Copied");
// copy behavior (clipboard + fallback) owned by the kit. No ...rest/style/sx/className.
export interface CodeBlockProps {
  code: string;
  language?: string;
  copyLabel?: string;
  copiedLabel?: string;
  id?: string;
  "aria-label"?: string;
}
