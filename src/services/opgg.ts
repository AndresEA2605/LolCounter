import type { Lane } from '../types/lol';

export interface OpggCounterCandidate {
  slug: string;
  name: string;
  winRate: number | null;
  games: number | null;
}

export interface OpggCounterData {
  championSlug: string;
  lane: Lane | 'ALL';
  patch: string | null;
  candidates: OpggCounterCandidate[];
  sourceUrl: string;
  fetchedAt: number;
}

export interface OpggBuildData {
  championSlug: string;
  lane: Lane;
  itemIds: string[];
  itemNames: string[];
  coreBuilds: OpggCoreBuild[];
  starterItemIds: string[];
  bootItemIds: string[];
  sourceUrl: string;
  fetchedAt: number;
}

export interface OpggCoreBuild {
  itemIds: string[];
  pickRate: number | null;
  winRate: number | null;
  games: number | null;
}

export interface OpggTierEntry {
  rank: number;
  championSlug: string;
  championName: string;
  winRate: number | null;
  pickRate: number | null;
  banRate: number | null;
}

export interface OpggTierData {
  lane: Lane | 'ALL';
  entries: OpggTierEntry[];
  sourceUrl: string;
  fetchedAt: number;
}

const CACHE_PREFIX = 'lol_counter_opgg_v1_';
const CACHE_TTL_MS = 1000 * 60 * 60 * 6;
const BUILD_CACHE_TTL_MS = 1000 * 60 * 15;
const TIER_CACHE_TTL_MS = 1000 * 60 * 15;
const NEGATIVE_TTL_MS = 1000 * 60 * 3; // no martillear OP.GG si acaba de fallar
const REQUEST_TIMEOUT_MS = 12_000;

export function championToOpggSlug(value: string): string {
  const map: Record<string, string> = {
    monkeyking: 'wukong',
    ksante: 'ksante',
  };
  const slug = value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
  return map[slug] ?? slug;
}

function laneToOpgg(lane: Lane | 'ALL'): string {
  if (lane === 'ADC') return 'adc';
  if (lane === 'SUPPORT') return 'support';
  if (lane === 'ALL') return 'mid';
  return lane.toLowerCase();
}

/** Un filtro explícito del usuario prevalece sobre la línea principal sugerida. */
export function resolveOpggLane(
  laneFilter: Lane | 'ALL',
  suggestedLanes: Lane[],
): Lane | 'ALL' {
  if (laneFilter !== 'ALL') return laneFilter;
  return suggestedLanes[0] ?? 'MID';
}

export function buildOpggMatchupUrl(
  myNameEn: string,
  enemyNameEn: string | null | undefined,
  lane: Lane | 'ALL',
): string {
  const mySlug = championToOpggSlug(myNameEn);
  const opggLane = laneToOpgg(lane);
  if (!enemyNameEn) {
    return `https://www.op.gg/lol/champions/${mySlug}/build/${opggLane}?region=global&type=ranked`;
  }
  const enemySlug = championToOpggSlug(enemyNameEn);
  return `https://www.op.gg/lol/champions/${mySlug}/counters/${opggLane}?region=global&type=ranked&target_champion=${enemySlug}`;
}

function readCache<T>(key: string, ttlMs = CACHE_TTL_MS): T | null {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; data: T };
    if (Date.now() - parsed.ts > ttlMs) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function stripHtml(value: string): string {
  return value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function parsePercent(cellHtml: string | undefined): number | null {
  if (!cellHtml) return null;
  const match = stripHtml(cellHtml).match(/(\d{1,2}(?:\.\d+)?)\s*%/);
  if (!match) return null;
  const value = Number(match[1]);
  return Number.isFinite(value) && value >= 0 && value <= 100 ? value : null;
}

export function parseOpggTierHtml(html: string): OpggTierEntry[] {
  const entries: OpggTierEntry[] = [];
  const seen = new Set<string>();
  const rows = html.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi);

  for (const rowMatch of rows) {
    const row = rowMatch[1];
    const championMatch = row.match(
      /href=["']\/lol\/champions\/([^/"'?]+)\/build(?:\/[^"']*)?["']/i,
    );
    if (!championMatch) continue;
    const championSlug = championMatch[1].toLowerCase();
    if (seen.has(championSlug)) continue;

    const cells = [...row.matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => cell[1]);
    if (cells.length < 6) continue;
    const rankText = stripHtml(cells[0]).match(/^\d+/)?.[0];
    const rank = Number(rankText);
    const nameMatch = row.match(/<strong\b[^>]*>([\s\S]*?)<\/strong>/i);
    const championName = nameMatch ? stripHtml(nameMatch[1]) : '';
    if (!Number.isInteger(rank) || rank < 1 || !championName) continue;

    entries.push({
      rank,
      championSlug,
      championName,
      winRate: parsePercent(cells[4]),
      pickRate: parsePercent(cells[5]),
      banRate: parsePercent(cells[6]),
    });
    seen.add(championSlug);
  }

  return entries.sort((a, b) => a.rank - b.rank);
}

