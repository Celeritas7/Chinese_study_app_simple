# OL-3C — Chinese Study Simple compatibility preparation

This branch prepares the active `index.html` for the Technical shared-access
correction. It is repository work only. It must remain unmerged until the
separate client/server rollout and hosted acceptance are approved. No account
was enrolled or activated, no provider settings or production records were
changed, and no General_apps source or policies are included.

## Actual application integration

The page uses the existing Technical project and public browser key, with
Supabase JS pinned to the tested 2.120.0. `js/technical-session.mjs` is copied
byte-for-byte from the shared language-app guard. Server-verified, confirmed,
non-anonymous Auth is required before each data request. The same user JWT and
generation remain bound across all pages of the word-load operation. SDK retries
are disabled. Account/token changes fence delayed results, and a denied request
or failed Auth verification closes presentation even when no Auth event arrives.

Existing approved accounts can sign in with their existing password, verify a
retained session, or sign out locally. There is no signup, anonymous enrollment,
automatic admission, OAuth registration, or activation path. Availability of the
existing password provider and approved identity must be confirmed separately
before a hosted rollout; repository tests do not attempt a real sign-in.

The app-specific wrapper allowlists exactly these resources:

| Resource | Existing operation retained |
| --- | --- |
| `chinese_study_app_hanzi_database` | Ordered, paginated reads and exact count |
| `chinese_study_app_user_word_ratings` | Upsert `word_id`, `rating`, `rated_at`; original conflict key `word_id` |

The rating table is still the original shared row contract. The candidate adds
no `user_id`, changes no legacy ownership, and does not classify shared content
as public or privately owned. Those remain separate owner decisions enforced by
the later reviewed server policies.

## Retention and offline sample behavior

The existing sample vocabulary, bridge/SRS examples, drawing controls, themes,
and historical `Temp` files remain available in source. A sample rating is now
explicitly device-only; it cannot write the sample's numeric ID into a live
database rating row. There is no existing service worker, offline pack store,
CSV importer, or synchronization queue in this active page to migrate.

Canvas snapshots and rating selections are retained under the original verified
UID in `cn-simple:technical-recovery:v1:*`; signed-out local work is explicitly
unattributed and is never remapped to a later account. Each canvas instance and
mutation receipt has a unique key, preventing a second tab's stale snapshot from
replacing another tab's recovery document. Original ink is captured on an account boundary and hidden before another account's collection can appear. Navigation archives the original drawing and never checkpoints its temporary blank replacement. Explicit Clear creates a separate empty checkpoint without removing the archived ink. Only the matching verified account can recover/export its private records through the UI. While signed out, **Export local sample work** exports only explicitly unattributed sample checkpoints; it cannot reveal an account's private records or assign the samples to a later account.
Existing keys and unrelated cached/offline data are untouched.

A mutation stores its original owner, payload, and operation key before HTTP
dispatch. An unconfirmed write retains that receipt and blocks another dispatch
for that operation. It is never replayed automatically, including after reload.
A save needs a returned row matching the original word and rating; empty, null, or mismatched results stay unconfirmed. An acknowledged result is shown as saved only if the original account and UI generation still match. **Export retained work** produces a private local JSON
backup for the currently verified account. Reconciliation of an uncertain result
requires separately authorized review; this branch does not invent a receipt or
idempotency contract for the existing rating table. Local storage quota failure
blocks network dispatch and retains an owner-bound in-memory copy for the open tab; the learner must keep the tab open and export the work before leaving.

## Automated verification

Run `npm ci --ignore-scripts --no-audit --no-fund` and `npm test`.

The 30 tests include the shared guard protocol, the actual installed SDK's
builders/bearer selection with fictional Auth and transport, local receipt and
checkpoint ownership, denied access without Auth events, and no uncertain replay.
Application tests parse the full inline script with the pinned Babel version,
execute the real word pagination and rating handlers, and exercise the real canvas checkpoint callback with a synthetic canvas. Regressions cover navigation archival, explicit Clear, and a storage-quota failure with one persistence attempt, one notification, retained in-memory ink, and an unattributed-only local export. Every HTTP/Auth boundary is
fictional; no hosted data request or account mutation is used. These are not
hosted acceptance or full browser rendering tests.

The PR-only workflow uses Ubuntu 24.04, Node 22, and the checked-in dependency
lock. `vercel.json` disables Git deployment for `ol3c-technical-compatibility`.
Cloudflare skip markers are required on repository publication commits. These
guards do not authorize merging to a deployment branch. Private identity,
per-object classification, trust membership, source policy dependencies, and
production client/server ordering remain on hold for separate owner approval.
