import { CHAMPION_LANE_MAP, CHAMPION_PROFILES, type ChampTrait } from '../data/matchupKnowledge';
import { formatChampionTags } from '../i18n/translations';
import type {
  BuildItemRecommendation,
  ChampionData,
  CounterBuildResult,
  CounterPick,
  ItemData,
  Lane,
  LaneThreatProfile,
  OrderedBuildStep,
  PatchDataset,
  TierListEntry,
} from '../types/lol';

export interface ChampionAnalysis {
  readonly lanes: readonly Lane[];
  readonly traits: readonly ChampTrait[];
  readonly threat: Readonly<LaneThreatProfile>;
}

// La identidad del objeto ChampionData separa snapshots distintos del mismo parche.
const championAnalysisCache = new WeakMap<ChampionData, ChampionAnalysis>();
const patchAnalysisCache = new WeakMap<PatchDataset, ReadonlyMap<string, ChampionAnalysis>>();

function getChampionAnalysis(champ: ChampionData): ChampionAnalysis {
  const cached = championAnalysisCache.get(champ);
  if (cached) return cached;

  const traits = Object.freeze(computeTraits(champ));
  const analysis: ChampionAnalysis = Object.freeze({
    lanes: Object.freeze(computeLanes(champ)),
    traits,
    threat: Object.freeze(computeLaneThreatProfile(champ, traits)),
  });
  championAnalysisCache.set(champ, analysis);
  return analysis;
}

/** Precarga un índice id -> análisis para todas las consultas del mismo parche. */
export function getPatchChampionAnalysis(
  dataset: PatchDataset,
): ReadonlyMap<string, ChampionAnalysis> {
  const cached = patchAnalysisCache.get(dataset);
  if (cached) return cached;

  const analysisById = new Map(
    dataset.champions.map((champ) => [champ.id, getChampionAnalysis(champ)]),
  );
  patchAnalysisCache.set(dataset, analysisById);
  return analysisById;
}

export function inferTraits(champ: ChampionData): ChampTrait[] {
  return [...getChampionAnalysis(champ).traits];
}

function computeTraits(champ: ChampionData): ChampTrait[] {
  const curated = CHAMPION_PROFILES[champ.id];
  if (curated) {
    return curated.traits;
  }

  const traits: ChampTrait[] = [];
  const tags = champ.tags;

  if (tags.includes('Tank') || champ.info.defense >= 7) {
    traits.push('tanky');
  }
  if (tags.includes('Mage')) {
    if (champ.info.magic >= 7) traits.push('burstAP');
    if (champ.stats.attackrange >= 500) traits.push('poke');
  }
  if (tags.includes('Assassin')) {
    traits.push('mobileDash');
    if (champ.info.magic >= champ.info.attack) {
      traits.push('burstAP');
    } else {
      traits.push('burstAD');
    }
  }
  if (tags.includes('Marksman')) {
    traits.push('autoAttacker', 'crit');
  }
  if (tags.includes('Fighter') && !traits.includes('burstAD')) {
    traits.push('burstAD');
  }
  if (tags.includes('Support')) {
    traits.push('ccHeavy', 'shielding');
  }

  return traits.length > 0 ? traits : ['burstAD'];
}

export function inferLanes(champ: ChampionData): Lane[] {
  return [...getChampionAnalysis(champ).lanes];
}

function computeLanes(champ: ChampionData): Lane[] {
  const curated = CHAMPION_PROFILES[champ.id]?.lanes;
  if (curated && curated.length > 0) return [...curated];

  // El mapa general cubre el parche; el heurístico queda como respaldo para
  // campeones nuevos hasta que se añadan al mapa o a un perfil curado.
  const mapped = CHAMPION_LANE_MAP[champ.id];
  if (mapped && mapped.length > 0) return [...mapped];

  const primary = champ.tags[0];
  const secondary = champ.tags[1];

  if (primary === 'Marksman') return ['ADC'];
  if (primary === 'Support') return ['SUPPORT'];
  if (primary === 'Mage') {
    return secondary === 'Support' ? ['MID', 'SUPPORT'] : ['MID'];
  }
  if (primary === 'Fighter') {
    return ['TOP', 'JUNGLE'];
  }
  if (primary === 'Tank') {
    return secondary === 'Support' ? ['SUPPORT', 'TOP'] : ['TOP', 'JUNGLE'];
  }
  if (primary === 'Assassin') {
    return secondary === 'Fighter' ? ['JUNGLE', 'MID'] : ['MID', 'JUNGLE'];
  }

  return ['MID'];
}

interface ArchetypeRule {
  check: (traits: ChampTrait[], enemy: ChampionData) => boolean;
  candidates: Array<{
    id: string;
    lanes: Lane[];
    reasonEs: string;
    tipsEs: string[];
  }>;
}

