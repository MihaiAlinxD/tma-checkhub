# C03 P04G — retragere panou administrativ vechi

Decizie explicită: eliminăm `autocheck/tmadmin/`, păstrăm `applications/tmadmin/`.
Fișiere eliminate: `auth.js`, `dropdown.js`, `index.html`, `main.js`, `marketing.js`, `style.css` din directorul vechi, nu din panoul central.
ZIP-ul incremental nu poate elimina fișiere. Din rădăcina clonei Git frontend, pe ramura de dezvoltare, executați `git rm -r -- autocheck/tmadmin` după verificarea `git status --short`. Nu publicați în GitHub Pages în această etapă.
Auditul static anterior din `AUDIT_FIREBASE_ADMIN_BROKERI.md` rămâne document istoric. Interfața de moderare există în panoul central; autorizarea reală și echivalența operațiunilor trebuie validate separat. Nu se modifică Firebase, datele sau regulile prin această eliminare.
