import type {
  ChampionData,
  ChampionTag,
  ItemData,
  PatchDataset,
} from '../types/lol';

const DDRAGON_BASE = 'https://ddragon.leagueoflegends.com';
const STORAGE_PREFIX = 'lol_counter_patch_v2_';
const LATEST_VERSION_KEY = 'lol_counter_latest_version_v2';
const VERSION_TTL_MS = 1000 * 60 * 60 * 4; // 4 hours
const REQUEST_TIMEOUT_MS = 15_000; // una red lenta no debe colgar el spinner
const VERSION_PROBE_MIN_INTERVAL_MS = 1000 * 60 * 5; // evita martillear versions.json en cada focus

interface RawChampionResponse {
  data: Record<
    string,
    {
      id: string;
      key: string;
      name: string;
      title: string;
      tags: ChampionTag[];
      info: {
        attack: number;
        defense: number;
        magic: number;
        difficulty: number;
      };
      stats: {
        hp: number;
        armor: number;
        spellblock: number;
        attackrange: number;
        movespeed: number;
      };
    }
  >;
}

interface RawItemResponse {
  data: Record<
    string,
    {
      name: string;
      plaintext?: string;
      inStore?: boolean;
      requiredChampion?: string;
      gold?: {
        total: number;
        purchasable: boolean;
      };
      tags?: string[];
      stats?: Record<string, number>;
      into?: string[];
      from?: string[];
      maps?: Record<string, boolean>;
    }
  >;
}

export function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase();
}

function readAnyCachedDataset(): PatchDataset | null {
  try {
    let newest: PatchDataset | null = null;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as PatchDataset;
      if (
        parsed?.version &&
        Array.isArray(parsed.champions) &&
        parsed.champions.length > 0 &&
        parsed.championsById &&
        Array.isArray(parsed.items) &&
        parsed.itemsById
      ) {
        if (!newest || parsed.fetchedAt > newest.fetchedAt) {
          newest = parsed;
        }
      }
    }
    return newest;
  } catch {
    return null;
  }
}

export async function fetchLatestVersion(force = false): Promise<string> {
  if (!force) {
    try {
      const cached = localStorage.getItem(LATEST_VERSION_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as { version: string; ts: number };
        if (Date.now() - parsed.ts < VERSION_TTL_MS && parsed.version) {
          return parsed.version;
        }
      }
    } catch {
      // Ignore storage parse errors
    }
  }

  const res = await fetch(`${DDRAGON_BASE}/api/versions.json`, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!res.ok) {
    throw new Error(`No se pudo consultar Data Dragon (${res.status})`);
  }
  const versions = (await res.json()) as string[];
  const latest = versions[0];
  if (!latest) {
    throw new Error('Lista de versiones de Data Dragon vacía');
  }

  try {
    localStorage.setItem(
      LATEST_VERSION_KEY,
      JSON.stringify({ version: latest, ts: Date.now() }),
    );
  } catch {
    // Ignore storage quota errors
  }
  return latest;
}

export async function loadPatchDataset(forceSync = false): Promise<PatchDataset> {
  try {
    const version = await fetchLatestVersion(forceSync);
    const cacheKey = `${STORAGE_PREFIX}${version}`;

    if (!forceSync) {
      try {
        const cached = localStorage.getItem(cacheKey);
        if (cached) {
          const parsed = JSON.parse(cached) as PatchDataset;
          if (
            parsed?.version === version &&
            Array.isArray(parsed.champions) &&
            parsed.champions.length > 0 &&
            parsed.championsById &&
            Array.isArray(parsed.items) &&
            parsed.itemsById
          ) {
            return { ...parsed, isOfflineFallback: false };
          }
        }
      } catch {
        // Ignore corrupted cache
      }
    }

    const [champEsRes, champEnRes, itemEsRes, itemEnRes] = await Promise.all([
      fetch(`${DDRAGON_BASE}/cdn/${version}/data/es_MX/champion.json`, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }),
      fetch(`${DDRAGON_BASE}/cdn/${version}/data/en_US/champion.json`, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }),
      fetch(`${DDRAGON_BASE}/cdn/${version}/data/es_MX/item.json`, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }),
      fetch(`${DDRAGON_BASE}/cdn/${version}/data/en_US/item.json`, { signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS) }),
    ]);

    if (!champEsRes.ok || !champEnRes.ok || !itemEsRes.ok || !itemEnRes.ok) {
      throw new Error(`Error al descargar datos del parche ${version}`);
    }

    const [champEsJson, champEnJson, itemEsJson, itemEnJson] = (await Promise.all([
      champEsRes.json(),
      champEnRes.json(),
      itemEsRes.json(),
      itemEnRes.json(),
    ])) as [RawChampionResponse, RawChampionResponse, RawItemResponse, RawItemResponse];

    const champions: ChampionData[] = Object.values(champEsJson.data)
      .map((c) => {
        const en = champEnJson.data[c.id];
        return {
          id: c.id,
          key: c.key,
          nameEs: c.name,
          nameEn: en?.name ?? c.name,
          titleEs: c.title,
          tags: c.tags,
          info: c.info,
          stats: c.stats,
          imageUrl: `${DDRAGON_BASE}/cdn/${version}/img/champion/${c.id}.png`,
        };
      })
      .sort((a, b) => a.nameEs.localeCompare(b.nameEs, 'es'));

    const championsById: Record<string, ChampionData> = {};
    for (const champ of champions) {
      championsById[champ.id] = champ;
    }

    const items: ItemData[] = Object.entries(itemEsJson.data)
      .filter(
        ([, item]) =>
          item.maps?.['11'] !== false &&
          item.gold?.purchasable !== false &&
          item.inStore !== false &&
          !item.requiredChampion,
      )
      .map(([id, item]) => {
        const en = itemEnJson.data[id];
        return {
          id,
          nameEs: item.name,
          nameEn: en?.name ?? item.name,
          plaintextEs: item.plaintext ?? '',
          goldTotal: item.gold?.total ?? 0,
          purchasable: item.gold?.purchasable ?? true,
          tags: item.tags ?? [],
          stats: item.stats ?? {},
          into: item.into,
          from: item.from,
          maps: item.maps ?? {},
          imageUrl: `${DDRAGON_BASE}/cdn/${version}/img/item/${id}.png`,
        };
      });

    const itemsById: Record<string, ItemData> = {};
    for (const item of items) {
      itemsById[item.id] = item;
    }

    const dataset: PatchDataset = {
      version,
      fetchedAt: Date.now(),
      isOfflineFallback: false,
      champions,
      championsById,
      items,
      itemsById,
    };

    try {
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key && key.startsWith(STORAGE_PREFIX) && key !== cacheKey) {
          localStorage.removeItem(key);
        }
      }
      localStorage.setItem(cacheKey, JSON.stringify(dataset));
    } catch {
      // Ignore quota exceeded
    }

    return dataset;
  } catch (err) {
    const fallback = readAnyCachedDataset();
    if (fallback) {
      return { ...fallback, isOfflineFallback: true };
    }
    throw err;
  }
}

let lastVersionProbeAt = 0;

export async function checkForNewPatch(
  currentVersion: string,
): Promise<PatchDataset | null> {
  const now = Date.now();
  if (now - lastVersionProbeAt < VERSION_PROBE_MIN_INTERVAL_MS) return null;
  lastVersionProbeAt = now;
  try {
    const latest = await fetchLatestVersion(true);
    if (latest && latest !== currentVersion) {
      return await loadPatchDataset(true);
    }
    return null;
  } catch {
    return null;
  }
}

