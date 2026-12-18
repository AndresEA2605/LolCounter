export type Lane = 'TOP' | 'JUNGLE' | 'MID' | 'ADC' | 'SUPPORT';
export type BuildStyle = 'recommended' | 'defensive' | 'damage' | 'utility';
export type KaynForm = 'rhaast' | 'shadow-assassin';

export type ChampionTag =
  | 'Fighter'
  | 'Tank'
  | 'Mage'
  | 'Assassin'
  | 'Marksman'
  | 'Support';

export interface ChampionData {
  id: string;
  key: string;
  nameEs: string;
  nameEn: string;
  titleEs: string;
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
  imageUrl: string;
}

export interface ItemData {
  id: string;
  nameEs: string;
  nameEn: string;
  plaintextEs: string;
  goldTotal: number;
  purchasable: boolean;
  tags: string[];
  stats: Record<string, number>;
  into?: string[];
  from?: string[];
  maps: Record<string, boolean>;
  imageUrl: string;
}

export interface PatchDataset {
  version: string;
  fetchedAt: number;
  isOfflineFallback?: boolean;
  champions: ChampionData[];
  championsById: Record<string, ChampionData>;
  items: ItemData[];
  itemsById: Record<string, ItemData>;
}

export interface CounterPick {
  champion: ChampionData;
  tier: 'S+' | 'S' | 'A';
  lanes: Lane[];
  reasonEs: string;
  tipsEs: string[];
  source: 'curated' | 'meta-engine' | 'lane-fallback';
}

export interface TierListEntry {
  champion: ChampionData;
  tier: 'S+' | 'S' | 'A' | 'B';
  score: number;
  lanes: Lane[];
  roleSummary: string;
}

export interface LaneThreatProfile {
  score: number; // 0-100: how hard/dangerous it is to lane against this champion
  level: 'easy' | 'medium' | 'hard';
  labelEs: string;
  labelEn: string;
  powerSpikeEs: string;
  powerSpikeEn: string;
  goldenRuleEs: string;
  goldenRuleEn: string;
  avoidEs: string;
  avoidEn: string;
}

export interface BuildItemRecommendation {
  item: ItemData;
  category: 'boots' | 'anti-counter' | 'core' | 'situational';
  priority: number;
  reasonEs: string;
  /** Traducción nativa; si falta, la UI recurre a localizeText(reasonEs). */
  reasonEn?: string;
}

export interface OrderedBuildStep {
  stepNumber: number;
  stageEs: string;
  stageEn: string;
  item: ItemData;
  reasonEs: string;
  reasonEn: string;
  isMatchupSpecific?: boolean;
  /** Suma del coste total de los objetos listados hasta este paso; no descuenta componentes previos. */
  cumulativeGold: number;
}

export interface CounterBuildResult {
  myChampion: ChampionData;
  enemyChampion: ChampionData;
  enemyTeam: ChampionData[];
  teamDamageProfile: {
    adPct: number;
    apPct: number;
    tankCount: number;
    healCount: number;
    ccCount: number;
  };
  patch: string;
  matchupSummaryEs: string;
  matchupSummaryEn: string;
  threatTags: string[];
  boots: BuildItemRecommendation | null;
  antiCounterItems: BuildItemRecommendation[];
  coreItems: BuildItemRecommendation[];
  situationalItems: BuildItemRecommendation[];
  orderedBuild: OrderedBuildStep[];
  gameplanEs: {
    early: string;
    mid: string;
    late: string;
  };
  gameplanEn: {
    early: string;
    mid: string;
    late: string;
  };
}
