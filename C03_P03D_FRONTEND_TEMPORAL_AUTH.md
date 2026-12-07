# C03 P03D — Constructor de segmente și condiții temporale

Patch peste frontend P03C. Două câmpuri AutoCheck: vechimea contului Firebase și zile de la ultima autentificare Firebase. Operatori `lt` / `gte`, intervale numerice 7/30/90. Nu reprezintă utilizarea efectivă a aplicației. Versiunile importurilor au fost actualizate pentru a evita încărcarea modulelor P03C din cache.

Teste locale: `node --test tests/c03-auth-date-rules.test.mjs tests/c03-auth-age-rules.test.mjs` — 21/21 (6 noi). Verificarea controalelor este statică, nu test de browser. Nu publicați înaintea validării backendului și indexului. Nu modificați configurația sau expedierile.
