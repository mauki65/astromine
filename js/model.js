import { depLEO, depMoon, entrySpeed, capL1 } from './lambert.js';
// Composition, physical estimates, delta-v and mission economics.
// All numbers are first-order estimates from meteorite analogues and patched-conic orbital mechanics.

export const MATERIALS = {
  Pt:    { name: 'Platinum',  group: 'pgm',   supply: 180,     color: '#d9dde3', uses: 'Catalytic converters, fuel cells, hydrogen electrolysers, jewellery' },
  Pd:    { name: 'Palladium', group: 'pgm',   supply: 200,     color: '#c9c3b6', uses: 'Gasoline-car catalysts, electronics, dentistry' },
  Rh:    { name: 'Rhodium',   group: 'pgm',   supply: 23,      color: '#e8d6c8', uses: 'NOx catalysts, glass-fibre production, plating' },
  Ir:    { name: 'Iridium',   group: 'pgm',   supply: 7,       color: '#f0e7d0', uses: 'PEM electrolysers (green hydrogen), spark plugs, crucibles' },
  Ru:    { name: 'Ruthenium', group: 'pgm',   supply: 30,      color: '#b9c4cf', uses: 'Hard-disk platters, chip interconnects, chemical catalysts' },
  Os:    { name: 'Osmium',    group: 'pgm',   supply: 1,       color: '#a9b8d0', uses: 'Tiny market – fountain-pen tips, electrical contacts' },
  Au:    { name: 'Gold',      group: 'pgm',   supply: 3300,    color: '#e9c46a', uses: 'Investment, jewellery, electronics' },
  Co:    { name: 'Cobalt',    group: 'metal', supply: 290000,  color: '#6d8fd6', uses: 'Battery cathodes, superalloys, magnets' },
  Ni:    { name: 'Nickel',    group: 'metal', supply: 3600000, color: '#9fb7a5', uses: 'Stainless steel, battery cathodes' },
  Cu:    { name: 'Copper',    group: 'metal', supply: 23000000,color: '#d08a5b', uses: 'Wiring, motors, electronics' },
  Fe:    { name: 'Iron',      group: 'metal', supply: 1.3e9,   color: '#8d8d8d', uses: 'Steel – on Earth nearly worthless to import, in orbit a building material' },
  water: { name: 'Water',     group: 'water', supply: null,    color: '#6fc3df', uses: 'Rocket propellant (H₂/O₂), life support – sold at a fuel depot near the Moon' },
};
export const ORDER = ['Pt', 'Pd', 'Rh', 'Ir', 'Ru', 'Os', 'Au', 'Co', 'Ni', 'Cu', 'Fe', 'water'];

