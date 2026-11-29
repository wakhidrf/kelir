# Security Policy

> This document is self-contained. Public documentation lives in `kelir-docs/`.

## 1. Supported Versions

| Version               | Status      |
| --------------------- | ----------- |
| `main` (latest)       | Supported   |
| Previous releases     | Best effort |

## 2. Reporting a Vulnerability

- Report privately to the repository owner through GitHub private vulnerability
  reporting or a direct contact.
- Do not open a public issue for a vulnerability.
- Include reproduction steps, impact, and the affected version.

## 3. Scope

In scope:

- Kit components and the showcase.
- Tooling scripts under `kelir-integration/scripts/`.
- Dependencies and build configuration.

Out of scope:

- Third-party services (font CDNs, GitHub).
- User content.

## 4. Safe Practices

- No `dangerouslySetInnerHTML` in kit components.
- External links use `target="_blank"` with `rel="noopener"`.
- The theme cookie carries no sensitive data.
- Documentation snippets are never executed.
- No secrets in the repository; use environment variables.
- Dependencies are locked; no new runtime dependency without justification.

## 5. Response

- Valid reports are acknowledged within 3 business days.
- Fixes are released as soon as possible after confirmation.
- The owner may ask for additional information.

## 6. Asset Licences

- Self-hosted fonts use compatible licences.
- The brand font `Vermin Vibes Out Of Ink` is "free for personal use"; commercial
  use requires a purchased licence. This is not legal advice.

## 7. References

- `kelir-docs/CONTRIBUTING.md` — contribution rules.
- `kelir-docs/` — public documentation index.