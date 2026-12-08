# C03 P07D Design2 — Audit3 — Shell Board35 unificat

Bază: tma-checkhub-main - 2026-12-08T221255.464.zip (1229 fișiere).
Design1 verificat byte cu byte (10/10 fișiere incrementale), fără diferențe nejustificate; marketing-dashboard.js este absent conform instrucțiunilor anterioare.

## Modificări
- Board35 permanent la nivel de body, fără comutare între rute; sidebar contextual `advanced-side` eliminat din DOM.
- Un singur arbore de navigare cu 7 grupuri, 48 rute, plus Editor vizual și scurtături Analytics/AdMob către aceleași rapoarte. Selectorul aplicației a fost mutat în sidebar. Același rail în modul restrâns desktop și mobil.
- 6 foi CSS existente revizuite, eliminare a 273 ramuri de selectori vechi de shell/navigare în prima trecere și a selectorilor rămași pentru heading/brand contextual. `advanced.css` deține layoutul meniului; stilurile particulare dashboard/Marketing Studio sunt păstrate, inclusiv tema luminoasă. Cardurile și controalele generale folosesc tokenurile Board35.
- Adapterul ascuns `admin-sidebar` rămâne exclusiv pentru rutarea/autorizarea modulelor vechi AutoCheck. Nu constituie meniu vizibil, nu se șterg operațiunile administrative, nu se schimbă permisiunile. `marketing.js` și `auth.js` nemodificate.
- Nicio modificare la backenduri, Android, contracte API sau date. Nu există ștergeri de fișiere în acest incremental.

## Teste
- node --test tests/*.test.mjs: 281/281 PASS, +4 teste net față de Design1; 0 fail/skipped/cancelled/todo.
- Chromium headless: 48 rute × 4 dimensiuni (1440×900, 1024×768, 768×900, 390×844) = 192 navigări, cu click pe meniul real și verificare a rutei/culorii. Selector, editor (eveniment), scurtături, card KPI demonstrativ, collapse, tema light, schimbare desktop compact → mobil extins → mobil compact testate.
- HTML/CSS și scripturi locale încărcate inline; modulele Firebase excluse, selectorul alimentat cu date demonstrative; verificarea NU este test de autentificare, render cu date reale, acces la API ori validare vizuală a tuturor rapoartelor. Asseturile logo și artwork există în export, încărcarea lor de pe site nu a fost verificată în acest mediu.
- Sintaxă JavaScript și CSS verificate; 0 erori de parsare stylesheet la nivel superior. Cumulativ: 3742 teste (281 frontend + 2746 + 473 + 22 + 220 validate anterior). Browser separat de total.

## Instalare
Extrage în rădăcina exportului TMAdmin și încarcă fișierele în repository. Nu se șterge manual niciun fișier. După aplicare: 1232 fișiere (1229 + test + document + manifest). Nu activa Firebase, nu publica Android. Redesignul detaliat al aranjării paginilor rămâne etapa ulterioară; designul specific al editorului și stările semantice rămân intenționat distincte.
