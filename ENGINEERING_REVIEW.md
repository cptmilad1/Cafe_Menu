# Engineering Review

Date: 2026-12-26

## Changes made in this branch

- Removed the development JWT secret fallback from both authentication and token issuance.
- Required distinct access and refresh secrets, each at least 32 characters long.
- Added an explicit `type: 'access'` claim to access tokens and reject non-access tokens in authentication middleware.
- Reduced access-token lifetime from one day to 15 minutes.

## Remaining security work

1. **Refresh-token rotation:** implement one-time refresh-token rotation and server-side revocation. Confirm the stored token is invalidated on use.
2. **Token exposure:** `sendAuth` currently returns the access token in the JSON response as well as setting an HttpOnly cookie. If the frontend relies only on cookies, stop returning the token in JSON to reduce exposure to XSS.
3. **Rate limiting:** add route-specific limits to signup, signin, and refresh endpoints.
4. **Authorization:** audit role and ownership checks for product, order, payment, and admin operations.
5. **Secret rotation:** update local and deployment environments with separate strong secrets before deploying this branch.

## Performance and architecture

- Keep controllers focused on HTTP concerns and move business rules into services.
- Keep SQL parameterized and centralize reusable query logic in repositories.
- Add pagination and maximum page sizes to list endpoints.
- Use measured query plans before creating indexes.
- Keep animation work out of large data-rendering paths and avoid unnecessary global state updates.

## Validation status

Automated tests, frontend build, database migration checks, and dependency audit have not been run in this source-only review. Run CI and verify signup, signin, refresh, logout, and protected routes in staging before merge.
