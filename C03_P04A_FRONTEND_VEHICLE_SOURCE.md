# P04A – Vehicle event availability

The existing first_vehicle_added configuration remains available, but AutoCheck event preview/record/historical execution is blocked by the matching P04A backend because no verified account-scoped vehicle source exists. The UI explicitly labels this limitation. Apply on top of P03F locally only. Do not publish the frontend before backend compatibility and visual validation.

`node --test tests/c03-auth-date-rules.test.mjs tests/c03-auth-age-rules.test.mjs tests/c03-onboarding-facts.test.mjs tests/c03-vehicle-source.test.mjs` -> 43 tests. No browser validation.