const ppm = 1e-6;
// Bulk mass fractions per composition class + probability the material is present at that grade.
// Bulk densities (kg/m³): Carry 2012 (Planet. Space Sci. 73, 98) averages; Ryugu & Bennu measured 1190;
// metal-rich bodies are porous (Psyche ≈ 3900), so iron-meteorite grain density would overstate mass.
export const CLASSES = {
  M: { label: 'Metallic (M-type)', analog: 'Iron meteorites', density: 3900, albedo: 0.15,
       g: { Fe: .88, Ni: .09, Co: .005, Cu: 1.5e-4, Pt: 15*ppm, Pd: 4*ppm, Rh: 2*ppm, Ir: 5*ppm, Ru: 6*ppm, Os: 5*ppm, Au: 1*ppm, water: 0 },
       p: { metal: .9, pgm: .7, water: .05 } },
  X: { label: 'X-type (metal or enstatite)', analog: 'Mixed – needs radar/spectra', density: 2700, albedo: 0.15,
       g: { Fe: .45, Ni: .05, Co: .0025, Cu: 1e-4, Pt: 7*ppm, Pd: 2*ppm, Rh: 1*ppm, Ir: 2.5*ppm, Ru: 3*ppm, Os: 2.5*ppm, Au: .6*ppm, water: .02 },
       p: { metal: .45, pgm: .4, water: .3 } },
  S: { label: 'Stony (S-type)', analog: 'Ordinary chondrites', density: 2700, albedo: 0.25,
       g: { Fe: .2, Ni: .012, Co: 6e-4, Cu: 1e-4, Pt: 1*ppm, Pd: .6*ppm, Rh: .15*ppm, Ir: .5*ppm, Ru: .7*ppm, Os: .6*ppm, Au: .2*ppm, water: .001 },
       p: { metal: .8, pgm: .5, water: .1 } },
  Q: { label: 'Fresh stony (Q-type)', analog: 'Unweathered ordinary chondrites', density: 2700, albedo: 0.25,
       g: { Fe: .2, Ni: .012, Co: 6e-4, Cu: 1e-4, Pt: 1*ppm, Pd: .6*ppm, Rh: .15*ppm, Ir: .5*ppm, Ru: .7*ppm, Os: .6*ppm, Au: .2*ppm, water: .001 },
       p: { metal: .85, pgm: .55, water: .1 } },
  C: { label: 'Carbonaceous (C-type)', analog: 'CI/CM chondrites', density: 1300, albedo: 0.06,
       g: { Fe: .18, Ni: .011, Co: 5e-4, Cu: 1.2e-4, Pt: .9*ppm, Pd: .55*ppm, Rh: .13*ppm, Ir: .45*ppm, Ru: .68*ppm, Os: .49*ppm, Au: .15*ppm, water: .10 },
       p: { metal: .6, pgm: .5, water: .6 } },   // hydrated: ≥30–43% of C-complex (Rivkin & DeMeo 2019, a lower limit)
  D: { label: 'Primitive (D/P-type)', analog: 'Tagish Lake-like, ice-rich', density: 1000, albedo: 0.05,
       g: { Fe: .15, Ni: .009, Co: 4e-4, Cu: 1e-4, Pt: .8*ppm, Pd: .5*ppm, Rh: .12*ppm, Ir: .4*ppm, Ru: .6*ppm, Os: .45*ppm, Au: .14*ppm, water: .2 },
       p: { metal: .5, pgm: .45, water: .4 } },   // near the Sun most D-types show no water features
  E: { label: 'Enstatite (E-type)', analog: 'Aubrites / enstatite chondrites', density: 2700, albedo: 0.5,
       g: { Fe: .1, Ni: .006, Co: 3e-4, Cu: 1e-4, Pt: .6*ppm, Pd: .4*ppm, Rh: .1*ppm, Ir: .3*ppm, Ru: .4*ppm, Os: .3*ppm, Au: .1*ppm, water: 0 },
       p: { metal: .5, pgm: .3, water: .02 } },
  K: { label: 'Comet nucleus', analog: 'Rosetta / 67P measurements', density: 550, albedo: 0.04,
       g: { Fe: .08, Ni: .005, Co: 2.5e-4, Cu: 5e-5, Pt: .4*ppm, Pd: .25*ppm, Rh: .06*ppm, Ir: .2*ppm, Ru: .3*ppm, Os: .22*ppm, Au: .07*ppm, water: .3 },
       p: { metal: .4, pgm: .35, water: .95 } },
  V: { label: 'Basaltic (V-type)', analog: 'HED meteorites (Vesta)', density: 3000, albedo: 0.35,
       g: { Fe: .14, Ni: 2e-5, Co: 2e-5, Cu: 1e-5, Pt: .01*ppm, Pd: .01*ppm, Rh: .002*ppm, Ir: .005*ppm, Ru: .01*ppm, Os: .005*ppm, Au: .005*ppm, water: 0 },
       p: { metal: .3, pgm: .15, water: .02 } },
};

export const TIERS = [
  { key: 'mythic',    label: 'Mythic',    color: '#ff2e3f', top: 0.0002, rank: 0 },  // top 0.02% AND profitable
  { key: 'legendary', label: 'Legendary', color: '#ff9f1c', top: 0.005, rank: 1 },   // top 0.5% AND profitable
  { key: 'epic',      label: 'Epic',      color: '#b26bff', top: 0.025 },
  { key: 'rare',      label: 'Rare',      color: '#3a8bff', top: 0.09 },
  { key: 'uncommon',  label: 'Uncommon',  color: '#3fcf6e', top: 0.28 },
  { key: 'common',    label: 'Common',    color: '#8a8f98', top: 1 },
];

