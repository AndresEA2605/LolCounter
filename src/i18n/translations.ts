import type { ChampionTag } from '../types/lol';

export type Lang = 'es' | 'en';

export const UI_TEXT = {
  es: {
    appSubtitle: 'Respuestas de línea · datos claros',
    patch: 'Parche',
    cached: 'Caché',
    sync: 'Sincronizar',
    syncing: 'Actualizando',
    tabCounters: 'Buscar respuesta',
    tabCountersShort: 'Buscar respuesta',
    tabBuild: 'Plan de objetos',
    tabBuildShort: 'Objetos',
    tabTierList: 'Explorar campeones',
    loadingPatch: 'Sincronizando los últimos datos publicados por Riot...',
    retryConnection: 'Reintentar conexión',
    autoUpdatedToast: 'Nueva actualización detectada: sincronizado al parche',
    enemyInLaneLabel: 'Campeón enemigo en tu línea',
    enemyPlaceholder: 'Escribe el campeón rival (ej. Aatrox, Yasuo, Darius, Lux)...',
    usualLanes: 'Líneas habituales:',
    curatedPriority: 'Cada ficha indica si el consejo es curado o heurístico.',
    emptyCounterTitle: '¿Qué campeón te tocó en contra?',
    emptyCounterDesc:
      'Elige al rival para ver opciones calculadas por el motor local y consejos de línea. La lista es orientativa, no un resultado de partidas.',
    countersVs: 'Opciones contra',
    laneAll: 'Todas',
    laneTop: 'Top',
    laneJungle: 'Jungla',
    laneMid: 'Mid',
    laneAdc: 'ADC',
    laneSupport: 'Soporte',
    curatedMatchup: 'Consejo de matchup curado',
    metaEngine: 'Heurística por perfil',
    laneFallback: 'Alternativa general por línea',
    laneAdvantage: 'Prioridad local',
    viewCounterBuild: 'Ver plan de objetos',
    inGameTitle: 'Plan de objetos para tu partida',
    inGameSubtitle: 'Recomendaciones con datos de Data Dragon {version}, ajustadas a los rivales que elijas.',
    yourChampion: 'Tu campeón',
    yourChampPlaceholder: '¿Qué campeón elegiste?',
    enemyChampion: 'Campeón enemigo',
    enemyChampPlaceholder: '¿Contra quién juegas?',
    swapChampions: 'Intercambiar campeones',
    selectBothTitle: 'Prepara tu plan de objetos',
    selectBothDesc:
      'Elige tu campeón y al menos un rival. Con un solo rival basta; puedes añadir más para ajustar el plan a todo el equipo.',
    recommendedStrategy: 'Estrategia orientativa · Datos',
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
    tierListTitle: 'Ranking orientativo',
    tierListLiveTitle: 'Meta estadístico · OP.GG',
    tierListSub:
      'Orden local basado en rasgos y una referencia estadística; no predice quién ganará. Datos de Data Dragon {version}.',
    tierListDisclaimer:
      'Estimación local, no una tier list medida. Consulta OP.GG para estadísticas de partidas.',
    tierSourceLink: 'Ver estadísticas por línea en OP.GG',
    tierListLiveSub: 'Clasificación de partidas clasificatorias en Global · todos los rangos · {lane}.',
    tierListLiveDisclaimer: 'Orden de OP.GG agrupado por percentiles. Los porcentajes de victoria y selección son observados, no una garantía.',
    tierListLiveUpdated: 'Datos consultados {time}',
    tierListFallbackStatus: 'OP.GG no respondió. Mostramos el ranking orientativo local.',
    tierListUnmappedStatus: 'No pudimos relacionar suficientes resultados de OP.GG con el catálogo local. Mostramos el orden orientativo.',
    tierListLoadingStatus: 'Consultando las estadísticas de OP.GG; mientras tanto ves el orden local.',
    winRateLabel: 'victorias',
    pickRateLabel: 'selección',
    patchDataLabel: 'DDragon',
    patchDataTitle: 'Versión de Data Dragon. Puede diferir de la versión del cliente de League of Legends.',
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
    enemyTeamEmpty: 'Elige al menos un rival para recibir recomendaciones. Añadir más es opcional.',
    addEnemyTeammate: 'Añadir otro rival (opcional)',
    enemiesLeft: 'faltan',
    enemyTeamName: 'Equipo Enemigo',
    enemiesLabel: 'Enemigos',
    close: 'Cerrar',
    dataUpdated: 'Datos de',
    updatedAgo: 'actualizado {time}',
    offlineBadge: 'Sin conexión',
    offlineBanner:
      'Sin conexión a Riot Data Dragon: mostramos los datos guardados ({version}).',
    syncFailedBanner:
      'No se pudo actualizar; sigues viendo los datos guardados ({version}). Reintentaremos solos.',
    opggUnavailable:
      'OP.GG no responde ahora mismo; mostramos recomendaciones locales, no estadísticas actuales.',
    consultingOpgg: 'OP.GG · Global Esmeralda+ · {lane}',
    noCountersInLane:
      'No hay opciones locales para {champion} en {lane}. Prueba otra línea o consulta las estadísticas externas.',
    laneAdvantageHint:
      'Estimación local; no es un porcentaje de victoria medido.',
    sourceLabel: 'Fuente',
  },
  en: {
    appSubtitle: 'Lane answers · clear data',
    patch: 'Patch',
    cached: 'Cached',
    sync: 'Sync',
    syncing: 'Updating',
    tabCounters: 'Find a response',
    tabCountersShort: 'Find a response',
    tabBuild: 'Item plan',
    tabBuildShort: 'Items',
    tabTierList: 'Explore champions',
    loadingPatch: 'Syncing the latest data published by Riot...',
    retryConnection: 'Retry connection',
    autoUpdatedToast: 'New patch detected: automatically updated to',
    enemyInLaneLabel: 'Enemy champion in your lane',
    enemyPlaceholder: 'Type enemy champion (e.g. Aatrox, Yasuo, Darius, Lux)...',
    usualLanes: 'Usual lanes:',
    curatedPriority: 'Each card marks curated or heuristic advice.',
    emptyCounterTitle: 'Who are you facing in lane?',
    emptyCounterDesc:
      'Choose an opponent to see options from the local engine and lane tips. The list is guidance, not match-result data.',
    countersVs: 'Options against',
    laneAll: 'All',
    laneTop: 'Top',
    laneJungle: 'Jungle',
    laneMid: 'Mid',
    laneAdc: 'ADC',
    laneSupport: 'Support',
    curatedMatchup: 'Curated matchup tip',
    metaEngine: 'Profile-based heuristic',
    laneFallback: 'General lane alternative',
    laneAdvantage: 'Local priority',
    viewCounterBuild: 'See item plan',
    inGameTitle: 'Item plan for your game',
    inGameSubtitle: 'Recommendations using Data Dragon {version}, tailored to the opponents you choose.',
    yourChampion: 'Your champion',
    yourChampPlaceholder: 'Which champion did you pick?',
    enemyChampion: 'Enemy champion',
    enemyChampPlaceholder: 'Who are you facing?',
    swapChampions: 'Swap champions',
    selectBothTitle: 'Plan your items',
    selectBothDesc:
      'Choose your champion and at least one opponent. One is enough; add more to tailor the plan to their whole team.',
    recommendedStrategy: 'Suggested plan · Data',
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
    tierListTitle: 'Local ranking guide',
    tierListLiveTitle: 'Ranked statistics · OP.GG',
    tierListSub:
      'Local ordering based on champion traits and a statistical reference; it does not predict who will win. Data Dragon {version}.',
    tierListDisclaimer:
      'Local estimate, not a measured tier list. Check OP.GG for match statistics.',
    tierSourceLink: 'View lane statistics on OP.GG',
    tierListLiveSub: 'Ranked match ranking · Global · all ranks · {lane}.',
    tierListLiveDisclaimer: 'OP.GG ordering grouped by percentile. Win and pick percentages are observed, not a guarantee.',
    tierListLiveUpdated: 'Data checked {time}',
    tierListFallbackStatus: 'OP.GG did not respond. Showing the local ranking guide.',
    tierListUnmappedStatus: 'We could not match enough OP.GG results to the local champion catalog. Showing the local ordering.',
    tierListLoadingStatus: 'Checking OP.GG statistics; the local ordering is shown meanwhile.',
    winRateLabel: 'win',
    pickRateLabel: 'pick',
    patchDataLabel: 'DDragon',
    patchDataTitle: 'Data Dragon version. It may differ from the League of Legends client version.',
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
    enemyTeamEmpty: 'Choose at least one opponent to get recommendations. Adding more is optional.',
    addEnemyTeammate: 'Add another opponent (optional)',
    enemiesLeft: 'left',
    enemyTeamName: 'Enemy Team',
    enemiesLabel: 'Enemies',
    close: 'Close',
    dataUpdated: 'Data from',
    updatedAgo: 'updated {time}',
    offlineBadge: 'Offline',
    offlineBanner:
      'No connection to Riot Data Dragon: showing saved data ({version}).',
    syncFailedBanner:
      'Could not update; you are still viewing saved data ({version}). We will retry automatically.',
    opggUnavailable:
      'OP.GG is not responding; these are local recommendations, not current statistics.',
    consultingOpgg: 'OP.GG · Global Emerald+ · {lane}',
    noCountersInLane:
      'No local options for {champion} in {lane}. Try another lane or check external statistics.',
    laneAdvantageHint:
      'Local estimate; this is not a measured win rate.',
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
