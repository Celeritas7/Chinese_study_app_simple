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
| `chinese_study_app_user_word_ratings` | **HELD — not in the active resource allowlist** |

The retained actual catalog shows that the former write is incompatible: the
main rating table references the main Chinese vocabulary, not the Simple Hanzi
collection; it uses a different owner/conflict and timestamp contract. Do not
infer an ID mapping, change historical rows, add a grant, or dispatch a legacy
rating. The candidate preserves Simple ratings on-device under the original
account and exact source/word identity, pending a separately qualified
server persistence contract. This is an explicit temporary limitation, not
an online-save success or a decision to permanently abandon synchronization.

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

The original mutation journal and recovery export remain intact. New rating
selections use uniquely keyed local checkpoints containing the full original
word and rating. Sample and Technical words use separate topic identities,
and a changed account or different word content cannot claim the checkpoint.
An exact matching historical local checkpoint can be read without rewriting
it. No historical mutation receipt is automatically replayed. The UI states
that ratings are retained on this device only, not saved online. A local
storage quota failure retains the existing owner-bound in-memory evidence;
keep the tab open and export before leaving.

## Automated verification

Run `npm ci --ignore-scripts --no-audit --no-fund` and `npm test`.

The tests include the shared guard protocol, the actual installed SDK's
builders/bearer selection with fictional Auth and transport, local receipt and
checkpoint ownership, denied access without Auth events, and no uncertain replay.
Application tests include no-dispatch and exact local-rating recovery regressions, and parse the full inline script with the pinned Babel version,
execute the real word pagination and rating handlers, and exercise the real canvas checkpoint callback with a synthetic canvas. Regressions cover navigation archival, explicit Clear, and a storage-quota failure with one persistence attempt, one notification, retained in-memory ink, and an unattributed-only local export. Every HTTP/Auth boundary is
fictional; no hosted data request or account mutation is used. These are not
hosted acceptance or full browser rendering tests.

The PR-only workflow uses Ubuntu 24.04, Node 22, and the checked-in dependency
lock. `vercel.json` disables Git deployment for `ol3c-technical-compatibility`.
Cloudflare skip markers are required on repository publication commits. These
guards do not authorize merging to a deployment branch. Private identity,
per-object classification, trust membership, source policy dependencies, and
production client/server ordering remain on hold for separate owner approval.
