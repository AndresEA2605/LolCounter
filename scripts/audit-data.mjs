#!/usr/bin/env node
/**
 * Auditoría de integridad: valida que el contenido hardcodeado exista en la
 * última versión publicada por Riot Data Dragon.
 *
 *   npm run audit:data
 *
 * Comprueba:
 *  1. Cobertura de CHAMPION_LANE_MAP (ningún campeón sin línea, ninguna clave muerta).
 *  2. Que todos los campeones citados en el conocimiento curado existan.
 *  3. Que todos los ids de ítems usados por el motor existan y sean comprables.
 *  4. Que los valores de línea sean válidos.
 *
 * Sale con código 1 si hay fallos (para CI).
 */
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const LANES = new Set(['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT']);

const read = (rel) => readFile(path.join(root, rel), 'utf8');
const errors = [];
const warnings = [];

// --- Fuentes de datos vivas -------------------------------------------------
const [versionsResponse, naRealmResponse, euwRealmResponse] = await Promise.all([
  fetch('https://ddragon.leagueoflegends.com/api/versions.json'),
  fetch('https://ddragon.leagueoflegends.com/realms/na.json'),
  fetch('https://ddragon.leagueoflegends.com/realms/euw.json'),
]);
const [versions, naRealm, euwRealm] = await Promise.all([
  versionsResponse.json(),
  naRealmResponse.json(),
  euwRealmResponse.json(),
]);
const patch = versions[0];
const champJson = await (
  await fetch(`https://ddragon.leagueoflegends.com/cdn/${patch}/data/en_US/champion.json`)
).json();
const [itemJsonEn, itemJsonEs] = await Promise.all(
  ['en_US', 'es_MX'].map(async (lang) =>
    (await fetch(`https://ddragon.leagueoflegends.com/cdn/${patch}/data/${lang}/item.json`)).json(),
  ),
);
const items = itemJsonEn.data;
const itemsEs = itemJsonEs.data;
// Los nombres de ítems usan apóstrofos tipográficos (’) en algunos casos:
// normalizamos para que la comparación no falle en falso.
const norm = (s) => s.toLowerCase().replace(/[’‘`´]/g, "'");

const championIds = new Set(Object.keys(champJson.data));
console.log(`Versión Data Dragon analizada: ${patch} (${championIds.size} campeones, ${Object.keys(items).length} ítems)`);
console.log(`Versiones realm: NA ${naRealm.v}; EUW ${euwRealm.v}`);
console.log('Esta auditoría valida integridad de datos, no el parche del cliente ni el meta estadístico.\n');

// --- 1. Cobertura del mapa de líneas ---------------------------------------
const knowledge = await read('src/data/matchupKnowledge.ts');
const mapStart = knowledge.indexOf('CHAMPION_LANE_MAP');
const mapEnd = knowledge.indexOf('export interface CuratedCounterEntry');
const mapBlock = knowledge.slice(mapStart, mapEnd);

const mapEntries = [...mapBlock.matchAll(/^\s{2}([A-Za-z]+):\s*\[([^\]]*)\]/gm)].map((m) => ({
  id: m[1],
  lanes: m[2].split(',').map((s) => s.trim().replace(/'/g, '')).filter(Boolean),
}));

const mapped = new Set(mapEntries.map((e) => e.id));
for (const id of championIds) {
  if (!mapped.has(id)) errors.push(`[mapa] Campeón sin línea asignada: ${id}`);
}
for (const e of mapEntries) {
  if (!championIds.has(e.id)) errors.push(`[mapa] Clave inexistente en ${patch}: ${e.id}`);
  if (e.lanes.length === 0) errors.push(`[mapa] ${e.id} sin líneas`);
  for (const l of e.lanes) {
    if (!LANES.has(l)) errors.push(`[mapa] ${e.id} tiene línea inválida: ${l}`);
  }
}
console.log(`Mapa de líneas: ${mapEntries.length}/${championIds.size} campeones cubiertos`);

// Overrides de campeón cuyo perfil curado prevalece sobre el mapa general.
const profilesStart = knowledge.indexOf('export const CHAMPION_PROFILES');
const profilesBlock = knowledge.slice(profilesStart);
const profilesWithLanes = [...profilesBlock.matchAll(/^  ([A-Za-z]+): \{([\s\S]*?)^  \},/gm)]
  .filter(([, , body]) => {
    const traitsIndex = body.indexOf('\n    traits:');
    const profileHeader = traitsIndex >= 0 ? body.slice(0, traitsIndex) : body;
    return /\blanes:\s*\[/.test(profileHeader);
  });
for (const [, id, body] of profilesWithLanes) {
  const lanesMatch = body.match(/\blanes:\s*\[([^\]]*)\]/);
  if (!lanesMatch) continue;
  if (!championIds.has(id)) errors.push(`[perfil] Campeón inexistente en ${patch}: ${id}`);
  const lanes = lanesMatch[1].split(',').map((s) => s.trim().replace(/'/g, '')).filter(Boolean);
  if (lanes.length === 0) errors.push(`[perfil] ${id} tiene una lista de líneas vacía`);
  for (const lane of lanes) {
    if (!LANES.has(lane)) errors.push(`[perfil] ${id} tiene línea inválida: ${lane}`);
  }
}
console.log(`Overrides de línea curados verificados: ${profilesWithLanes.length}`);

// --- 2. Campeones citados en el conocimiento curado ------------------------
const engine = await read('src/engine/counterEngine.ts');
const citedChampions = new Set();

// Contadores curados y entradas de tier: id: 'X'
for (const src of [knowledge, engine]) {
  for (const m of src.matchAll(/\bid:\s*'([A-Za-z]+)'/g)) citedChampions.add(m[1]);
}
// Campeones de las snapshots de meta global y por línea.
const metaStart = engine.indexOf('const META_BONUS_CHAMPS_ALL');
const metaEnd = engine.indexOf('const tierListCache', metaStart);
const metaBlock = engine.slice(metaStart, metaEnd);
for (const m of metaBlock.matchAll(/^[ \t]{2,4}([A-Za-z]+):\s*\d+,/gm)) {
  citedChampions.add(m[1]);
}

for (const id of citedChampions) {
  if (!championIds.has(id)) errors.push(`[conocimiento] Campeón inexistente en ${patch}: ${id}`);
}
console.log(`Campeones citados verificados: ${citedChampions.size}`);

// --- 3. Ítems usados por el motor ------------------------------------------
const usedItemIds = new Map(); // id -> primera aparición
const captureIds = (source, label) => {
  for (const m of source.matchAll(/findItem\(\s*dataset,\s*\[([^\]]*)\]/g)) {
    for (const id of m[1].matchAll(/'(\d+)'/g)) {
      if (!usedItemIds.has(id[1])) usedItemIds.set(id[1], label);
    }
  }
  for (const m of source.matchAll(/\bids:\s*\[([^\]]*)\]/g)) {
    for (const id of m[1].matchAll(/'(\d+)'/g)) {
      if (!usedItemIds.has(id[1])) usedItemIds.set(id[1], label);
    }
  }
};
captureIds(engine, 'motor de builds');

for (const [id, label] of usedItemIds) {
  const item = items[id];
  if (!item) {
    errors.push(`[ítems] ${label}: id ${id} ya no existe en ${patch}`);
  } else if (item.gold?.purchasable === false || item.inStore === false) {
    errors.push(`[ítems] ${label}: id ${id} (${item.name}) no es comprable en ${patch}`);
  }
}
console.log(`Ítems del motor verificados: ${usedItemIds.size}`);

// --- 4. Términos de fallback por nombre ------------------------------------
// Si un término no matchea ningún ítem, esa rama de findItem nunca funciona.
const termLines = [...engine.matchAll(/terms:\s*\[([^\]]*)\]/g)];
for (const [, list] of termLines) {
  for (const t of list.matchAll(/'([^']+)'|"([^"]+)"/g)) {
    const term = norm(t[1] ?? t[2]);
    const hit =
      Object.values(items).some((it) => norm(it.name ?? '').includes(term)) ||
      Object.values(itemsEs).some((it) => norm(it.name ?? '').includes(term));
    if (!hit) {
      warnings.push(`[ítems] Término de fallback sin coincidencia: "${term}"`);
    }
  }
}
console.log(`Términos de fallback auditados: ${termLines.length} listas`);

// --- Resultado -------------------------------------------------------------
if (warnings.length > 0) {
  console.log(`\nAvisos (${warnings.length}):`);
  for (const w of warnings) console.log(`  ⚠ ${w}`);
}
if (errors.length > 0) {
  console.log(`\nERRORES (${errors.length}):`);
  for (const e of errors) console.log(`  ✗ ${e}`);
  process.exit(1);
}
console.log('\n✓ Auditoría de integridad de Data Dragon superada.');