// Bodies studied up close by a spacecraft: composition from returned samples / in-situ measurements.
const GROUND_TRUTH = {
  '1':      { cls: 'C', basis: 'Dawn orbiter (2015–18): carbon-rich, hydrated minerals and water ice' },
  '162173': { cls: 'C', basis: 'Hayabusa2 returned sample (2020): CI-chondrite-like, hydrated clays' },
  '101955': { cls: 'C', basis: 'OSIRIS-REx returned sample (2023): carbon- and water-rich' },
  '25143':  { cls: 'S', basis: 'Hayabusa returned sample (2010): LL ordinary chondrite' },
  '433':    { cls: 'S', basis: 'NEAR Shoemaker orbiter (2000–01): ordinary-chondrite composition' },
  '4':      { cls: 'V', basis: 'Dawn orbiter (2011–12): basaltic HED parent body' },
};
// Not visited yet, but well characterised from the ground (radar + spectra) – overrides the survey class.
const WELL_STUDIED = {
  '16':   { cls: 'M', basis: 'Spectra + radar: metal-rich; NASA’s Psyche spacecraft arrives in 2029' },
  '6178': { cls: 'M', basis: 'Radar (Ostro et al. 1991) + near-infrared spectra (Sanchez et al. 2021): metal-rich' },
};
export const EVIDENCE = {
  sample:   { label: 'Confirmed',  color: '#3fcf6e', note: 'Studied up close by a spacecraft, or a sample was brought back to Earth' },
  measured: { label: 'Measured',   color: '#3a8bff', note: 'Composition measured by telescope (light spectrum, survey colours or radar)' },
  inferred: { label: 'Estimated',  color: '#e9c46a', note: 'Estimated from how much light it reflects' },
  assumed:  { label: 'Guess',      color: '#8a909c', note: 'No data – typical for asteroids on this kind of orbit' },
};
function classify(o) {
  const num = (o.name || '').match(/^(\d+)\s/)?.[1];
  if (num && GROUND_TRUTH[num]) return { ...GROUND_TRUTH[num], conf: 0.97, evidence: 'sample' };
  if (num && WELL_STUDIED[num]) return { ...WELL_STUDIED[num], conf: 0.9, evidence: 'measured' };
  if (o.comet) return { cls: 'K', conf: 0.8, basis: `Comet (${o.class || 'short-period'}) – Rosetta/67P analogue`, evidence: 'measured' };
  const sB = (o.spec_B || '').trim(), sT = (o.spec_T || '').trim();
  // Bus X-types cannot tell metal from enstatite or dark primitive rock; Tholen's M/E/P classes used albedo, so they win.
  const t = /^X/i.test(sB) && /^[MEP]/i.test(sT) ? sT : sB || sT;
  if (t) {
    const s = t.replace(/[^A-Za-z]/g, '');
    const u = s.toUpperCase();
    let c = 'S';
    if (/^M/.test(u)) c = 'M';
    else if (/^E/.test(u)) c = 'E';
    else if (/^X/.test(u)) c = 'X';
    else if (/^[CBFG]/.test(u)) c = 'C';
    else if (/^[DPTZ]/.test(u)) c = 'D';   // Z: very red, D-like (Mahlke et al. 2022)
    else if (/^Q/.test(u)) c = 'Q';
    else if (/^V/.test(u)) c = 'V';
    else c = 'S';  // S, Sq, Sr, K, L, A, O, R...
    let basis = `Spectral type ${t}`;
    if (c === 'X' && o.albedo != null) {   // the albedo splits the X complex the way Tholen did (E bright, P dark)
      if (o.albedo >= 0.3) { c = 'E'; basis += `, bright (albedo ${o.albedo.toFixed(2)})`; }
      else if (o.albedo < 0.1) { c = 'D'; basis += `, dark (albedo ${o.albedo.toFixed(2)}, P-like)`; }
    }
    return { cls: c, conf: 0.85, basis, evidence: 'measured' };
  }
  if (o.albedo != null) {
    const p = o.albedo;
    if (p < 0.1) return { cls: 'C', conf: 0.5, basis: `Albedo ${p.toFixed(3)} (dark)`, evidence: 'inferred' };
    if (p < 0.3) return { cls: 'S', conf: 0.5, basis: `Albedo ${p.toFixed(3)} (moderate)`, evidence: 'inferred' };
    return { cls: 'E', conf: 0.35, basis: `Albedo ${p.toFixed(3)} (bright)`, evidence: 'inferred' };
  }
  if (o.a > 4.5) return { cls: 'D', conf: 0.3, basis: 'No spectra – Trojan/Centaur statistics', evidence: 'assumed' };
  if (o.a > 3.0) return { cls: 'C', conf: 0.25, basis: 'No spectra – outer-belt statistics', evidence: 'assumed' };
  if (o.a > 2.6) return { cls: 'C', conf: 0.2, basis: 'No spectra – mid-belt statistics', evidence: 'assumed' };
  return { cls: 'S', conf: 0.25, basis: 'No spectra – inner/NEO statistics', evidence: 'assumed' };
}