const ARCHETYPE_COUNTER_RULES: ArchetypeRule[] = [
  {
    check: (traits) => traits.includes('tanky'),
    candidates: [
      {
        id: 'Vayne',
        lanes: ['TOP', 'ADC'],
        reasonEs: 'Su W inflige daño verdadero porcentual a la vida máxima, derritiendo tanques.',
        tipsEs: ['Prioriza velocidad de ataque y Hoja del Rey Arruinado.', 'Guarda tu E para cortar su iniciación.'],
      },
      {
        id: 'Fiora',
        lanes: ['TOP'],
        reasonEs: 'Sus marcas vitales hacen daño verdadero porcentual y su W bloquea CC pesado.',
        tipsEs: ['Devuelve su habilidad principal de control con tu Réplica (W).', 'Presiona en líneas laterales (split-push).'],
      },
      {
        id: 'Gwen',
        lanes: ['TOP', 'JUNGLE'],
        reasonEs: 'Daño verdadero con Q, curación porcentual y R que atraviesa frontlines.',
        tipsEs: ['Carga 4 acumulaciones de Q antes de intercambiar.', 'Usa W para evitar daño de poke externo.'],
      },
      {
        id: 'Brand',
        lanes: ['MID', 'SUPPORT'],
        reasonEs: 'Su pasiva quema porcentaje de vida máxima y sinergiza con Tormento de Liandry.',
        tipsEs: ['Mantén distancia y aplica pasiva de 3 golpes en peleas grupales.'],
      },
    ],
  },
  {
    check: (traits) => traits.includes('mobileDash'),
    candidates: [
      {
        id: 'Poppy',
        lanes: ['TOP', 'JUNGLE', 'SUPPORT'],
        reasonEs: 'Su W (Presencia Inquebrantable) detiene desplazamientos en seco y los deja aturdidos.',
        tipsEs: ['Activa W justo cuando intente entrar con su dash.', 'Busca estamparlo contra muros con tu E.'],
      },
      {
        id: 'Vex',
        lanes: ['MID'],
        reasonEs: 'Cada desplazamiento enemigo aplica marca de Penumbra y recarga su Miedo.',
        tipsEs: ['Guarda tu W con Miedo para cortar su entrada en línea.'],
      },
      {
        id: 'Lissandra',
        lanes: ['MID'],
        reasonEs: 'Control de masas instantáneo (W y R) que frena a campeones muy móviles.',
        tipsEs: ['Usa R sobre el enemigo cuando salte hacia tu equipo.'],
      },
      {
        id: 'Pantheon',
        lanes: ['TOP', 'MID', 'SUPPORT'],
        reasonEs: 'Aturdimiento directo (W) imposible de esquivar aunque tenga mucha movilidad.',
        tipsEs: ['Castiga con W + Q potenciada y bloquea su contraataque con E.'],
      },
    ],
  },
  {
    check: (traits) => traits.includes('heavyHeal'),
    candidates: [
      {
        id: 'Kled',
        lanes: ['TOP'],
        reasonEs: 'Su Q aplica 60% de Heridas Graves integradas sin depender de ítems tempranos.',
        tipsEs: ['Engancha con E+Q y mantén la cuerda conectada para cortar su curación.'],
      },
      {
        id: 'Varus',
        lanes: ['ADC', 'MID'],
        reasonEs: 'Su E aplica Heridas Graves en área y tiene burst porcentual para rematar.',
        tipsEs: ['Tira E justo cuando quiera curarse en oleada o pelea.'],
      },
      {
        id: 'Cassiopeia',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Daño sostenido por segundo que supera curaciones prolongadas y castiga entradas.',
        tipsEs: ['Usa tu W (Miasma) para impedir que use habilidades de movilidad mientras se cura.'],
      },
    ],
  },
  {
    check: (traits) => traits.includes('poke') || traits.includes('burstAP'),
    candidates: [
      {
        id: 'Fizz',
        lanes: ['MID'],
        reasonEs: 'Esquiva skillshots clave con su E y castiga a magos inmóviles desde nivel 6.',
        tipsEs: ['Deja que empuje los primeros niveles y busca pelear a muerte al nivel 3 y 6.'],
      },
      {
        id: 'Kassadin',
        lanes: ['MID'],
        reasonEs: 'Su pasiva mitiga daño mágico y desde nivel 6 presiona sin parar a magos.',
        tipsEs: ['Juega con Segundo Aire y Escudo de Doran si tiene mucho poke.'],
      },
      {
        id: 'Naafiri',
        lanes: ['MID'],
        reasonEs: 'Sus perros bloquean skillshots y su W garantiza el engage a distancia.',
        tipsEs: ['Espera a que gaste su habilidad de CC antes de lanzarte con W.'],
      },
    ],
  },
  {
    check: (traits) => traits.includes('autoAttacker') || traits.includes('crit'),
    candidates: [
      {
        id: 'Malphite',
        lanes: ['TOP', 'MID', 'SUPPORT'],
        reasonEs: 'Escala con armadura y su E reduce drásticamente la velocidad de ataque rival.',
        tipsEs: ['Prioriza Corazón Helado o Malla de Espinas para anular su DPS.'],
      },
      {
        id: 'Rammus',
        lanes: ['JUNGLE'],
        reasonEs: 'Refleja el daño de ataques básicos rápidos con su W y Malla de Espinas.',
        tipsEs: ['Provoca al tirador con tu E cuando active su aumento de velocidad de ataque.'],
      },
      {
        id: 'Jax',
        lanes: ['TOP', 'JUNGLE'],
        reasonEs: 'Su E (Contraataque) esquiva el 100% de los ataques básicos durante 2 segundos.',
        tipsEs: ['Salta con Q y activa E para forzar su Destello o matarlo.'],
      },
    ],
  },
];

export function getCountersForChampion(
  enemy: ChampionData,
  dataset: PatchDataset,
  laneFilter?: Lane | 'ALL',
): CounterPick[] {
  const results: CounterPick[] = [];
  const seenIds = new Set<string>([enemy.id]);

  const curated = CHAMPION_PROFILES[enemy.id];
  if (curated) {
    for (const entry of curated.counters) {
      const champ = dataset.championsById[entry.id];
      if (!champ || seenIds.has(champ.id)) continue;
      if (laneFilter && laneFilter !== 'ALL' && !entry.lanes.includes(laneFilter)) {
        continue;
      }
      seenIds.add(champ.id);
      results.push({
        champion: champ,
        tier: entry.tier,
        lanes: entry.lanes,
        reasonEs: entry.reasonEs,
        tipsEs: entry.tipsEs,
        source: 'curated',
      });
    }
  }

  const enemyTraits = inferTraits(enemy);
  for (const rule of ARCHETYPE_COUNTER_RULES) {
    if (!rule.check(enemyTraits, enemy)) continue;
    for (const cand of rule.candidates) {
      const champ = dataset.championsById[cand.id];
      if (!champ || seenIds.has(champ.id)) continue;
      if (laneFilter && laneFilter !== 'ALL' && !cand.lanes.includes(laneFilter)) {
        continue;
      }
      seenIds.add(champ.id);
      results.push({
        champion: champ,
        tier: results.length < 2 ? 'S' : 'A',
        lanes: cand.lanes,
        reasonEs: cand.reasonEs,
        tipsEs: cand.tipsEs,
        source: 'meta-engine',
      });
      if (results.length >= 8) break;
    }
    if (results.length >= 8) break;
  }

  // Fill sparse matchups using the selected lane, or the enemy's usual lane
  // when the user asks for all lanes. This keeps unsupported profiles useful.
  const fallbackLane = laneFilter && laneFilter !== 'ALL' ? laneFilter : inferLanes(enemy)[0];
  if (results.length < 4 && fallbackLane) {
    const fallbackByLane: Record<Lane, string[]> = {
      TOP: ['Malphite', 'Fiora', 'Vayne', 'Garen', 'Jax'],
      JUNGLE: ['Poppy', 'Warwick', 'Rammus', 'Graves', 'Vi'],
      MID: ['Pantheon', 'Lissandra', 'Vex', 'Annie', 'Malzahar'],
      ADC: ['Caitlyn', 'Draven', 'Ashe', 'Sivir', 'Jhin'],
      SUPPORT: ['Morgana', 'Nautilus', 'Blitzcrank', 'Thresh', 'Lulu'],
    };
    for (const id of fallbackByLane[fallbackLane]) {
      const champ = dataset.championsById[id];
      if (!champ || seenIds.has(champ.id)) continue;
      seenIds.add(champ.id);
      results.push({
        champion: champ,
        tier: 'A',
        lanes: [fallbackLane],
        reasonEs: `Alternativa general de ${fallbackLane} contra un rival de perfil ${formatChampionTags(enemy.tags, 'es', ' / ')}. No es un counter estadístico confirmado.`,
        tipsEs: ['Controla la oleada y juega alrededor de tus tiempos de enfriamiento.'],
        source: 'lane-fallback',
      });
      if (results.length >= 6) break;
    }
  }

  return results.slice(0, 8);
}

type BuildClass =
  | 'AD_BRUISER'
  | 'AD_ASSASSIN'
  | 'CRIT_MARKSMAN'
  | 'AP_MAGE'
  | 'AP_ASSASSIN'
  | 'TANK'
  | 'ENCHANTER';

function classifyMyChampion(champ: ChampionData): BuildClass {
  const tags = champ.tags;
  const isAP = champ.info.magic > champ.info.attack;

  if (tags.includes('Marksman')) return 'CRIT_MARKSMAN';
  if (tags.includes('Support') && isAP && champ.info.defense < 6) return 'ENCHANTER';
  if (tags.includes('Tank') && !tags.includes('Fighter')) return 'TANK';
  if (tags.includes('Assassin')) return isAP ? 'AP_ASSASSIN' : 'AD_ASSASSIN';
  if (tags.includes('Mage')) return 'AP_MAGE';
  if (tags.includes('Fighter')) return isAP ? 'AP_MAGE' : 'AD_BRUISER';
  return isAP ? 'AP_MAGE' : 'AD_BRUISER';
}

