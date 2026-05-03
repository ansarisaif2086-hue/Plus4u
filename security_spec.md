# Security Specification: SocialEarn

## Data Invariants
1. A user can only read and write their own profile (except for admins).
2. Users can only read active tasks from the global library.
3. Users can only record a completed task once (managed by unique taskId in subcollection).
4. Withdrawal requests can only be created by the user for their own UID and must not exceed their current balance (balance check should technically be enforced in rules using `get()` on user profile).
5. Admins are the only ones who can create/modify global tasks.

## The "Dirty Dozen" Payloads (Denial Expected)

1. **Identity Spoofing**: Attempt to update another user's balance.
   - `PATCH /users/another_uid { coins: 99999 }`
2. **Resource Poisoning**: Create a task with a 1MB string title.
3. **Identity Poisoning**: Create a withdrawal request with `userId` as another user.
4. **State Shortcutting**: Create a withdrawal request with status `approved`.
5. **Privilege Escalation**: Attempt to create a global task as a regular user.
6. **Orphaned Writes**: record a completion for a taskId that doesn't exist.
7. **Negative Reward**: Create a task with a negative coin reward.
8. **Immutability Breach**: Change `createdAt` on a withdrawal record.
9. **Duplicate Completion**: (Rules usually allow overwriting existing docs if not guarded, but we want to know if it's the same user).
10. **Shadow Fields**: Add `isAdmin: true` to a user profile.
11. **Negative Balance**: Request withdrawal of 1M coins when balance is 0.
12. **PII Leak**: Read all withdrawal records (should only read own).

## Test Runner (Draft)
I will implement `firestore.rules.test.ts` after drafting the rules.