// ---------- delta-v (patched conic, Earth orbit = 1 AU circular) ----------
const VE = 29.78, D2R = Math.PI / 180;
function deltaV(a, e, incDeg) {
  const i = incDeg * D2R, q = a * (1 - e), Q = a * (1 + e);
  let vinf, dvArr, at;
  if (q <= 1 && Q >= 1) {           // orbit crosses 1 AU
    const v2 = 2 - 1 / a, vt = Math.sqrt(a * (1 - e * e)), vr = Math.sqrt(Math.max(0, v2 - vt * vt));
    vinf = Math.sqrt(Math.max(0, vr * vr + vt * vt + 1 - 2 * vt * Math.cos(i))) * VE;
    dvArr = 0.5 + 0.12 * vinf;       // phasing / matching margin
    at = a;
  } else {
    const r2 = q > 1 ? q : Q;        // reach nearest apsis
    at = (1 + r2) / 2;
    const v1 = Math.sqrt(2 - 1 / at);
    vinf = Math.abs(v1 - 1) * VE;
    const vt2 = Math.sqrt(2 / r2 - 1 / at), va = Math.sqrt(2 / r2 - 1 / a);
    dvArr = Math.sqrt(vt2 * vt2 + va * va - 2 * vt2 * va * Math.cos(i)) * VE;
  }
  const leo = depLEO(vinf);
  const moon = depMoon(vinf);
  const transferYr = Math.min(8, Math.max(0.25, 0.5 * Math.pow(at, 1.5)));
  // return: leave the asteroid (≈ arrival burn, +0.3 margin) and, if Earth arrival is too fast for a 12 km/s entry, brake
  const ret = dvArr + 0.3 + Math.max(0, entrySpeed(vinf) - 12);
  // to the depot instead: no atmosphere to slow down in – brake at perigee and match L1 (see capL1)
  const retDepot = dvArr + 0.3 + capL1(vinf);
  // a reused ship starts later trips at the depot: leaving L1 mirrors arriving there
  return { vinf, dvArr, leo, moon, ret, retDepot, fromL1: capL1(vinf), transferYr, src: 'estimate' };
}

// NASA NHATS: round trip from a 400 km LEO, >=8 day stay, <=450 days, Earth return by
// atmospheric entry. Rescale our Δv split so its total matches NASA's optimised value.
export function applyNhats(o, n) {
  const d = o.dv, est = d.leo + d.dvArr + d.ret, k = n.dv / est, lm = d.leo - d.moon;
  d.leo *= k; d.dvArr *= k; d.ret *= k; d.retDepot *= k; d.fromL1 *= k; d.moon = Math.max(0.5, d.leo - lm);
  d.transferYr = Math.max(30, (n.dur - 8) / 2) / 365.25;
  d.src = 'nhats'; d.nhats = n;
}

export function prepare(row, F) {
  const o = {}; F.forEach((k, j) => o[k] = row[j]);
  const c = classify(o);
  const C = CLASSES[c.cls];
  const albedo = o.albedo ?? C.albedo;
  const dEst = o.diameter == null;
  const D = o.diameter ?? (o.H != null ? 1329 / Math.sqrt(albedo) * Math.pow(10, -o.H / 5) : (o.comet ? 2 : 0.1));
  const mass = C.density * Math.PI / 6 * Math.pow(D * 1000, 3); // kg
  const dv = deltaV(o.a, o.e, o.i);
  return { ...o, ...c, D, dEst, mass, dv, q: o.a * (1 - o.e), Q: o.a * (1 + o.e) };
}

