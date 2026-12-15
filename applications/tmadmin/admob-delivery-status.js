// Read-only interpretation of the existing AdMob report, never a claim about a device.
export function admobDeliveryStatus(t) {
  const known = x => Number.isSafeInteger(x) && x >= 0;
  if (!t || !known(t.requests) || !known(t.matched) || !known(t.impressions))
    return 'Date insuficiente pentru verificarea livrării reclamelor.';
  if (t.impressions > 0) return 'AdMob a raportat afișări în perioada selectată; versiunea exactă a aplicației nu este confirmată.';
  if (t.matched > 0) return 'Există solicitări potrivite, dar nicio afișare raportată. Verifică afișarea bannerului și întârzierea raportului.';
  if (t.requests > 0) return 'Există solicitări, dar nicio potrivire raportată. Verifică disponibilitatea, aprobarea și restricțiile AdMob.';
  return 'Nicio solicitare de reclamă raportată în perioada selectată. Verifică pornirea serviciului de reclame (SDK), acordul publicitar și planul Free.';
}
