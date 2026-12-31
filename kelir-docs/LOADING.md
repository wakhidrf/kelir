<!-- kelir-doc: loading -->
# Loading patterns

Kelir's loading primitive is `Skeleton`. `Spinner` and `loading.svg` are
reserved for button-level and inline affordances; **data-loading states in
views must use `Skeleton`** so the user sees the shape of the content that is
about to appear instead of a blank screen or a spinning indicator.

## Rules (enforced by `kelir-swr` / `kelir-perf`)

- In an SWR view, do not `return null` on `isLoading` without a `Skeleton` or
  `Empty` fallback (`loading-null-no-skeleton`).
- Never use `LoadingOverlay`, `loading.svg`, or `Spinner` as the only loading UX
  on an SWR view (`blocking-loading-overlay`, `loading-primitive-no-skeleton`,
  `global-loading-primitive`).
- Loading must be **per-path / per-view**, not a single global indicator.
- Use `keepPreviousData: true` so navigating between pages does not flash an
  empty state.

## Patterns

### Per-card (SWR view)

```tsx
import { Skeleton } from "@/views/kelir/kelir-components/skeleton/skeleton";
import useSWR from "swr";

export function UserCard({ id }: { id: string }) {
  const { data, isLoading } = useSWR(`/api/users/${id}`, fetcher, {
    keepPreviousData: true,
    revalidateOnFocus: false,
  });
  if (isLoading) {
    return <Skeleton variant="rectangular" width="100%" height={120} />;
  }
  return <div>{data?.name}</div>;
}
```

### Per-row (list / table)

```tsx
import { Skeleton } from "@/views/kelir/kelir-components/skeleton/skeleton";

export function UserRowSkeleton() {
  return (
    <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
      <Skeleton variant="circular" width={40} height={40} />
      <Skeleton variant="text" width="60%" />
    </div>
  );
}

export function UserList({
  isLoading,
  rows,
}: {
  isLoading: boolean;
  rows: User[];
}) {
  if (isLoading) {
    return (
      <>
        {Array.from({ length: 5 }).map((_, i) => (
          <UserRowSkeleton key={i} />
        ))}
      </>
    );
  }
  return rows.map((u) => <UserRow key={u.id} user={u} />);
}
```

### Full-page (route segment)

Prefer a route-level `loading.tsx` that renders a Skeleton shell matching the
page layout, so navigation feels instant:

```tsx
// app/users/loading.tsx
import { Skeleton } from "@/views/kelir/kelir-components/skeleton/skeleton";
import { Stack } from "@/views/kelir/kelir-components/stack/stack";

export default function Loading() {
  return (
    <Stack gap="md">
      <Skeleton variant="text" width="40%" height={32} />
      <Skeleton variant="rectangular" width="100%" height={200} />
      <Skeleton variant="rectangular" width="100%" height={200} />
    </Stack>
  );
}
```

### Empty state

When loading finishes with no data, render `Empty` (or a simple message) instead
of leaving a Skeleton on screen:

```tsx
if (isLoading) return <Skeleton variant="rectangular" width="100%" height={120} />;
if (!data) return <Empty>No users found.</Empty>;
```

## Anti-patterns

- Global spinner overlay while a single view fetches.
- `return null` on `isLoading` (causes layout shift).
- `loading.svg` / `Spinner` for data loading (use `Skeleton`).
- Fetching without `keepPreviousData` on paginated/search views (causes flicker).

## See also

- `kelir-swr` gate — SWR usage audit.
- `kelir-perf` gate — Next.js performance audit.
- `README.md` — Recipes section.