function buildOpggTierUrl(lane: Lane | 'ALL'): string {
  const params = new URLSearchParams({
    region: 'global',
    tier: 'all',
    type: 'ranked',
  });
  if (lane !== 'ALL') params.set('position', laneToOpgg(lane));
  return `https://op.gg/lol/champions?${params.toString()}`;
}

export async function fetchOpggTierList(lane: Lane | 'ALL'): Promise<OpggTierData> {
  const lanePath = lane === 'ALL' ? 'all' : laneToOpgg(lane);
  // Keep the population filter in the key so old Emerald+ rankings cannot be
  // shown as the all-ranks list after changing the source.
  const cacheKey = `tier:all-ranks:${lanePath}`;
  const cached = readCache<OpggTierData>(cacheKey, TIER_CACHE_TTL_MS);
  if (cached) return cached;
  if (readNegativeCache(cacheKey)) throw new Error('OP.GG no disponible (reintentando en unos minutos)');

  const sourceUrl = buildOpggTierUrl(lane);
  let html: string;
  try {
    html = await fetchOpggHtml(`/api/opgg/tier/${lanePath}`);
  } catch (error) {
    writeNegativeCache(cacheKey);
    throw error;
  }

  const entries = parseOpggTierHtml(html);
  if (entries.length < 10) {
    writeNegativeCache(cacheKey);
    throw new Error('OP.GG no devolvió una tabla de posiciones completa');
  }
  clearNegativeCache(cacheKey);
  const data: OpggTierData = { lane, entries, sourceUrl, fetchedAt: Date.now() };
  writeCache(cacheKey, data);
  return data;
}

function writeCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Ignore storage quota errors
  }
}