function findItem(
  dataset: PatchDataset,
  preferredIds: string[],
  fallbackNameTerms: string[] = [],
  minGold = 1800,
): ItemData | null {
  for (const id of preferredIds) {
    const item = dataset.itemsById[id];
    // purchasable=false significa que Riot lo retiró de la tienda en este parche:
    // nunca recomendamos un ítem que el jugador no pueda comprar.
    if (item && item.goldTotal > 0 && item.purchasable) return item;
  }
  if (fallbackNameTerms.length > 0) {
    const lowerTerms = fallbackNameTerms.map((t) => t.toLowerCase());
    const matches = dataset.items.filter(
      (it) =>
        it.goldTotal >= minGold &&
        it.purchasable &&
        lowerTerms.some(
          (term) =>
            it.nameEn.toLowerCase().includes(term) ||
            it.nameEs.toLowerCase().includes(term),
        ),
    );
    const completed = matches.find((it) => !it.into || it.into.length === 0);
    if (completed) return completed;
    if (matches[0]) return matches[0];
  }
  return null;
}

export function getTeamCounterBuild(
  myChamp: ChampionData,
  enemies: ChampionData[],
  dataset: PatchDataset,
  lane: Lane = inferLanes(myChamp)[0] ?? 'MID',
): CounterBuildResult {
  const validEnemies = enemies.length > 0 ? enemies : [myChamp];
  const primaryEnemy = validEnemies[0];
  const myClass = classifyMyChampion(myChamp);

  let apWeight = 0;
  let adWeight = 0;
  let healCount = 0;
  let tankCount = 0;
  let critOrAACount = 0;
  let burstCount = 0;
  let ccCount = 0;

  for (const enemy of validEnemies) {
    const traits = inferTraits(enemy);
    const isAP = enemy.info.magic > enemy.info.attack || traits.includes('burstAP');
    if (isAP) apWeight += Math.max(1, enemy.info.magic);
    else adWeight += Math.max(1, enemy.info.attack);

    if (traits.includes('heavyHeal')) healCount += 1;
    if (traits.includes('tanky')) tankCount += 1;
    if (traits.includes('crit') || traits.includes('autoAttacker')) critOrAACount += 1;
    if (traits.includes('burstAP') || traits.includes('burstAD')) burstCount += 1;
    if (traits.includes('ccHeavy')) ccCount += 1;
  }

  const totalWeight = Math.max(1, apWeight + adWeight);
  const apPct = Math.round((apWeight / totalWeight) * 100);
  const adPct = 100 - apPct;

  const teamIsHeavyAP = apPct >= 55;
  const teamIsHeavyAD = adPct >= 58;
  const enemyIsHeavyHeal = healCount >= 1;
  const enemyIsTanky = tankCount >= 1;
  const enemyIsCritOrAA = critOrAACount >= 1;
  const enemyIsBurst = burstCount >= 1;
  const enemyHasHeavyCC = ccCount >= 1;

  const threatTags: string[] = [];
  if (validEnemies.length > 1) {
    threatTags.push(`${adPct}% AD / ${apPct}% AP`);
  } else if (teamIsHeavyAP) {
    threatTags.push('Daño Mágico (AP)');
  } else {
    threatTags.push('Daño Físico (AD)');
  }
  if (healCount > 0) threatTags.push(healCount > 1 ? `Curación Alta (x${healCount})` : 'Curación Alta');
  if (tankCount > 0) threatTags.push(tankCount > 1 ? `Tanques (x${tankCount})` : 'Tanque / Armadura');
  if (critOrAACount > 0) threatTags.push(critOrAACount > 1 ? `Crítico / AA (x${critOrAACount})` : 'Crítico / Vel. Ataque');
  if (burstCount > 0) threatTags.push('Burst / Explosivo');
  if (ccCount > 0) threatTags.push(ccCount > 1 ? `CC Pesado (x${ccCount})` : 'Control de Masas (CC)');

  const targetLabel =
    validEnemies.length > 1
      ? `el equipo enemigo (${validEnemies.map((e) => e.nameEs).join(', ')})`
      : primaryEnemy.nameEs;
  const targetLabelEn =
    validEnemies.length > 1
      ? `the enemy team (${validEnemies.map((e) => e.nameEn).join(', ')})`
      : primaryEnemy.nameEn;

  // 1. Boots selection
  let bootsRec: BuildItemRecommendation | null = null;
  if (teamIsHeavyAP || ccCount >= 2 || (validEnemies.length === 1 && enemyHasHeavyCC)) {
    const mercs = findItem(dataset, ['3111'], ["Mercury's Treads", 'Mercurio'], 900);
    if (mercs) {
      bootsRec = {
        item: mercs,
        category: 'boots',
        priority: 1,
        reasonEs: enemyHasHeavyCC
          ? `Tenacidad y resistencia mágica clave contra el CC y daño mágico de ${targetLabel}.`
          : `Mitiga el alto porcentaje de daño mágico (${apPct}% AP) de ${targetLabel}.`,
        reasonEn: enemyHasHeavyCC
          ? `Tenacity and magic resistance are key against ${targetLabelEn}'s CC and magic damage.`
          : `Mitigates ${targetLabelEn}'s high magic damage share (${apPct}% AP).`,
      };
    }
  } else if (
    myClass === 'AD_BRUISER' ||
    myClass === 'TANK' ||
    critOrAACount >= 2 ||
    teamIsHeavyAD
  ) {
    const steelcaps = findItem(dataset, ['3047'], ['Plated Steelcaps', 'Punteras de Acero'], 900);
    if (steelcaps) {
      bootsRec = {
        item: steelcaps,
        category: 'boots',
        priority: 1,
        reasonEs: `Reduce el daño de ataques básicos y presión física (${adPct}% AD) frente a ${targetLabel}.`,
        reasonEn: `Cuts basic attack damage and physical pressure (${adPct}% AD) against ${targetLabelEn}.`,
      };
    }
  }

  if (!bootsRec) {
    const fallbackBoots =
      myClass === 'AP_MAGE' || myClass === 'AP_ASSASSIN'
        ? findItem(dataset, ['3020'], ["Sorcerer's Shoes", 'Hechicero'], 900)
        : myClass === 'CRIT_MARKSMAN'
          ? findItem(dataset, ['3006'], ["Berserker's Greaves", 'Berserker'], 900)
          : findItem(dataset, ['3158'], ['Ionian Boots', 'Jonias'], 900);
    if (fallbackBoots) {
      bootsRec = {
        item: fallbackBoots,
        category: 'boots',
        priority: 1,
        reasonEs: 'Botas ofensivas estándar para maximizar tu ritmo de pelea.',
        reasonEn: 'Standard offensive boots to maximize your combat tempo.',
      };
    }
  }

  // 2. Anti-Counter Items (directly countering the enemy team)
  const antiCounterItems: BuildItemRecommendation[] = [];
  const usedIds = new Set<string>();

  const pushUnique = (
    list: BuildItemRecommendation[],
    item: ItemData | null,
    category: BuildItemRecommendation['category'],
    reasonEs: string,
    reasonEn?: string,
  ) => {
    if (!item || usedIds.has(item.id)) return;
    usedIds.add(item.id);
    list.push({ item, category, priority: list.length + 1, reasonEs, reasonEn });
  };

  if (enemyIsHeavyHeal) {
    if (myClass === 'TANK') {
      if (enemyIsCritOrAA) {
        pushUnique(
          antiCounterItems,
          findItem(dataset, ['3075', '3076'], ['Thornmail', 'Malla de Espinas', 'Bramble']),
          'anti-counter',
          `Aplica Heridas Graves cuando los atacantes rápidos de ${targetLabel} te peguen básicos.`,
          `Applies Grievous Wounds when ${targetLabelEn}'s fast attackers hit you with basic attacks.`,
        );
      }
    } else if (myClass === 'AP_MAGE' || myClass === 'AP_ASSASSIN' || myClass === 'ENCHANTER') {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['3916', '3165'], ['Oblivion Orb', 'Orbe del Olvido', 'Morellonomicon']),
        'anti-counter',
        `Quédate con Orbe del Olvido (800 oro) tras tu 1.º ítem: da el mismo 40% de cortacuras sin malgastar oro.`,
        `Sit on Oblivion Orb (800 gold) after your 1st item: it gives the same 40% anti-heal without wasting gold.`,
      );
    } else if (myClass === 'CRIT_MARKSMAN') {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['3033'], ['Mortal Reminder', 'Recordatorio Mortal']),
        'anti-counter',
        `En tiradores sí vale la pena terminarlo: te da penetración de armadura y Heridas Graves en un solo ítem.`,
        `On marksmen it is worth finishing: armor penetration and Grievous Wounds in a single item.`,
      );
    } else {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['3123', '6609'], ["Executioner's Calling", 'Llamado del Verdugo', 'Chempunk']),
        'anti-counter',
        `Compra Llamado del Verdugo (800 oro) tras tu 1.º ítem y no lo termines hasta tener el inventario lleno.`,
        `Buy Executioner's Calling (800 gold) after your 1st item and don't finish it until your inventory is full.`,
      );
    }
  }

  if (enemyIsTanky) {
    if (myClass === 'CRIT_MARKSMAN') {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['3036', '3153'], ["Lord Dominik's Regards", 'Recuerdos de Lord Dominik']),
        'anti-counter',
        `Penetración de armadura esencial para atravesar la frontline (${tankCount} tanque/s).`,
        `Essential armor penetration to break through the frontline (${tankCount} tank(s)).`,
      );
    } else if (myClass === 'AD_BRUISER' || myClass === 'AD_ASSASSIN') {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['3071', '3153'], ['Black Cleaver', 'Cuchilla Oscura']),
        'anti-counter',
        `Tritura la armadura enemiga y te da vida + movilidad para peleas largas.`,
        `Shreds enemy armor and gives you HP + mobility for extended fights.`,
      );
    } else if (myClass === 'AP_MAGE' || myClass === 'AP_ASSASSIN') {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['6653', '3135'], ["Liandry's Torment", 'Tormento de Liandry']),
        'anti-counter',
        `Quema vida máxima por segundo, ideal contra la frontline rival.`,
        `Burns max health per second, ideal against the enemy frontline.`,
      );
    }
  }

  if (enemyIsBurst) {
    if (myClass === 'AP_MAGE' || myClass === 'AP_ASSASSIN') {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['3157'], ["Zhonya's Hourglass", 'Reloj de Arena de Zhonya']),
        'anti-counter',
        `Su activa de estasis anula el combo explosivo de ${targetLabel}.`,
        `Its stasis active nullifies ${targetLabelEn}'s burst combo.`,
      );
    } else if (teamIsHeavyAP && (myClass === 'AD_BRUISER' || myClass === 'AD_ASSASSIN' || myClass === 'CRIT_MARKSMAN')) {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['3156'], ['Maw of Malmortius', 'Fauces de Malmortius']),
        'anti-counter',
        `Escudo anti-magia salvavidas para sobrevivir al burst AP (${apPct}% AP).`,
        `Lifesaving magic shield to survive AP burst (${apPct}% AP).`,
      );
    } else if (!teamIsHeavyAP && myClass === 'AD_BRUISER') {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['6333', '3053'], ["Death's Dance", 'Baile de la Muerte']),
        'anti-counter',
        `Convierte el daño físico explosivo (${adPct}% AD) en sangrado manejable.`,
        `Converts physical burst (${adPct}% AD) into a manageable bleed.`,
      );
    } else if (myClass === 'TANK') {
      pushUnique(
        antiCounterItems,
        teamIsHeavyAP
          ? findItem(dataset, ['2504', '4401'], ['Kaenic Rookern', 'Fuerza de la Naturaleza'])
          : findItem(dataset, ['3110', '3143'], ['Frozen Heart', 'Corazón Helado']),
        'anti-counter',
        teamIsHeavyAP
          ? `Escudo mágico masivo para absorber el daño mágico enemigo.`
          : `Armadura pura y reducción de daño físico frente a ${targetLabel}.`,
        teamIsHeavyAP
          ? `Huge magic shield to absorb incoming magic damage.`
          : `Pure armor and physical damage reduction against ${targetLabelEn}.`,
      );
    }
  }

  if (enemyIsCritOrAA && antiCounterItems.length < 2) {
    if (myClass === 'TANK' || myClass === 'AD_BRUISER') {
      pushUnique(
        antiCounterItems,
        findItem(dataset, ['3143', '3110'], ["Randuin's Omen", 'Presagio de Randuin']),
        'anti-counter',
        `Reduce el daño de golpes críticos y velocidad de ataque rival.`,
        `Reduces enemy critical strike damage and attack speed.`,
      );
    }
  }

  // Ensure at least 1 anti-counter item
  if (antiCounterItems.length === 0) {
    const fallbackAnti = teamIsHeavyAP
      ? findItem(dataset, ['3156', '3102', '2504'], ['Malmortius', "Banshee's Veil", 'Kaenic'])
      : findItem(dataset, ['3157', '3026', '3110'], ["Zhonya's", 'Guardian Angel', 'Frozen Heart']);
    pushUnique(
      antiCounterItems,
      fallbackAnti,
      'anti-counter',
      `Te da defensa específica contra el perfil principal de ${targetLabel}.`,
      `Gives you specific defense against ${targetLabelEn}'s main damage profile.`,
    );
  }

  // 3. Core items for myChampion's class
  const coreItems: BuildItemRecommendation[] = [];
  if (myChamp.id === 'Caitlyn') {
    pushUnique(
      coreItems,
      findItem(dataset, ['2523'], ['Hexoptics C44', 'Hexóptica C44']),
      'core',
      'Aprovecha el alcance excepcional de Caitlyn: aumenta el daño de sus ataques a distancia y le da más alcance tras una asistencia o eliminación.',
      "Uses Caitlyn's exceptional range: increases her ranged attack damage and grants more range after a takedown.",
    );
  }

  const corePoolByClass: Record<
    BuildClass,
    Array<{ ids: string[]; terms: string[]; reason: string; reasonEn: string }>
  > = {
    AD_BRUISER: [
      { ids: ['3078', '6610'], terms: ['Trinity Force', 'Sundered Sky'], reason: 'Núcleo de daño, vida y aceleración para duelos.', reasonEn: 'Damage, health and haste core for duels.' },
      { ids: ['3053', '6333'], terms: ["Sterak's Gage", 'Guantelete de Sterak'], reason: 'Escudo y tenacidad para aguantar peleas en equipo.', reasonEn: 'Shield and tenacity to survive teamfights.' },
      { ids: ['3153', '3074'], terms: ['Blade of the Ruined King', 'Ravenous Hydra'], reason: 'Presión constante de daño sostenido y limpieza.', reasonEn: 'Constant sustained damage and wave clear.' },
    ],
    AD_ASSASSIN: [
      { ids: ['3142', '6692'], terms: ["Youmuu's Ghostblade", 'Eclipse'], reason: 'Letalidad y velocidad para rotar y castigar.', reasonEn: 'Lethality and speed to rotate and punish.' },
      { ids: ['6694', '3814'], terms: ["Serylda's Grudge", 'Edge of Night'], reason: 'Penetración y utilidad para asegurar asesinatos.', reasonEn: 'Penetration and utility to secure kills.' },
      { ids: ['6697', '3179'], terms: ['Hubris', 'Umbral Glaive'], reason: 'Snowball de daño físico explosivo.', reasonEn: 'Explosive physical damage snowball.' },
    ],
    CRIT_MARKSMAN: [
      { ids: ['3031', '6672', '3095'], terms: ['Stormrazor', 'Infinity Edge', 'Kraken Slayer'], reason: 'Tu pico principal de daño y movilidad en ataques básicos.', reasonEn: 'Your main damage spike and basic attack mobility.' },
      { ids: ['3046', '3087', '3085'], terms: ['Phantom Dancer', 'Statikk Shiv'], reason: 'Velocidad de ataque y movilidad para mantener distancia segura.', reasonEn: 'Attack speed and mobility to keep safe distance.' },
      { ids: ['3072', '3032'], terms: ['Bloodthirster', 'Yun Tal'], reason: 'Sustento y daño continuo en peleas largas.', reasonEn: 'Sustain and consistent damage in long fights.' },
    ],
    AP_MAGE: [
      { ids: ['6655', '3089'], terms: ["Luden's Echo", 'Rabadon'], reason: 'Maná, aceleración y poder de habilidad para dominar la línea.', reasonEn: 'Mana, ability haste and power to dominate lane.' },
      { ids: ['4645', '3116'], terms: ['Shadowflame', 'Rylai'], reason: 'Penetración mágica plana para borrar objetivos frágiles.', reasonEn: 'Flat magic penetration to delete squishy targets.' },
      { ids: ['3089', '3135'], terms: ["Rabadon's Deathcap", 'Void Staff'], reason: 'Escalado masivo de daño mágico hacia el final de la partida.', reasonEn: 'Massive magic damage scaling for the late game.' },
    ],
    AP_ASSASSIN: [
      { ids: ['3152', '4646'], terms: ['Hextech Rocketbelt', 'Stormsurge'], reason: 'Movilidad y daño explosivo para entrar al objetivo prioritario.', reasonEn: 'Mobility and burst to dive your priority target.' },
      { ids: ['3100', '4645'], terms: ['Lich Bane', 'Shadowflame'], reason: 'Amplifica tu combo de habilidades + ataque básico.', reasonEn: 'Amplifies your spell combo plus auto attack.' },
      { ids: ['3089', '3135'], terms: ["Rabadon's Deathcap"], reason: 'Asegura eliminar al instante a objetivos prioritarios.', reasonEn: 'Secures instant kills on priority targets.' },
    ],
    TANK: [
      { ids: ['3068', '6662'], terms: ['Sunfire Aegis', 'Iceborn Gauntlet'], reason: 'Limpieza de oleadas y daño constante en cuerpo a cuerpo.', reasonEn: 'Wave clear and constant melee damage.' },
      { ids: ['3084', '3083'], terms: ['Protoplasm Harness', 'Heartsteel', 'Warmog'], reason: 'Aguante masivo y salvavidas cuando bajas de vida en teamfight.', reasonEn: 'Massive health and a safety net when you drop low in teamfights.' },
      { ids: ['3742', '6665'], terms: ["Dead Man's Plate", "Jak'Sho"], reason: 'Armadura, resistencia mágica y velocidad por el mapa.', reasonEn: 'Armor, magic resist and map movement speed.' },
    ],
    ENCHANTER: [
      { ids: ['3504', '6617'], terms: ['Bandlepipes', 'Ardent Censer', 'Moonstone Renewer'], reason: 'Potencia a tu equipo con utilidad, curaciones o aura de ataque.', reasonEn: 'Empowers your team with utility, healing or an attack aura.' },
      { ids: ['3222', '3107'], terms: ['Redemption', 'Mikael'], reason: 'Utilidad grupal para salvar al equipo de iniciaciones.', reasonEn: 'Team utility to save allies from engagements.' },
      { ids: ['2065'], terms: ["Shurelya's Battlesong", 'Shurelya'], reason: 'Velocidad de movimiento para reposicionar al equipo.', reasonEn: 'Movement speed to reposition your team.' },
    ],
  };

  const roleCorePool =
    lane === 'SUPPORT' && (myClass === 'TANK' || myClass === 'AD_BRUISER')
      ? [
          {
            ids: ['3190', '3050'],
            terms: ["Locket of the Iron Solari", "Zeke's Convergence"],
            reason: 'Protección y utilidad para iniciar o cubrir a tu equipo desde soporte.',
            reasonEn: 'Protection and utility to engage or peel for your team as support.',
          },
          {
            ids: ['3109', '3050'],
            terms: ["Knight's Vow", "Zeke's Convergence"],
            reason: 'Vincúlate con tu carry y reduce el daño que recibe.',
            reasonEn: 'Link with your carry and reduce the damage they take.',
          },
          {
            ids: ['3050', '3109'],
            terms: ["Zeke's Convergence", "Knight's Vow"],
            reason: 'Aporta resistencia y daño adicional alrededor de tus iniciaciones.',
            reasonEn: 'Adds durability and damage around your engages.',
          },
        ]
      : lane === 'SUPPORT' && myClass === 'AP_MAGE'
        ? [
            {
              ids: ['6653', '4005'],
              terms: ["Liandry's Torment", 'Imperial Mandate'],
              reason: 'Daño de hostigamiento y presión sostenida desde una economía de soporte.',
              reasonEn: 'Poke damage and sustained pressure on a support economy.',
            },
            {
              ids: ['4005', '3116'],
              terms: ['Imperial Mandate', "Rylai's Crystal Scepter"],
              reason: 'Amplifica el daño aliado cuando hostigas o ralentizas al rival.',
              reasonEn: 'Amplifies allied damage when you poke or slow enemies.',
            },
            {
              ids: ['3116', '6653'],
              terms: ["Rylai's Crystal Scepter", "Liandry's Torment"],
              reason: 'Añade control y ayuda a mantener el daño de hostigamiento.',
              reasonEn: 'Adds control and helps maintain your poke damage.',
            },
          ]
        : corePoolByClass[myClass];

  for (const entry of roleCorePool) {
    pushUnique(
      coreItems,
      findItem(dataset, entry.ids, entry.terms),
      'core',
      entry.reason,
      entry.reasonEn,
    );
  }

  // 4. Situational finishing items
  const situationalItems: BuildItemRecommendation[] = [];
  if (myClass === 'CRIT_MARKSMAN' || myClass === 'AD_ASSASSIN' || myClass === 'AD_BRUISER') {
    pushUnique(
      situationalItems,
      findItem(dataset, ['3026'], ['Guardian Angel', 'Ángel Guardián']),
      'situational',
      'Segunda vida crucial para peleas decisivas en objetivos.',
      'Crucial second life for decisive objective fights.',
    );
  }
  if (enemyHasHeavyCC && (myClass === 'CRIT_MARKSMAN' || myClass === 'AD_BRUISER')) {
    pushUnique(
      situationalItems,
      findItem(dataset, ['3139'], ['Mercurial Scimitar', 'Cimitarra Mercurial']),
      'situational',
      `Limpia el control de masas clave enemigo.`,
      `Cleanses the key enemy crowd control.`,
    );
  } else if (myClass === 'AP_MAGE' || myClass === 'AP_ASSASSIN') {
    pushUnique(
      situationalItems,
      findItem(dataset, ['3102'], ["Banshee's Veil", 'Velo de la Banshee']),
      'situational',
      `Bloquea la primera habilidad clave enemiga.`,
      `Blocks the first key enemy spell.`,
    );
  }

  const damageFocus =
    teamIsHeavyAP
      ? `su alto daño mágico (${apPct}% AP)`
      : teamIsHeavyAD
        ? `su presión física (${adPct}% AD)`
        : `su daño mixto (${adPct}% AD / ${apPct}% AP)`;

  // 5. Literal step-by-step purchase order for this matchup
  const orderedBuild: OrderedBuildStep[] = [];
  const orderedUsedIds = new Set<string>();

  const pushOrderStep = (
    stageEs: string,
    stageEn: string,
    item: ItemData | null,
    reasonEs: string,
    reasonEn: string,
    isMatchupSpecific = false,
  ) => {
    if (!item || orderedUsedIds.has(item.id)) return;
    orderedUsedIds.add(item.id);
    const previousGold = orderedBuild.reduce((sum, step) => sum + step.item.goldTotal, 0);
    orderedBuild.push({
      stepNumber: orderedBuild.length + 1,
      stageEs,
      stageEn,
      item,
      reasonEs,
      reasonEn,
      isMatchupSpecific,
      cumulativeGold: previousGold + item.goldTotal,
    });
  };

  // Step: Starter item
  const primaryEnemyTraits = inferTraits(primaryEnemy);
  const enemyPokes = primaryEnemyTraits.includes('poke');
  const starterItem =
    lane === 'JUNGLE'
      ? findItem(
          dataset,
          myClass === 'TANK'
            ? ['1103', '1102', '1101']
            : myClass === 'AD_ASSASSIN' || myClass === 'AP_ASSASSIN'
              ? ['1101', '1102', '1103']
              : ['1102', '1101', '1103'],
          ['jungle companion', 'compañero de jungla'],
          1,
        )
      : lane === 'SUPPORT' || myClass === 'ENCHANTER'
        ? findItem(dataset, ['3865'], ['World Atlas', 'Atlas Mundial'], 350)
      : enemyPokes && (myClass === 'AD_BRUISER' || myClass === 'TANK' || myClass === 'AD_ASSASSIN' || myClass === 'AP_ASSASSIN')
        ? findItem(dataset, ['1054'], ["Doran's Shield", 'Escudo de Doran'], 350)
        : myClass === 'AP_MAGE' || myClass === 'AP_ASSASSIN'
          ? findItem(dataset, ['1056'], ["Doran's Ring", 'Anillo de Doran'], 350)
          : findItem(dataset, ['1055'], ["Doran's Blade", 'Espada de Doran'], 350);

  pushOrderStep(
    'Inicial',
    'Starter',
    starterItem,
    lane === 'JUNGLE'
      ? 'Empieza con tu compañero de jungla; el efecto se elige según tu estilo y no con objetos de línea.'
      : lane === 'SUPPORT'
        ? 'Empieza con tu objeto de misión de soporte para generar oro y colocar guardianes.'
        : enemyPokes
          ? `Aguanta el desgaste temprano de ${primaryEnemy.nameEs} sin perder súbditos.`
          : `Objeto inicial estándar para ganar intercambios en los primeros niveles.`,
    lane === 'JUNGLE'
      ? 'Start with your jungle companion; choose its effect for your play style, not a lane starter.'
      : lane === 'SUPPORT'
        ? 'Start with your support quest item to generate gold and place wards.'
        : enemyPokes
          ? `Survive ${primaryEnemy.nameEn}'s early poke without losing CS.`
          : `Standard starter item to win early lane trades.`,
    enemyPokes,
  );

  // Step: First Recall Component (NEVER trap the player into rushing anti-heal on 1st back!)
  const primaryEnemyIsAP =
    primaryEnemy.info.magic > primaryEnemy.info.attack || primaryEnemyTraits.includes('burstAP');
  let earlyComponent: ItemData | null = null;
  let earlyReasonEs = '';
  let earlyReasonEn = '';
  let earlyIsCounter = false;

  if (primaryEnemyIsAP && (myClass === 'AD_BRUISER' || myClass === 'AD_ASSASSIN' || myClass === 'TANK')) {
    earlyIsCounter = true;
    earlyComponent = findItem(dataset, ['1033', '3155'], ['Null-Magic Mantle', 'Hexdrinker', 'Sorbechizos'], 400);
    earlyReasonEs = `Resistencia mágica barata para que ${primaryEnemy.nameEs} no te mate de un combo al nivel 6.`;
    earlyReasonEn = `Cheap magic resist so ${primaryEnemy.nameEn} cannot one-shot you at level 6.`;
  } else if (!primaryEnemyIsAP && (myClass === 'AP_MAGE' || myClass === 'AP_ASSASSIN')) {
    earlyIsCounter = true;
    earlyComponent = findItem(dataset, ['1029'], ['Cloth Armor', 'Armadura de Tela'], 300);
    earlyReasonEs = `Armadura temprana para aguantar el daño físico de ${primaryEnemy.nameEs} sin retrasar tu primer ítem.`;
    earlyReasonEn = `Early armor to survive ${primaryEnemy.nameEn}'s physical damage without delaying your spike.`;
  } else if (myClass === 'AP_MAGE') {
    earlyComponent = findItem(dataset, ['3802'], ['Lost Chapter', 'Capítulo Perdido'], 900);
    earlyReasonEs = 'Prioriza tu pico de maná y daño; no malgastes oro en cortacuras en tu primer regreso.';
    earlyReasonEn = 'Prioritize your mana and damage spike; do not waste gold on anti-heal on your 1st back.';
  } else if (myClass === 'AD_BRUISER') {
    earlyComponent = findItem(dataset, ['3057', '3044'], ['Sheen', 'Phage', 'Brillo'], 700);
    earlyReasonEs = 'Componente de daño y vida para ganar trades cortos y llegar rápido a tu 1.º ítem.';
    earlyReasonEn = 'Core component for stronger short trades and a faster 1st item spike.';
  } else if (myClass === 'CRIT_MARKSMAN') {
    earlyComponent = findItem(dataset, ['1038', '6670', '1043'], ['B. F. Sword', 'Noonquiver', 'Recurve Bow'], 700);
    earlyReasonEs = 'Daño puro para farmear y presionar; la curación rival se corta después del 1.º ítem.';
    earlyReasonEn = 'Pure damage to farm and pressure; buy anti-heal only after your 1st core item.';
  }

  pushOrderStep(
    '1.º Back',
    '1st Recall',
    earlyComponent,
    earlyReasonEs,
    earlyReasonEn,
    earlyIsCounter,
  );

  // Step: Boots
  if (bootsRec) {
    pushOrderStep(
      'Botas',
      'Boots',
      bootsRec.item,
      bootsRec.reasonEs,
      bootsRec.reasonEn ?? bootsRec.reasonEs,
      true,
    );
  }

  // Step: 1st Complete Item (Primary Core)
  if (coreItems[0]) {
    pushOrderStep(
      '1.º Ítem',
      '1st Item',
      coreItems[0].item,
      coreItems[0].reasonEs,
      coreItems[0].reasonEn ?? coreItems[0].reasonEs,
      false,
    );
  }

  // Step: Smart 800g Anti-Heal Component AFTER 1st Core (if team has heavy healing & non-ADC)
  if (enemyIsHeavyHeal && myClass !== 'CRIT_MARKSMAN' && !(myClass === 'TANK' && !enemyIsCritOrAA)) {
    const cheapAntiHeal =
      myClass === 'TANK'
        ? findItem(dataset, ['3076'], ['Bramble Vest', 'Chaleco de Zarzas'], 700)
        : myClass === 'AP_MAGE' || myClass === 'AP_ASSASSIN' || myClass === 'ENCHANTER'
          ? findItem(dataset, ['3916'], ['Oblivion Orb', 'Orbe del Olvido'], 700)
          : findItem(dataset, ['3123'], ["Executioner's Calling", 'Llamado del Verdugo'], 700);

    if (cheapAntiHeal) {
      pushOrderStep(
        'Cortacuras (800g)',
        'Anti-Heal (800g)',
        cheapAntiHeal,
        'Cómpralo ahora después de tu 1.º ítem y quédate solo con este componente de 800 oro hasta el final.',
        'Buy this 800g component after your 1st item and sit on it until full build.',
        true,
      );
    }
  }

  // Step: 2nd Complete Item (Primary Anti-Counter or 2nd Core)
  const nonAntiHealCounter = antiCounterItems.find(
    (item) => !['3916', '3123', '3076', '3165', '6609'].includes(item.item.id),
  ) ?? antiCounterItems[0];

  if (nonAntiHealCounter && !orderedUsedIds.has(nonAntiHealCounter.item.id)) {
    pushOrderStep(
      '2.º Ítem',
      '2nd Item',
      nonAntiHealCounter.item,
      nonAntiHealCounter.reasonEs,
      nonAntiHealCounter.reasonEn ?? nonAntiHealCounter.reasonEs,
      true,
    );
  }

  // Step: 3rd, 4th, 5th Complete Items (Remaining Core + Team Anti-Counter + Situational)
  const remainingPool = [
    ...coreItems.slice(1),
    ...antiCounterItems,
    ...situationalItems,
  ];
  const stageLabelsEs = ['3.º Ítem', '4.º Ítem', '5.º Ítem'];
  const stageLabelsEn = ['3rd Item', '4th Item', '5th Item'];
  let nextIdx = 0;

  for (const rec of remainingPool) {
    if (nextIdx >= stageLabelsEs.length) break;
    if (orderedUsedIds.has(rec.item.id)) continue;
    pushOrderStep(
      stageLabelsEs[nextIdx],
      stageLabelsEn[nextIdx],
      rec.item,
      rec.reasonEs,
      rec.reasonEn ?? rec.reasonEs,
      rec.category === 'anti-counter' || rec.category === 'situational',
    );
    nextIdx += 1;
  }

  return {
    myChampion: myChamp,
    enemyChampion: primaryEnemy,
    enemyTeam: validEnemies,
    teamDamageProfile: {
      adPct,
      apPct,
      tankCount,
      healCount,
      ccCount,
    },
    patch: dataset.version,
    matchupSummaryEs: `Con ${myChamp.nameEs} contra ${targetLabel}: arma tu 1.º ítem de daño primero y mitiga ${damageFocus}${enemyIsHeavyHeal ? '. Corta la curación con el componente de 800 oro tras tu primer ítem (no lo mejores hasta el final)' : ''}${enemyIsTanky ? ' y mete penetración porcentual contra su frontline' : ''}.`,
    threatTags,
    boots: bootsRec,
    antiCounterItems,
    coreItems,
    situationalItems,
    orderedBuild,
    gameplanEs: {
      early: lane === 'JUNGLE'
        ? 'Prioriza una ruta de campamentos segura, mira dónde empieza el jungla rival y sincroniza tus emboscadas con las líneas que tienen prioridad.'
        : enemyIsHeavyHeal
        ? 'No compres cortacuras en tu primer back: termina tu componente de daño y juega trades cortos hasta tener tu 1.º ítem.'
        : 'Respeta su pico de nivel 2–3 y compra tus botas defensivas en el primer o segundo regreso a base.',
      mid: `Con tu 1.º ítem + botas (y componente de 800g si se curan mucho), pelea Dragón/Heraldo alrededor de la mayor amenaza de ${primaryEnemy.nameEs} y su equipo.`,
      late: 'Si el carry enemigo te borra antes de que hagas daño, prioriza tu ítem defensivo (Zhonya / Ángel Guardián / Fauces) antes que más daño puro: un campeón muerto hace 0 de daño.',
    },
  };
}

