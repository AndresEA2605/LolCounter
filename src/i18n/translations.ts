import type { ChampionTag } from '../types/lol';

export type Lang = 'es' | 'en';

export const UI_TEXT = {
  es: {
    appSubtitle: '¿Cuál es el counter? · Meta actual',
    patch: 'Parche',
    cached: 'Caché',
    sync: 'Sincronizar',
    syncing: 'Actualizando',
    tabCounters: '¿Cuál es el counter?',
    tabCountersShort: 'Counters',
    tabBuild: 'En Partida (Counter Build)',
    tabBuildShort: 'En Partida',
    tabTierList: 'Tier List',
    loadingPatch: 'Sincronizando campeones y objetos del último parche de League of Legends...',
    retryConnection: 'Reintentar conexión',
    autoUpdatedToast: 'Nueva actualización detectada: sincronizado al parche',
    enemyInLaneLabel: 'Campeón enemigo en tu línea',
    enemyPlaceholder: 'Escribe el campeón rival (ej. Aatrox, Yasuo, Darius, Lux)...',
    usualLanes: 'Líneas habituales:',
    curatedPriority: 'Prioridad a matchups curados del parche',
    emptyCounterTitle: '¿Qué campeón te tocó en contra?',
    emptyCounterDesc:
      'Escribe o toca un campeón arriba para ver los mejores counters del parche {version}, su ventaja estimada y consejos clave para ganar la línea.',
    countersVs: 'Counters vs',
    laneAll: 'Todas',
    laneTop: 'Top',
    laneJungle: 'Jungla',
    laneMid: 'Mid',
    laneAdc: 'ADC',
    laneSupport: 'Soporte',
    curatedMatchup: 'Matchup clave',
    metaEngine: 'Motor meta',
    laneAdvantage: 'Ventaja estimada',
    viewCounterBuild: 'Ver Counter Build',
    inGameTitle: 'Build Counter en Partida',
    inGameSubtitle: 'Objetos óptimos del parche {version} para ganar tu enfrentamiento.',
    yourChampion: 'Tu campeón',
    yourChampPlaceholder: '¿Qué campeón elegiste?',
    enemyChampion: 'Campeón enemigo',
    enemyChampPlaceholder: '¿Contra quién juegas?',
    swapChampions: 'Intercambiar campeones',
    selectBothTitle: 'Arma tu enfrentamiento',
    selectBothDesc:
      'Elige tu campeón y añade de 1 a 5 rivales del equipo enemigo para calcular botas, ítems anti-counter y tu build óptima.',
    recommendedStrategy: 'Estrategia recomendada · Parche',
    antiCounterTitle: 'Prioridad Anti-Counter y Botas',
    antiCounterSub: 'Compra esto primero para neutralizar al rival',
    recommendedBoots: 'BOTAS RECOMENDADAS',
    keyAntiCounter: 'ÍTEM ANTI-COUNTER CLAVE',
    coreTitle: 'Core Build + Situacionales',
    coreSub: 'Objetos principales del parche',
    gameplanTitle: 'Plan de partida paso a paso',
    earlyGame: 'Early Game (Línea)',
    midGame: 'Mid Game (Objetivos)',
    lateGame: 'Late Game (Teamfights)',
    gold: 'oro',
    cumulativeGoldHint: 'Coste total de los objetos listados hasta este paso: {total} oro; no descuenta componentes ya comprados.',
    tierListTitle: 'Tier List del Parche',
    tierListSub:
      'Clasificación estimada por el motor local del parche {version} (meta curado + estadísticas base). No son win-rates medidos.',
    tierListDisclaimer:
      'Orden local · sin win-rates de Riot. Para stats reales usa los enlaces de OP.GG.',
    seeCounters: 'Ver Counters',
    useAsMine: 'Usar en Partida',
    noSearchMatch: 'No se encontró ningún campeón con "{query}".',
    changeChampion: 'Cambiar campeón',
    enemyProfile: 'Perfil del enemigo',
    moreDetails: 'Más detalles',
    lessDetails: 'Ocultar detalles',
    statHp: 'Vida',
    statArmor: 'Armadura',
    statMr: 'Res. Mágica',
    statRange: 'Rango',
    statSpeed: 'Vel. Mov.',
    enemyTeamLabel: 'Equipo Enemigo',
    laneLabel: 'Línea',
    clearLabel: 'Limpiar',
    enemyTeamEmpty: 'Añade primero a tu rival de línea',
    addEnemyTeammate: 'Añadir otro campeón enemigo',
    enemiesLeft: 'faltan',
    enemyTeamName: 'Equipo Enemigo',
    enemiesLabel: 'Enemigos',
    close: 'Cerrar',
    dataUpdated: 'Datos de',
    updatedAgo: 'actualizado {time}',
    offlineBadge: 'Sin conexión',
    offlineBanner:
      'Sin conexión a Riot Data Dragon: muestramos la caché del parche {version}.',
    syncFailedBanner:
      'No se pudo actualizar; sigues viendo el parche {version}. Reintentaremos solos.',
    opggUnavailable:
      'OP.GG no responde ahora mismo; la lista muestra el motor local del parche.',
    consultingOpgg: 'OP.GG consultado en {lane}',
    noCountersInLane:
      'No hay counters guardados para {champion} en {lane}. Prueba con otra línea o pulsa "Todas".',
    laneAdvantageHint:
      'Índice estimado por el motor (no es un win-rate medido)',
    sourceLabel: 'Fuente',
  },
  en: {
    appSubtitle: 'Who is the counter? · Current Meta',
    patch: 'Patch',
    cached: 'Cached',
    sync: 'Sync',
    syncing: 'Updating',
    tabCounters: 'Who is the counter?',
    tabCountersShort: 'Counters',
    tabBuild: 'In Game (Counter Build)',
    tabBuildShort: 'In Game',
    tabTierList: 'Tier List',
    loadingPatch: 'Syncing champions and items from the latest League of Legends patch...',
    retryConnection: 'Retry connection',
    autoUpdatedToast: 'New patch detected: automatically updated to',
    enemyInLaneLabel: 'Enemy champion in your lane',
    enemyPlaceholder: 'Type enemy champion (e.g. Aatrox, Yasuo, Darius, Lux)...',
    usualLanes: 'Usual lanes:',
    curatedPriority: 'Curated patch matchups prioritized',
    emptyCounterTitle: 'Who are you facing in lane?',
    emptyCounterDesc:
      'Type or tap a champion above to see the best counters for patch {version}, estimated lane advantage, and key laning tips.',
    countersVs: 'Counters vs',
    laneAll: 'All',
    laneTop: 'Top',
    laneJungle: 'Jungle',
    laneMid: 'Mid',
    laneAdc: 'ADC',
    laneSupport: 'Support',
    curatedMatchup: 'Key matchup',
    metaEngine: 'Meta engine',
    laneAdvantage: 'Estimated advantage',
    viewCounterBuild: 'View Counter Build',
    inGameTitle: 'In-Game Counter Build',
    inGameSubtitle: 'Optimal items for patch {version} to win your matchup.',
    yourChampion: 'Your champion',
    yourChampPlaceholder: 'Which champion did you pick?',
    enemyChampion: 'Enemy champion',
    enemyChampPlaceholder: 'Who are you facing?',
    swapChampions: 'Swap champions',
    selectBothTitle: 'Build your matchup',
    selectBothDesc:
      'Pick your champion and add 1 to 5 enemy champions to get optimal boots, anti-counter items, and core build.',
    recommendedStrategy: 'Recommended strategy · Patch',
    antiCounterTitle: 'Anti-Counter Priority & Boots',
    antiCounterSub: 'Buy these first to neutralize your opponent',
    recommendedBoots: 'RECOMMENDED BOOTS',
    keyAntiCounter: 'KEY ANTI-COUNTER ITEM',
    coreTitle: 'Core Build + Situational',
    coreSub: 'Main items from patch',
    gameplanTitle: 'Step-by-step Gameplan',
    earlyGame: 'Early Game (Laning)',
    midGame: 'Mid Game (Objectives)',
    lateGame: 'Late Game (Teamfights)',
    gold: 'gold',
    cumulativeGoldHint: 'Total cost of listed items up to this step: {total} gold; previously purchased components are not deducted.',
    tierListTitle: 'Patch Tier List',
    tierListSub:
      'Local engine estimate for patch {version} (curated meta + base stats). These are not measured win rates.',
    tierListDisclaimer:
      'Local ordering · no Riot win rates. Use the OP.GG links for real stats.',
    seeCounters: 'See Counters',
    useAsMine: 'Use in Match',
    noSearchMatch: 'No champion found matching "{query}".',
    changeChampion: 'Change champion',
    enemyProfile: 'Enemy profile',
    moreDetails: 'More details',
    lessDetails: 'Hide details',
    statHp: 'HP',
    statArmor: 'Armor',
    statMr: 'Magic Res.',
    statRange: 'Range',
    statSpeed: 'Move Spd',
    enemyTeamLabel: 'Enemy Team',
    laneLabel: 'Lane',
    clearLabel: 'Clear',
    enemyTeamEmpty: 'Add lane opponent first',
    addEnemyTeammate: 'Add enemy teammate',
    enemiesLeft: 'left',
    enemyTeamName: 'Enemy Team',
    enemiesLabel: 'Enemies',
    close: 'Close',
    dataUpdated: 'Data from',
    updatedAgo: 'updated {time}',
    offlineBadge: 'Offline',
    offlineBanner:
      'No connection to Riot Data Dragon: showing the cached patch {version} data.',
    syncFailedBanner:
      'Could not update; you are still viewing patch {version}. We will retry automatically.',
    opggUnavailable:
      'OP.GG is not responding right now; this list is powered by the local patch engine.',
    consultingOpgg: 'OP.GG queried for {lane}',
    noCountersInLane:
      'No saved counters for {champion} in {lane}. Try another lane or tap "All".',
    laneAdvantageHint:
      'Estimated by the engine (not a measured win rate)',
    sourceLabel: 'Source',
  },
} as const;