// ---------- Economics ----------
// One reusable spacecraft per asteroid. Each trip it brings back up to `returnCap` tonnes:
//  • metals → Earth in a heat-shielded capsule, sold at market prices, or
//  • water  → a fuel depot at Earth–Moon L1, priced 20% below launching the same water there from Earth –
//    buyers' alternative; no such market exists yet. A Moon base makes launches cheap, but its own water is
//    assumed to fuel the base only, not to be sold at the depot.
// Return fuel is made from asteroid water when there is enough. The ship flies until it is lost
// (`risk` per trip) or reaches `trips`; if the first visit finds no water for the fuel home, the venture ends.
export const DEFAULTS = {
  base: 'earth', costEarth: 500, moonPct: 10, dryMass: 25, buildCost: 1000, trips: 10, opsCost: 10,
  isp: 380, returnCap: 400, stayMonths: 9, risk: 5, launchMode: 'best',
};
const LEO_TO_L1 = 3.77;                          // km/s from low Earth orbit to the Earth–Moon L1 depot
const WATER_DISCOUNT = 0.2;               // asteroid water sells this much below the launch alternative
const TANK = 0.10;                                // fuel-tank mass per kg of return fuel (hydrogen–oxygen stages)
const SHIELD = 0.15;                              // heat-shield capsule mass per kg of metal cargo
const RECOVERY = 0.6;                      // share of each material actually extracted
const ORE = 50000;                                // t of rock one ship can dig and process per stay (~185 t/day)
const G0 = 9.80665;
const ve = S => Math.max(50, S.isp) * G0 / 1000;   // floor keeps half-typed inputs finite
const perKgLaunch = S => S.base === 'moon' ? S.costEarth * S.moonPct / 100 : S.costEarth;
export function waterPrice(S) {
  return S.costEarth * Math.exp(LEO_TO_L1 / ve(S)) * (1 - WATER_DISCOUNT);
}

