# TailorMate Cloud Security Specification (Phase 0)

## 1. Data Invariants
1. **Strict Account Ownership**: Only an authenticated Google user (`request.auth != null && request.auth.token.email_verified == true && request.auth.uid == uid`) may read, list, create, update, or delete any document under `/users/{uid}`.
2. **Relational Parent Integrity**: A shop record requires a valid parent account; customer and preference records require an existing parent shop (`/users/{uid}/shops/{shopId}`); measurement records require both an existing parent shop and a valid parent customer (`exists(...) || existsAfter(...)`).
3. **Immutable Ownership & Identity**: `uid`, `ownerUid`, `shopId`, `id`, `createdAt`, and `serverCreatedAt` may never be reassigned on update.
4. **Strict Field Allowlisting & Size Bounds**: Every document checks `keys().hasAll(...)` and `keys().hasOnly(...)` with strict string `.size()`, list `.size()`, enum, and regex ID validation (`^[a-zA-Z0-9_\-]+$`) to block shadow fields and resource exhaustion.
5. **Temporal Integrity**: `serverCreatedAt` on create and `serverUpdatedAt` on create/update must equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (All Must Yield PERMISSION_DENIED)
1. **Cross-Tenant Read**: User B (`uid_b`) reads `/users/uid_a/shops/default_shop/customers/cust_1`.
2. **Cross-Tenant List**: User B queries `collection('users/uid_a/shops/default_shop/customers')`.
3. **Unauthenticated Write**: Unauthenticated caller writes `/users/uid_a/shops/default_shop`.
4. **Unverified Email Token**: Token with `email_verified: false` writes `/users/uid_a`.
5. **Owner Spoofing on Create**: User A writes `ownerUid: "uid_b"` inside `/users/uid_a/shops/default_shop/customers/cust_1`.
6. **Shadow / Ghost Field Injection**: User A adds `"isAdmin": true` or `"role": "superadmin"` to `/users/uid_a`.
7. **Oversized ID Poisoning**: User A creates `/users/uid_a/shops/default_shop/customers/<200-char-invalid-id!@#>` containing invalid chars or >128 bytes.
8. **Unbounded Measurement List Attack**: User A writes `items` with 81 entries (>80 max) or non-map element `items: ["bad"]`.
9. **Oversized Payload / Denial of Wallet**: User A writes a 500KB string in `fullName` or `notes`.
10. **Orphan Measurement Creation**: User A writes a measurement referencing a nonexistent `customerId`.
11. **Immutable Owner Mutation on Update**: User A attempts to update `ownerUid` or `createdAt` on an existing customer.
12. **Client Timestamp Forgery**: User A attempts to forge `serverUpdatedAt` to a past timestamp instead of `request.time`.
