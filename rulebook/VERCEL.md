go ahead# Vercel deployment plan

The current site is a dependency-free HTML/CSS/JavaScript frontend served by a Node HTTP process. `accounts.mjs` uses encrypted files for account records and in-memory maps for sessions, write coordination, and throttling. The AI route calls a separately configured provider. The existing design, URL fragments, forms, and account API contracts can stay in place during the migration.

## Migrate the backend

1. Provision a PostgreSQL database and connect it to a private Vercel project. Use the provider’s pooled connection string as a Vercel secret. Create separate production and preview databases or schemas.
2. Move account records to a table with a unique lookup digest, stable account ID, encrypted record bytes, revision, and commit identifier. Keep password verification and encrypted record encoding compatible with existing accounts. Store the encryption key as a secret separate from the database. Use an account-ID lookup and a dedicated session table holding hashed session tokens, expiry, and revocation. Replace process-local throttles with a shared store or database-backed limits.
3. Replace the current process lock with a database transaction. A save should update only the row matching the account ID and expected revision, retain idempotency for duplicate commits, and return a conflict when another device has saved first. Retain the existing account isolation and deletion semantics.
4. Expose the existing account and AI endpoints as same-origin Node functions. Serve only the existing frontend files as static assets. Keep AI credentials and database configuration server-side. Protect the public AI endpoint with account-level quotas or equivalent provider-level limits before enabling it. Check provider payload limits against journal exports and autosaves, especially large saved editions.
5. Back up the old store and its key. If there are existing accounts, import their encrypted records and compare account counts and revision values in staging. Keep the original export and source intact, and have existing users sign in again after cutover.

## Deploy and verify

Connect a private GitHub repository to Vercel and use the Rulebook directory as the project root. Once the database adapter and functions are in place, configure the production secrets and deploy a preview before promoting it to the public domain.

Smoke-test all page routes and static assets, then sign up with synthetic accounts from two browsers. Check account isolation, draft recovery, concurrent write conflicts, logout and deletion, persistence after redeploy, and AI behavior with and without provider configuration. Review the landing page, questionnaire, book, and dialogs at desktop, tablet, and phone widths. Publish the stable production URL after these checks pass. Future source updates go through the connected repository and a Vercel preview deployment.

References: [Vercel Functions runtimes and filesystem](https://vercel.com/docs/functions/runtimes) and [Vercel Postgres integrations](https://vercel.com/docs/postgres).