export function getCounterBuild(
  myChamp: ChampionData,
  enemyChamp: ChampionData,
  dataset: PatchDataset,
): CounterBuildResult {
  return getTeamCounterBuild(myChamp, [enemyChamp], dataset);
}

// Snapshot manual de OP.GG Ranked Solo/Duo, Global Emerald+, patch 16.24,
// revisada el 2026-12-17 (Data Dragon 16.24.1). Es solo una referencia para el
// ranking local; no equivale a win-rate ni reemplaza la lista viva por línea.
// Al cambiar la versión Data Dragon, estos bonuses dejan de aplicarse.
const META_BONUS_VERSION = '16.24.1';
const META_BONUS_CHAMPS_ALL: Record<string, number> = {
  Sion: 16,
  Annie: 15,
  KogMaw: 14,
  Ekko: 13,
  Senna: 12,
  Fizz: 11,
  Lillia: 10,
  Braum: 9,
  Smolder: 8,
  Malphite: 7,
};
const META_BONUS_CHAMPS_BY_LANE: Record<Lane, Record<string, number>> = {
  TOP: {
    Malphite: 16,
    Garen: 15,
    Fiora: 14,
    Zaahen: 13,
    Gangplank: 12,
    Sett: 11,
    Camille: 10,
    Darius: 9,
    Jax: 8,
    Kayle: 7,
  },
  JUNGLE: {
    Sion: 16,
    JarvanIV: 15,
    Lillia: 14,
    LeeSin: 13,
    Chogath: 12,
    Viego: 11,
    MonkeyKing: 10,
    Graves: 9,
    Nocturne: 8,
    Zyra: 7,
  },
  MID: {
    Ahri: 16,
    Ekko: 15,
    Katarina: 14,
    Annie: 13,
    TwistedFate: 12,
    Fizz: 11,
    Yasuo: 10,
    Yone: 9,
    Vladimir: 8,
    Lissandra: 7,
  },
  ADC: {
    Jhin: 16,
    Smolder: 15,
    Jinx: 14,
    KogMaw: 13,
    Twitch: 12,
    Corki: 11,
    Velkoz: 10,
  },
  SUPPORT: {
    Thresh: 16,
    Nami: 15,
    Blitzcrank: 14,
    Senna: 13,
    Leona: 12,
    Alistar: 11,
    Braum: 10,
    Lulu: 9,
    Rell: 8,
    Soraka: 7,
  },
};

