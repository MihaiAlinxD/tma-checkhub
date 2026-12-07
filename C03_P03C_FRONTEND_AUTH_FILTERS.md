# C03 P03C – Frontend Auth filters and CRM 360

Apply on top of frontend C02 P13 / UI Corrections. No deploy. This patch is coupled to the C03 P03C backend; do not publish frontend before backend is approved and compatible.

- AutoCheck scope only: dynamic segment and workflow condition editors support account creation and last sign-in, fixed UTC dates (inclusive lower bound, exclusive upper bound). Unknown facts never match. Not rolling inactivity windows or actual usage.
- CRM 360 shows account creation / last sign-in only for an unrestricted AutoCheck identity with valid P03B Auth observations. Missing values are unconfirmed. Existing actions, design and other application scopes preserved.
- Cache-busting versions bumped for changed modules and contacts entry in index.html. No CSS redesign.
- Test: `node --test tests/c03-auth-date-rules.test.mjs` (15 passed under Node 22); JavaScript syntax checked. Chromium browser navigation was blocked by the local environment, so visual acceptance and real frontend/backend call validation remain pending.
