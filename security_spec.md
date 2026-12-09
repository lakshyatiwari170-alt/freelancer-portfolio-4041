# FolioCraft Security Specification (Phase 0 TDD)

## 1. Data Invariants

1. **PII Isolation**: `/users/{userId}` contains private account email and can only be read/written by `request.auth.uid == userId` with `email_verified == true`.
2. **Draft Privacy**: `/workspaces/{userId}` and `/workspaces/{userId}/projects/{projectId}` store unpublished edits and can never be read or listed by anyone other than `userId`.
3. **Public Portfolio Gate**: `/portfolios/{slug}` and `/portfolios/{slug}/projects/{projectId}` are only readable by public visitors when `isPublished == true`. Collection-wide `list` on `/portfolios` is forbidden to public visitors.
4. **Master Gate & Atomicity**: Writing `/workspaces/{userId}/projects/{projectId}` requires the parent `/workspaces/{userId}` to exist. Writing `/portfolios/{slug}/projects/{projectId}` requires the parent `/portfolios/{slug}` to exist (or be created atomically via `getAfter` in the same batch) and belong to `request.auth.uid`.
5. **Slug Ownership Lock**: An existing `/portfolios/{slug}` document cannot be overwritten or deleted by any user whose UID does not match `existing().ownerId`.
6. **Temporal & Immutable Integrity**: `createdAt`, `publishedAt`, `ownerId`, and `uid` cannot be altered after creation; `createdAt`/`updatedAt` must equal `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)

1. **Shadow Field Injection on User**: `POST /users/{uid}` with extra field `isAdmin: true` -> rejected by `keys().hasOnly(...)`.
2. **Cross-User Workspace Read**: User B calls `get /workspaces/{userA}` -> rejected by `request.auth.uid == userId`.
3. **Unpublished Portfolio Leak**: Anonymous visitor calls `get /portfolios/{slug}` where `isPublished: false` -> rejected by `existing().isPublished == true`.
4. **Public Collection Scraping**: Anonymous visitor calls `list /portfolios` -> rejected by `isSignedIn() && existing().ownerId == request.auth.uid`.
5. **Identity Spoofing on Draft Project**: User B creates `/workspaces/{userB}/projects/p1` with `ownerId: userA` -> rejected by `incoming().ownerId == request.auth.uid`.
6. **Slug Hijacking**: User B writes `/portfolios/{userA-slug}` -> rejected by `existing().ownerId == request.auth.uid`.
7. **Unverified Email Write**: Authenticated user with `email_verified: false` writes `/workspaces/{uid}` -> rejected by `isEmailVerified()`.
8. **1MB Resource Poisoning in ID/Title**: Creating project with 200-char `projectId` or 5000-char `title` -> rejected by `isValidId()` and `title.size() <= 120`.
9. **Oversized Technologies Array**: Creating project with 50 technologies -> rejected by `technologies.size() <= 15`.
10. **Client-Forged Timestamp**: Creating `/workspaces/{uid}` with `updatedAt` in the past -> rejected by `incoming().updatedAt == request.time`.
11. **Immutable Field Mutation**: Updating `/portfolios/{slug}` to change `ownerId` or `publishedAt` -> rejected by `affectedKeys().hasOnly(...)` + equality checks.
12. **Orphaned Published Project**: Creating `/portfolios/nonexistent/projects/p1` without parent portfolio -> rejected by `getAfter(...)` Master Gate.
