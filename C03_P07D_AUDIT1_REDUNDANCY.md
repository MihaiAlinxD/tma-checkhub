# C03 P07D Audit1 — audit preliminar de redundanță și consolidare frontend

Bază: exporturile GitHub P07D `tma-checkhub-main - 2026-12-08T213755.478.zip` (1224 fișiere) și `CheckAuto-main - 2026-12-08T214043.293.zip` (284 fișiere). Am comparat ambele exporturi cu P07C plus incrementalele P07D: 0 diferențe. Backendurile analizate: copiile de lucru reconstruite P07D, nu exporturi live Firebase. Sursa completă a funcțiilor legacy AutoCheck nu este demonstrată de arhiva de staging.

## Corecții aplicate
- `applications/tmadmin/marketing.js`: autorizarea legacy rămâne obligatorie, dar `enable()` nu mai deschide automat dashboardul și nu mai apelează `getMarketingDashboard` la autentificare. Rutele legacy continuă să funcționeze explicit prin `advanced.js` și observerul de navigare. La părăsirea modulului se invalidează răspunsurile UI întârziate și se golește conținutul ascuns; cererile deja lansate nu sunt anulate la server.
- Eliminarea a trei butoane dezactivate de tip «În curând» din vechiul panou (campanii, șabloane, statistici campanii). Implementările centrale există deja.
- `auth.js` și `index.html`: actualizare versiune import.
- Eliminare fizică a `applications/tmadmin/marketing-dashboard.js`: nu există import/entrypoint/referință în sursa textuală activă a exportului P07D. `marketing-studio.js` rămâne entrypoint-ul central pentru același element DOM. `marketing-overview.js` rămâne necesar pentru `global-dashboard-details.js`. Nu eliminăm `marketing.js` sau API-urile sursă.

## Ștergere explicită (ZIP-ul nu poate elimina fișiere)
După extragerea incrementalului și înainte de testare, șterge din copia locală și din repository fișierul `applications/tmadmin/marketing-dashboard.js`. Nu șterge dacă SHA256 diferă de `839c91deaeee20602dd9563fffb1b4997be2e660fefee48e728448285fbc3797`. Exportul P07D original rămâne backup. Nu este necesar deploy Firebase.

## Registru de analiză
| Zonă | Dovezi / decizie |
|---|---|
| Marketing legacy vs central | `auth.js` inițializează panoul source-project; `marketing.js` apelează `getMarketingDashboard`, `listMarketingSubscribers`, `listMarketingConsentHistory`, segmente legacy și operațiuni incidente. `marketing-studio.js`, `marketing-contacts.js`, `marketing-dynamic-segments.js` apelează API-urile `cc*` din proiectul central. Suprapunere funcțională confirmată pentru dashboard, contacte, segmente; migrarea datelor, operațiunilor specifice și rolurilor trebuie verificată înainte de eliminarea panoului. |
| Dashboard central vechi | Modul fără referințe active în export, eliminat în copia testată. |
| Remindere | `ReminderPreferences` este comun pentru documente/taxe de drum/revizii calendaristice și raportul sincronizat. `autocheck-calendar-events.js` cere încă o dovadă separată `service_reminders` în CRM; acesta este următorul obiectiv P07 Closure. Separarea canalelor offline și email este necesară; calculele locale și UTC nu sunt identice. |
| Segmente | Segmente legacy AutoCheck, segmente de contacte (`ccMarketingContactSegments`), dinamice (`ccMarketingDynamicSegments`) și de bază (`ccMarketingDatabaseSegment`) sunt mecanisme distincte. Nu se presupune echivalență; mapăm utilizările și mutăm funcțiile utile în sistemul canonic înainte de retragere. |
| Abonamente | `PlaySubscriptionSync.java` trimite token spre vechiul `syncPlaySubscription`, best-effort; nu controlează drepturile locale. Mecanismele noi de atribuire și verificare nu sunt echivalente cu un ledger per cont. C03.05 Closure trebuie să consolideze responsabilitățile, nu să elimine înainte de migrare. |
| Backup | `BackupManager`, `BackupHelper`, `GoogleDriveBackup`, `DriveBackupWorker`, `PersonalBackup` — candidat pentru analiză de responsabilități și compatibilitate; nu dovadă de redundanță. |
| Statistici | Marketing Studio, Contacte și Campanii folosesc unele API-uri comune, de verificat încărcarea redundantă și filtrele/caching în C04. |

## Verificări
- Scanare SHA256 a fișierelor sursă .js/.mjs/.cjs/.java/.kt/.html/.css peste 100 bytes în cele patru copii; nu există grupuri identice byte cu byte în interiorul fiecărei componente. Nu dovedește absența duplicării semantice.
- 5 teste noi pe panoul vechi (DOM simulat în Node VM, autentificare fără încărcare, deschidere explicită, invalidare răspuns la navigare, rol neautorizat, logout în timpul verificării, entrypoint). Suita frontend completă: 272/272 PASS, 0 fail/skipped/cancelled/todo.
- Backend și Android nemodificate; nu au fost rerulate suitele lor în acest audit. Ultimul total validat P07D: 3728. Total cumulativ după frontend Audit1: 3733, din rulări diferite, nu o regresie completă nouă.
- Nu s-a efectuat testare browser reală, acces la Firebase/Firestore live, migrare de date sau ștergere funcții cloud.

## Regula permanentă
Inventariere înaintea implementării, sursă de adevăr, reutilizare/fuziune înainte de creare, eliminare doar după migrare/backup/verificarea dependențelor; documentarea suprapunerilor și audit cumulativ la jumătatea și finalul capitolelor.
