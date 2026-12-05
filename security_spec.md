# JengaForge Firestore Security Specification

## 1. Core Data Invariants

1. **Identity Integrity:** Every user-owned document (`/users/{userId}/...`) and every community post (`prompt_listings.authorId`, `vibe_projects.authorId`, `comments.authorId`, `physical_books.ownerId`) must carry an author/owner UID strictly equal to `request.auth.uid` on creation and remain immutable on update.
2. **Verified Users Only for Writes:** All write operations require an authenticated, email-verified user (`request.auth != null && request.auth.token.email_verified == true`).
3. **PII Isolation:** User email and phone numbers live strictly in `/users/{userId}/private/info`, readable and writable only by the owner (`request.auth.uid == userId`) or verified admin.
4. **Atomic Cross-Document Sync:**
   - Purchasing a PromptSoko listing must atomically create `/users/{uid}/owned_skills/{listingId}` and increment `prompt_listings.sales` by exactly `1`.
   - Upvoting/un-upvoting a VibeShare KE project must atomically create/delete `/vibe_projects/{projectId}/upvotes/{uid}` and update `vibe_projects.upvotes` by `+1`/`-1`.
5. **Immutable Timestamps & Path Hardening:** All document IDs are validated against `^[a-zA-Z0-9_\-]+$` (max 128 chars), and `createdAt`/`updatedAt` must equal `request.time`.

## 2. Dirty Dozen Adversarial Payloads

1. **Shadow Field Injection on PromptListing:** Create payload containing `{ ..., "isFeatured": true }` -> Rejected by `keys().hasOnly(...)`.
2. **Identity Spoofing on VibeProject:** Authenticated user `uidA` sends `authorId: "uidB"` -> Rejected by `data.authorId == request.auth.uid`.
3. **Unverified Email Bypass:** User with `email_verified: false` attempts to create a `PromptListing` -> Rejected by `isVerifiedUser()`.
4. **PII Blanket Read:** `uidA` attempts `get(/users/uidB/private/info)` -> Rejected by `isOwner(userId)`.
5. **ID Poisoning:** Client writes `/prompt_listings/../../etc/passwd` or 500-char ID -> Rejected by `isValidId(listingId)`.
6. **Denial-of-Wallet String Overflow:** Client submits `promptTemplate` of 50,000 characters -> Rejected by `.size() <= 8000`.
7. **Arbitrary Sales Inflation:** Non-owner increments `prompt_listings.sales` by `+999` without an atomic `owned_skills` write -> Rejected by `sales == existing().sales + 1` and `existsAfter(...)`.
8. **Upvote Replay Attack:** User updates `vibe_projects.upvotes` directly without creating `/upvotes/{uid}` -> Rejected by `existsAfter(...)`.
9. **Orphan Comment Injection:** Client creates `/vibe_projects/nonexistent/comments/c1` -> Rejected by Master Gate `exists(...)`.
10. **Book Hijack:** Non-owner tries to change `physical_books.title` or `ownerId` -> Rejected by Tiered Action update rule (`affectedKeys().hasOnly(['available', 'borrowerId', 'borrower', 'updatedAt'])`).
11. **Ledger Tampering:** Client updates `ledger/{txId}` after settlement -> Denied (`allow update: if false`).
12. **Client Timestamp Forgery:** Client submits `createdAt` backdated to 2020 -> Rejected by `createdAt == request.time`.