function route(o, S, prices, to) {
  const C = CLASSES[o.cls], v = ve(S), launchKg = perKgLaunch(S);
  const rock = Math.min(ORE * 1000, o.mass * 0.5);            // rock processed per stay (kg)
  const items = ORDER.filter(k => C.g[k]).map(k => {
    const sells = to === 'depot' ? k === 'water' : k !== 'water';
    return {
      k, grade: C.g[k], chance: o.evidence === 'sample' ? 0.97     // visited or sampled: composition is known
        : Math.min(0.97, C.p[MATERIALS[k].group] * (0.4 + 0.6 * o.conf)),
      kg: rock * C.g[k] * RECOVERY, price: sells ? (k === 'water' ? waterPrice(S) : prices[k] || 0) : 0,
    };
  });
  const dvRet = to === 'depot' ? o.dv.retDepot : o.dv.ret;
  const dvOut = (S.base === 'moon' ? o.dv.moon : o.dv.leo) + o.dv.dvArr, mrOut = Math.exp(dvOut / v) - 1;
  const dry = S.dryMass * 1000, shieldK = to === 'earth' ? SHIELD : 0;
  // Return fuel per kg of ship + cargo, including the tanks that hold it (they need fuel too).
  const mr0 = Math.exp(dvRet / v) - 1, mrRet = mr0 / Math.max(0.1, 1 - TANK * mr0);
  // Fuel home from asteroid water if the rock holds enough to bring at least the empty ship back;
  // at the depot only what is left after fuelling the trip home is sold.
  const w = items.find(i => i.k === 'water');
  const useIsru = !!w && C.g.water > 0.02 && w.kg >= dry * mrRet;
  if (useIsru && to === 'depot') w.kg = (w.kg - dry * mrRet) / (1 + mrRet);
  // Only carry what is worth more than its heat shield and (Earth-launched) fuel – iron stays behind.
  const carry = (shieldK + (useIsru ? 0 : (1 + shieldK) * mrRet)) * (1 + mrOut) * launchKg;
  let cap = S.returnCap * 1000, revenue = 0;
  for (const it of [...items].sort((a, b) => b.price * b.chance - a.price * a.chance)) {
    it.taken = it.price * it.chance > carry ? Math.min(it.kg, cap) : 0;
    cap -= it.taken;
    it.value = it.taken * it.price * it.chance;
    revenue += it.value;
  }
  const payload = S.returnCap * 1000 - cap, shield = payload * shieldK;
  const propRet = (dry + payload + shield) * mrRet, tank = TANK * propRet;
  const launchedRet = useIsru ? 0 : propRet;
  const outMass = dry + tank + shield + launchedRet;              // tanks fly out every trip (outbound fuel uses them too)
  const propOut = outMass * mrOut;
  const years = 2 * o.dv.transferYr + S.stayMonths / 12;

  // Campaign: the ship flies until it is lost (risk per trip) or reaches `trips`.
  const r = Math.min(0.99, Math.max(0, S.risk / 100)), N = Math.max(1, Math.round(S.trips || 1));
  const flights = r > 0 ? (1 - Math.pow(1 - r, N)) / r : N;     // expected trips flown
  // First trip leaves from low Earth (or lunar) orbit; a ship that sold water at the depot starts the next
  // ones there, refuelled with its own water (worth the depot price) – unless launching fuel is cheaper.
  const launchMass = dry + tank + shield + launchedRet + propOut;
  const first = launchMass * launchKg;
  const later = (shield + launchedRet + propOut) * launchKg;
  const fromDepot = to === 'depot' ? outMass * (Math.exp((o.dv.fromL1 + o.dv.dvArr) / v) - 1) * waterPrice(S) + (shield + launchedRet) * launchKg : Infinity;
  const tripCost = (first - (dry + tank) * launchKg) + S.opsCost * 1e6 * years;   // per trip, ship itself excluded
  const laterCost = Math.min(later, fromDepot) + S.opsCost * 1e6 * years;
  // If the fuel home must come from water, the first visit shows whether it is there (chance q).
  const q = useIsru ? w.chance : 1;
  const V = revenue - (useIsru && w.value ? w.value * (1 - 1 / w.chance) : 0);   // per successful trip, water known to be there
  const shipCost = S.buildCost * 1e6 + (dry + tank) * launchKg;
  const run = q * (tripCost + (flights - 1) * laterCost) + (1 - q) * tripCost;
  const income = q * (1 - r) * flights * V;
  const trips = q * flights + (1 - q);                          // expected trips actually flown
  const profit = (income - run - shipCost) / trips;
  const expRevenue = income / trips, costFixed = shipCost / trips, costLaunch = (run / trips) - S.opsCost * 1e6 * years;
  const cost = expRevenue - profit;
  return {
    to, items, revenue, expRevenue, cost, costLaunch, costFixed, profit, roi: profit / cost,
    launchMass, propOut, propRet, tank, useIsru, payload, shield, dvOut, dvRet, years, trips, flights, q, r, N,
  };
}
export function evaluate(o, S, prices) {
  const a = route(o, S, prices, 'earth'), b = route(o, S, prices, 'depot');
  return b.revenue > 0 && b.profit > a.profit ? b : a;
}

export function assignTiers(objs, extra = []) {
  // Tiers are percentiles of the asteroid population; optional layers (comets)
  // are slotted in by profit so toggling them never re-ranks the asteroids. Tiers rank how close an
  // asteroid comes to paying off – at the default settings even Mythic ones may still lose money.
  const sorted = [...objs].sort((a, b) => b.ev.profit - a.ev.profit);
  const n = sorted.length;
  const floor = {};
  sorted.forEach((o, r) => {
    const f = (r + 1) / n;
    o.tier = TIERS.find(t => f <= t.top);
    o.rank = r + 1;
    floor[o.tier.key] = o.ev.profit;
  });
  for (const o of extra) {
    o.tier = TIERS.find(t => floor[t.key] !== undefined && o.ev.profit >= floor[t.key]) || TIERS[TIERS.length - 1];
    let lo = 0, hi = n;  // rank = position among asteroids
    while (lo < hi) { const m = (lo + hi) >> 1; sorted[m].ev.profit > o.ev.profit ? lo = m + 1 : hi = m; }
    o.rank = lo + 1;
  }
  return [...sorted, ...extra].sort((a, b) => b.ev.profit - a.ev.profit);
}