const tierListCache = new WeakMap<PatchDataset, Map<Lane | 'ALL', TierListEntry[]>>();

export function getPatchTierList(
  dataset: PatchDataset,
  laneFilter: Lane | 'ALL' = 'ALL',
): TierListEntry[] {
  // La identidad del dataset evita mezclar resultados de datos distintos con
  // la misma versión y número de campeones (por ejemplo, datasets sintéticos).
  let datasetCache = tierListCache.get(dataset);
  const cached = datasetCache?.get(laneFilter);
  if (cached) return [...cached];

  const scored = dataset.champions
    .map((champ) => {
      const lanes = inferLanes(champ);
      if (laneFilter !== 'ALL' && !lanes.includes(laneFilter)) {
        return null;
      }

      const traits = inferTraits(champ);
      const curatedBoost = CHAMPION_PROFILES[champ.id] ? 8 : 0;
      const metaBoost =
        dataset.version !== META_BONUS_VERSION
          ? 0
          : laneFilter === 'ALL'
            ? (META_BONUS_CHAMPS_ALL[champ.id] ?? 0)
            : (META_BONUS_CHAMPS_BY_LANE[laneFilter][champ.id] ?? 0);
      const statScore =
        Math.max(champ.info.attack, champ.info.magic) * 2.2 +
        champ.info.defense * 1.4 +
        (champ.stats.movespeed >= 340 ? 4 : 0) +
        (champ.stats.attackrange >= 550 ? 4 : 0) +
        traits.length * 2.5;

      const totalScore = Math.round(statScore + curatedBoost + metaBoost);

      return {
        champion: champ,
        score: totalScore,
        lanes,
        roleSummary: formatChampionTags(champ.tags, 'es'),
      };
    })
    .filter((entry): entry is Omit<TierListEntry, 'tier'> => entry !== null)
    .sort((a, b) => b.score - a.score);

  const total = scored.length;
  const result = scored.map((entry, idx) => {
    const pct = total > 0 ? idx / total : 1;
    const tier: TierListEntry['tier'] =
      pct < 0.12 ? 'S+' : pct < 0.34 ? 'S' : pct < 0.68 ? 'A' : 'B';
    return {
      ...entry,
      tier,
    };
  });
  if (!datasetCache) {
    datasetCache = new Map();
    tierListCache.set(dataset, datasetCache);
  }
  datasetCache.set(laneFilter, result);
  return [...result];
}