export function getUiText(lang: Lang | null | undefined) {
  return lang === 'en' ? UI_TEXT.en : UI_TEXT.es;
}

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

/** "hace 12 min" / "12 min ago" — usado para mostrar la frescura real de los datos. */
export function formatRelativeTime(ts: number, lang: Lang): string {
  const diff = Math.max(0, Date.now() - ts);
  const rtf = new Intl.RelativeTimeFormat(lang === 'en' ? 'en' : 'es', { numeric: 'auto' });
  if (diff < MINUTE) return lang === 'en' ? 'just now' : 'ahora mismo';
  if (diff < HOUR) return rtf.format(-Math.round(diff / MINUTE), 'minute');
  if (diff < DAY) return rtf.format(-Math.round(diff / HOUR), 'hour');
  return rtf.format(-Math.round(diff / DAY), 'day');
}

/** Rango de frescura para decidir cómo pintar el badge de datos. */
export function datasetFreshness(fetchedAt: number): 'fresh' | 'aging' | 'stale' {
  const age = Date.now() - fetchedAt;
  if (age < 6 * HOUR) return 'fresh';
  if (age < 3 * DAY) return 'aging';
  return 'stale';
}

const TAG_LABELS_ES: Record<ChampionTag, string> = {
  Fighter: 'Luchador',
  Tank: 'Tanque',
  Mage: 'Mago',
  Assassin: 'Asesino',
  Marksman: 'Tirador',
  Support: 'Soporte',
};

export function formatChampionTag(tag: ChampionTag, lang: Lang): string {
  return lang === 'en' ? tag : (TAG_LABELS_ES[tag] ?? tag);
}

export function formatChampionTags(
  tags: ChampionTag[],
  lang: Lang,
  separator = ' · ',
): string {
  return tags.map((tag) => formatChampionTag(tag, lang)).join(separator);
}
