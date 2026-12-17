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
  sourceUrl: string;
  fetchedAt: number;
}

const CACHE_PREFIX = 'lol_counter_opgg_v1_';
const CACHE_TTL_MS = 1000 * 60 * 60 * 6;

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

function readCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(`${CACHE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { ts: number; data: T };
    if (Date.now() - parsed.ts > CACHE_TTL_MS) return null;
    return parsed.data;
  } catch {
    return null;
  }
}

function writeCache<T>(key: string, data: T): void {
  try {
    localStorage.setItem(`${CACHE_PREFIX}${key}`, JSON.stringify({ ts: Date.now(), data }));
  } catch {
    // Ignore storage quota errors
  }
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

  const sourceUrl = `https://www.op.gg/lol/champions/${championSlug}/counters/${opggLane}?region=global&type=ranked&tier=emerald_plus`;
  const response = await fetch(`/api/opgg/counters/${championSlug}/${opggLane}`);
  if (!response.ok) throw new Error(`OP.GG counters no disponibles (${response.status})`);
  const html = await response.text();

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
  const cacheKey = `build:${championSlug}:${opggLane}`;
  const cached = readCache<OpggBuildData>(cacheKey);
  if (cached) return cached;

  const sourceUrl = `https://www.op.gg/lol/champions/${championSlug}/build/${opggLane}?region=global&type=ranked&tier=emerald_plus`;
  const response = await fetch(`/api/opgg/build/${championSlug}/${opggLane}`);
  if (!response.ok) throw new Error(`OP.GG build no disponible (${response.status})`);
  const html = await response.text();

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

  const data: OpggBuildData = {
    championSlug,
    lane,
    itemIds,
    itemNames,
    sourceUrl,
    fetchedAt: Date.now(),
  };
  writeCache(cacheKey, data);
  return data;
}