export function getLaneThreatProfile(enemy: ChampionData): LaneThreatProfile {
  return { ...getChampionAnalysis(enemy).threat };
}

function computeLaneThreatProfile(
  enemy: ChampionData,
  traits: readonly ChampTrait[],
): LaneThreatProfile {
  let score = 38;

  if (traits.includes('heavyHeal')) score += 14;
  if (traits.includes('burstAD') || traits.includes('burstAP')) score += 14;
  if (traits.includes('ccHeavy')) score += 10;
  if (traits.includes('poke')) score += 10;
  if (traits.includes('mobileDash')) score += 10;
  if (traits.includes('tanky')) score += 6;
  if (enemy.stats.attackrange >= 550) score += 6;
  if (CHAMPION_PROFILES[enemy.id]) score += 6;

  score = Math.min(96, Math.max(24, score));

  const level: LaneThreatProfile['level'] =
    score >= 70 ? 'hard' : score >= 48 ? 'medium' : 'easy';

  const labelEs =
    level === 'hard'
      ? 'Peligro Alto en Línea'
      : level === 'medium'
        ? 'Matchup Exigente'
        : 'Línea Manejable';
  const labelEn =
    level === 'hard'
      ? 'High Lane Threat'
      : level === 'medium'
        ? 'Skill Matchup'
        : 'Manageable Lane';

  const isEarlyBully =
    traits.includes('burstAD') ||
    enemy.id === 'Darius' ||
    enemy.id === 'Pantheon' ||
    enemy.id === 'Draven' ||
    enemy.id === 'Sett';
  const isLateScaler =
    traits.includes('crit') ||
    enemy.id === 'Kayle' ||
    enemy.id === 'Kassadin' ||
    enemy.id === 'Vayne' ||
    enemy.id === 'Jinx';

  const powerSpikeEs = isEarlyBully
    ? 'Pico: Nv. 1–3 (Early fuerte)'
    : isLateScaler
      ? 'Pico: Late Game (2–3+ ítems)'
      : 'Pico: Nv. 6 (Definitiva)';
  const powerSpikeEn = isEarlyBully
    ? 'Spike: Lv. 1–3 (Early bully)'
    : isLateScaler
      ? 'Spike: Late Game (2–3+ items)'
      : 'Spike: Lv. 6 (Ultimate)';

  let goldenRuleEs =
    'Castiga sus enfriamientos largos después de que gaste habilidades en la oleada.';
  let goldenRuleEn =
    'Punish long cooldowns right after they spend abilities on the wave.';
  let avoidEs = 'No pelees en desventaja de súbditos ni sin visión del jungla.';
  let avoidEn = 'Avoid fighting inside enemy minion waves or without river vision.';

  if (traits.includes('heavyHeal')) {
    goldenRuleEs = 'Corta su curación temprano (Heridas Graves / Prender) antes de pelear a muerte.';
    goldenRuleEn = 'Apply Grievous Wounds / Ignite early before committing to an all-in.';
    avoidEs = 'Evita intercambios largos si no tienes ventaja de vida o cortacuras.';
    avoidEn = 'Avoid extended trades without anti-heal or a clear HP lead.';
  } else if (traits.includes('poke')) {
    goldenRuleEs = 'Usa botas tempranas, Segundo Aire y busca pelear cuando falle su habilidad de control (CC).';
    goldenRuleEn = 'Get early boots, Second Wind, and all-in when their key CC is down.';
    avoidEs = 'No te quedes con poca vida bajo torre recibiendo desgaste gratis.';
    avoidEn = 'Do not sit at low HP under tower taking free poke.';
  } else if (traits.includes('mobileDash')) {
    goldenRuleEs = 'Guarda tu control de masas (CC) para cuando entre con su desplazamiento.';
    goldenRuleEn = 'Hold your hard CC until they commit with their dash.';
    avoidEs = 'No lances tu habilidad clave al aire antes de que gaste su movilidad.';
    avoidEn = 'Do not waste your key skillshot before they use their mobility.';
  } else if (traits.includes('tanky')) {
    goldenRuleEs = 'Controla la oleada y arma penetración porcentual o daño sostenido.';
    goldenRuleEn = 'Control wave state and build % penetration or sustained damage.';
    avoidEs = 'No gastes todo tu maná en trades cortos que regenera fácil.';
    avoidEn = 'Do not waste mana on short trades they easily sustain through.';
  }

  return {
    score,
    level,
    labelEs,
    labelEn,
    powerSpikeEs,
    powerSpikeEn,
    goldenRuleEs,
    goldenRuleEn,
    avoidEs,
    avoidEn,
  };
}
