// Administrative registry counters, not a recipient query or consent authority.
export async function registryStats(call, app, maxPages = 10) {
  if (!Number.isInteger(maxPages) || maxPages < 1 || maxPages > 10) throw Error('Invalid statistics limit');
  const counts = {total:0, companies:0, persons:0, eligible:0, protected:0, partial:false};
  const seen = new Set(), cursors = new Set();
  let cursor = null;
  for (let page=0; page<maxPages; page++) {
    const r = await call('ccCrmDirectory', {app, cursor, limit:50, search:'', searchMode:'email', includeLegacy:true, registryFilters:{type:'all',language:'all',country:'',permission:'all'}});
    if (r?.unified !== true || r.registryFiltersVersion !== 1 || !Array.isArray(r.items) || r.items.length > 50 || (r.cursor !== null && (typeof r.cursor !== 'string' || !/^[a-f0-9]{64}$/.test(r.cursor)))) throw Error('Registry statistics unavailable');
    for (const x of r.items) {
      if (!x || typeof x.id !== 'string' || !/^[a-f0-9]{64}$/.test(x.id) || seen.has(x.id)) throw Error('Registry changed during statistics scan');
      seen.add(x.id); counts.total++;
      if (x.erasurePending === true) { counts.protected++; continue; }
      if (x.type === 'company') counts.companies++;
      if (x.type === 'person') counts.persons++;
      if (x.commercialScreen === 'preliminary') counts.eligible++;
    }
    if (r.cursor === null) return counts;
    if (cursors.has(r.cursor)) throw Error('Repeated registry cursor');
    cursors.add(r.cursor); cursor = r.cursor;
  }
  return {...counts,partial:true};
}