/** Recuerda un fallo reciente para no repetir la petición en cada render/click. */
function readNegativeCache(key: string): boolean {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}neg_${key}`);
    if (!raw) return false;
    return Date.now() - Number(raw) < NEGATIVE_TTL_MS;
  } catch {
    return false;
  }
}

function writeNegativeCache(key: string): void {
  try {
    localStorage.setItem(`${CACHE_PREFIX}neg_${key}`, String(Date.now()));
  } catch {
    // Ignore storage quota errors
  }
}

function clearNegativeCache(key: string): void {
  try {
    localStorage.removeItem(`${CACHE_PREFIX}neg_${key}`);
  } catch {
    // Ignore storage quota errors
  }
}

/** Lanza ya con timeout para que un OP.GG colgado no deje el spinner eterno. */
async function fetchOpggHtml(path: string): Promise<string> {
  const response = await fetch(path, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) });
  if (!response.ok) throw new Error(`OP.GG no disponible (${response.status})`);
  const html = await response.text();
  // En producción el proxy de desarrollo no existe y el SPA devuelve su propio
  // HTML con 200: sin esta comprobación devolveríamos una lista vacía fingiendo
  // que "no hay counters".
  if (!/op\.gg|__NEXT_DATA__|lol\/champions/i.test(html)) {
    throw new Error('OP.GG no disponible en este entorno');
  }
  return html;
}

export async function fetchOpggCounters(
  enemyNameEn: string,
  lane: Lane | 'ALL',
): Promise<OpggCounterData> {
  const championSlug = championToOpggSlug(enemyNameEn);
  const opggLane = laneToOpgg(lane);
  const cacheKey = `counters:${championSlug}:${opggLane}`;
  const cached = readCache<OpggCounterData>(cacheKey);
  if (cached) return cached;
  if (readNegativeCache(cacheKey)) {
    throw new Error('OP.GG no disponible (reintentando en unos minutos)');
  }

  const sourceUrl = `https://www.op.gg/lol/champions/${championSlug}/counters/${opggLane}?region=global&type=ranked&tier=emerald_plus`;
  let html: string;
  try {
    html = await fetchOpggHtml(`/api/opgg/counters/${championSlug}/${opggLane}`);
  } catch (err) {
    writeNegativeCache(cacheKey);
    throw err;
  }

  const candidates: OpggCounterCandidate[] = [];
  const anchorPattern = /\/lol\/champions\/([^/"'?]+)\/counters\/[^"'?\s]+/gi;
  let match: RegExpExecArray | null;
  while ((match = anchorPattern.exec(html)) !== null) {
    const slug = match[1];
    if (slug === championSlug) continue;
    if (candidates.some((candidate) => candidate.slug === slug)) continue;
    const nearby = html.slice(match.index, Math.min(html.length, match.index + 2200));
    const winMatch = nearby.match(/(\d{2}\.\d{1,2})%/);
    const gamesMatch = nearby.match(/([\d,]+)\s+games/i);
    candidates.push({
      slug,
      name: slug,
      winRate: winMatch ? Number(winMatch[1]) : null,
      games: gamesMatch ? Number(gamesMatch[1].replace(/,/g, '')) : null,
    });
  }

  const patchMatch = html.match(/champion\/(\d{2}\.\d+\.\d+)/i);
  // Una página sin ningún candidato no es "no hay counters": es un parseo roto.
  if (candidates.length === 0) {
    writeNegativeCache(cacheKey);
    throw new Error('OP.GG cambió su formato; sin datos fiables');
  }
  clearNegativeCache(cacheKey);
  const data: OpggCounterData = {
    championSlug,
    lane,
    patch: patchMatch?.[1] ?? null,
    candidates,
    sourceUrl,
    fetchedAt: Date.now(),
  };
  writeCache(cacheKey, data);
  return data;
}

export async function fetchOpggBuild(
  championNameEn: string,
  lane: Lane,
): Promise<OpggBuildData> {
  const championSlug = championToOpggSlug(championNameEn);
  const opggLane = laneToOpgg(lane);
  const cacheKey = `build:v2:${championSlug}:${opggLane}`;
  const cached = readCache<OpggBuildData>(cacheKey, BUILD_CACHE_TTL_MS);
  if (cached) return cached;
  if (readNegativeCache(cacheKey)) {
    throw new Error('OP.GG no disponible (reintentando en unos minutos)');
  }

  const sourceUrl = `https://www.op.gg/lol/champions/${championSlug}/build/${opggLane}?region=global&type=ranked&tier=emerald_plus`;
  let html: string;
  try {
    html = await fetchOpggHtml(`/api/opgg/build/${championSlug}/${opggLane}`);
  } catch (err) {
    writeNegativeCache(cacheKey);
    throw err;
  }

  const itemIds: string[] = [];
  const itemNames: string[] = [];
  const patterns = [
    /<img[^>]+alt="([^"]+)"[^>]+src="[^"]*\/item\/(\d+)\.png[^"]*"/gi,
    /<img[^>]+src="[^"]*\/item\/(\d+)\.png[^"]*"[^>]+alt="([^"]+)"/gi,
  ];
  for (const itemPattern of patterns) {
    let match: RegExpExecArray | null;
    while ((match = itemPattern.exec(html)) !== null) {
      const name = itemPattern === patterns[0] ? match[1] : match[2];
      const id = itemPattern === patterns[0] ? match[2] : match[1];
      if (itemIds.includes(id)) continue;
      itemIds.push(id);
      itemNames.push(name);
    }
  }

  if (itemIds.length === 0) {
    writeNegativeCache(cacheKey);
    throw new Error('OP.GG cambió su formato; sin datos fiables');
  }
  clearNegativeCache(cacheKey);

  const tables = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)].map((match) => match[1]);
  const coreBuildTable = tables.find((table) =>
    /<caption[^>]*>\s*Builds Table\s*<\/caption>/i.test(table) && /Core builds/i.test(table),
  );
  const coreBuilds: OpggCoreBuild[] = [];
  if (coreBuildTable) {
    for (const rowMatch of coreBuildTable.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)) {
      const cells = [...rowMatch[1].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map((cell) => cell[1]);
      if (cells.length < 3) continue;
      const rowItems = [...cells[0].matchAll(/\/item\/(\d+)\.png/gi)].map((match) => match[1]);
      const gamesMatch = stripHtml(cells[1]).match(/([\d,]+)\s+games?/i);
      const games = gamesMatch ? Number(gamesMatch[1].replace(/,/g, '')) : null;
      if (rowItems.length < 2 || !games) continue;
      coreBuilds.push({
        itemIds: [...new Set(rowItems)],
        pickRate: parsePercent(cells[1]),
        winRate: parsePercent(cells[2]),
        games,
      });
    }
  }

  const starterTable = tables.find((table) => /Starter items/i.test(table) && /Items Table/i.test(table));
  const bootTable = tables.find((table) => /<caption[^>]*>\s*Boots Table\s*<\/caption>/i.test(table));
  const itemIdsInTable = (table: string | undefined) => {
    if (!table) return [];
    const firstDataRow = table.match(/<tr\b[^>]*>([\s\S]*?)<\/tr>/i)?.[1];
    const firstCell = firstDataRow?.match(/<td\b[^>]*>([\s\S]*?)<\/td>/i)?.[1];
    return firstCell ? [...new Set([...firstCell.matchAll(/\/item\/(\d+)\.png/gi)].map((match) => match[1]))] : [];
  };

  const data: OpggBuildData = {
    championSlug,
    lane,
    itemIds,
    itemNames,
    coreBuilds,
    starterItemIds: itemIdsInTable(starterTable),
    bootItemIds: itemIdsInTable(bootTable),
    sourceUrl,
    fetchedAt: Date.now(),
  };
  writeCache(cacheKey, data);
  return data;
}
