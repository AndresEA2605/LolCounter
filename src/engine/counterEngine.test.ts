import { describe, expect, it } from 'vitest';
import { getCounterBuild, getCountersForChampion, getLaneThreatProfile, getPatchChampionAnalysis, getPatchTierList, getTeamCounterBuild, inferLanes, inferTraits } from './counterEngine';
import { normalizeSearchText } from '../services/ddragon';
import { championToOpggSlug, resolveOpggLane } from '../services/opgg';
import type { ChampionData, ItemData, PatchDataset } from '../types/lol';

function champion(
  id: string,
  nameEs: string,
  tags: ChampionData['tags'],
  attack = 5,
  magic = 5,
): ChampionData {
  return {
    id,
    key: '1',
    nameEs,
    nameEn: nameEs,
    titleEs: '',
    tags,
    info: { attack, defense: 5, magic, difficulty: 5 },
    stats: { hp: 1000, armor: 30, spellblock: 30, attackrange: 500, movespeed: 330 },
    imageUrl: `/champion/${id}.png`,
  };
}

function dataset(champions: ChampionData[]): PatchDataset {
  const championsById = Object.fromEntries(champions.map((champ) => [champ.id, champ]));
  return {
    version: '16.24.1',
    fetchedAt: Date.now(),
    champions,
    championsById,
    items: [],
    itemsById: {},
  };
}

function item(id: string, nameEn: string, goldTotal: number): ItemData {
  return {
    id,
    nameEs: nameEn,
    nameEn,
    plaintextEs: '',
    goldTotal,
    purchasable: true,
    tags: [],
    stats: {},
    maps: { '11': true },
    imageUrl: `/item/${id}.png`,
  };
}

/** Ítems mínimos para que el motor produzca un orden de compra completo (AP vs curación). */
function withMageItems(data: PatchDataset): PatchDataset {
  const items = [
    item('1056', "Doran's Ring", 400),
    item('3111', "Mercury's Treads", 1100),
    item('6655', "Luden's Echo", 2800),
    item('3916', 'Oblivion Orb', 800),
    item('4645', 'Shadowflame', 3200),
    item('3089', "Rabadon's Deathcap", 3600),
    item('3102', "Banshee's Veil", 3000),
    item('3802', 'Lost Chapter', 1300),
  ];
  return {
    ...data,
    items,
    itemsById: Object.fromEntries(items.map((it) => [it.id, it])),
  };
}

describe('counterEngine', () => {
  it('uses curated counters before archetype recommendations', () => {
    const aatrox = champion('Aatrox', 'Aatrox', ['Fighter'], 8, 3);
    const irelia = champion('Irelia', 'Irelia', ['Fighter']);
    const data = dataset([aatrox, irelia]);

    const picks = getCountersForChampion(aatrox, data);

    expect(picks[0].champion.id).toBe('Irelia');
    expect(picks[0].source).toBe('curated');
  });

  it('infers lanes and traits for champions without a curated profile', () => {
    const unknown = champion('Unknown', 'Desconocido', ['Mage'], 3, 9);

    expect(inferTraits(unknown)).toContain('burstAP');
    expect(inferLanes(unknown)).toContain('MID');
  });

  it('always filters fallback counters by the requested lane', () => {
    const unknown = champion('Unknown', 'Desconocido', ['Fighter'], 8, 2);
    const data = dataset([
      unknown,
      champion('Garen', 'Garen', ['Fighter']),
      champion('Malphite', 'Malphite', ['Tank']),
    ]);

    const picks = getCountersForChampion(unknown, data, 'TOP');

    expect(picks.length).toBeGreaterThan(0);
    expect(picks.every((pick) => pick.lanes.includes('TOP'))).toBe(true);
  });

  it('provides lane-appropriate fallback counters for sparse profiles with All selected', () => {
    const rakan = champion('Rakan', 'Rakan', ['Support'], 4, 6);
    const data = dataset([
      rakan,
      champion('Morgana', 'Morgana', ['Mage', 'Support'], 2, 8),
      champion('Nautilus', 'Nautilus', ['Tank', 'Support'], 4, 4),
      champion('Blitzcrank', 'Blitzcrank', ['Tank', 'Support'], 4, 4),
      champion('Thresh', 'Thresh', ['Tank', 'Support'], 4, 4),
      champion('Lulu', 'Lulu', ['Support', 'Mage'], 2, 8),
    ]);

    const picks = getCountersForChampion(rakan, data, 'ALL');

    expect(picks.length).toBeGreaterThan(0);
    expect(picks.every((pick) => pick.lanes.includes('SUPPORT'))).toBe(true);
    expect(picks.every((pick) => pick.source === 'lane-fallback')).toBe(true);
  });

  it('does not crash and produces a build when item data is empty', () => {
    const irelia = champion('Irelia', 'Irelia', ['Fighter', 'Assassin'], 8, 2);
    const aatrox = champion('Aatrox', 'Aatrox', ['Fighter'], 8, 3);
    const data = dataset([irelia, aatrox]);

    const build = getCounterBuild(irelia, aatrox, data);

    expect(build.patch).toBe('16.24.1');
    expect(build.threatTags).toContain('Curación Alta');
    expect(build.matchupSummaryEs).toContain('Irelia');
  });

  it('normalizes accents, apostrophes, and spaces for champion search', () => {
    expect(normalizeSearchText("Kai'Sa")).toBe('kaisa');
    expect(normalizeSearchText('Lee Sin')).toBe('leesin');
    expect(normalizeSearchText('Áurelion Sol')).toBe('aurelionsol');
  });

  it('returns curated counters for expanded champions like Sylas', () => {
    const sylas = champion('Sylas', 'Sylas', ['Mage', 'Assassin'], 3, 8);
    const cass = champion('Cassiopeia', 'Cassiopeia', ['Mage'], 2, 9);
    const data = dataset([sylas, cass]);

    const picks = getCountersForChampion(sylas, data);
    expect(picks[0].champion.id).toBe('Cassiopeia');
    expect(picks[0].source).toBe('curated');
  });

  it('builds a patch tier list filtered by lane', () => {
    const aatrox = champion('Aatrox', 'Aatrox', ['Fighter'], 8, 3);
    const jinx = champion('Jinx', 'Jinx', ['Marksman'], 9, 2);
    const data = dataset([aatrox, jinx]);

    const adcTier = getPatchTierList(data, 'ADC');
    expect(adcTier).toHaveLength(1);
    expect(adcTier[0].champion.id).toBe('Jinx');
    expect(['S+', 'S', 'A', 'B']).toContain(adcTier[0].tier);
  });

  it('applies OP.GG meta bonuses by lane only on the audited patch', () => {
    const zaahen = champion('Zaahen', 'Zaahen', ['Fighter'], 8, 2);
    const control = champion('MetaControl', 'Control', ['Fighter'], 8, 2);
    const currentDataset = dataset([zaahen, control]);
    const scoreFor = (entries: ReturnType<typeof getPatchTierList>, id: string) =>
      entries.find((entry) => entry.champion.id === id)?.score;

    const topTier = getPatchTierList(currentDataset, 'TOP');
    expect(scoreFor(topTier, 'Zaahen') ?? 0).toBeGreaterThan(
      scoreFor(topTier, 'MetaControl') ?? 0,
    );

    const thresh = champion('Thresh', 'Thresh', ['Support'], 4, 6);
    const supportControl = champion('SupportControl', 'Control', ['Support'], 4, 6);
    const supportDataset = dataset([thresh, supportControl]);
    const supportScore = scoreFor(getPatchTierList(supportDataset, 'SUPPORT'), 'Thresh') ?? 0;
    const futureSupportScore = scoreFor(
      getPatchTierList({ ...supportDataset, version: '16.25.1' }, 'SUPPORT'),
      'Thresh',
    ) ?? 0;
    expect(supportScore - futureSupportScore).toBe(16);

    const allRolesTier = getPatchTierList(currentDataset, 'ALL');
    expect(scoreFor(allRolesTier, 'Zaahen')).toBe(scoreFor(allRolesTier, 'MetaControl'));

    const futureDataset = { ...currentDataset, version: '16.25.1' };
    const futureTopTier = getPatchTierList(futureDataset, 'TOP');
    expect(scoreFor(futureTopTier, 'Zaahen')).toBe(scoreFor(futureTopTier, 'MetaControl'));
  });

  it('computes lane threat difficulty and tactical rule for enemy champions', () => {
    const darius = champion('Darius', 'Darius', ['Fighter', 'Tank'], 9, 1);
    const threat = getLaneThreatProfile(darius);

    expect(threat.score).toBeGreaterThanOrEqual(70);
    expect(threat.level).toBe('hard');
    expect(threat.goldenRuleEs.length).toBeGreaterThan(10);
  });

  it('precomputes a shared champion analysis index once per dataset', () => {
    const camille = champion('Camille', 'Camille', ['Fighter', 'Assassin'], 8, 2);
    const viego = champion('Viego', 'Viego', ['Fighter', 'Assassin'], 8, 2);
    const data = dataset([camille, viego]);
    const analysis = getPatchChampionAnalysis(data);

    expect(analysis.size).toBe(2);
    expect(analysis.get('Camille')?.lanes).toEqual(['TOP']);
    expect(analysis.get('Camille')?.traits).toEqual(inferTraits(camille));
    expect(analysis.get('Camille')?.threat).toEqual(getLaneThreatProfile(camille));
    expect(getPatchChampionAnalysis(data)).toBe(analysis);
  });

  it('analyzes a full 5-enemy team composition for damage split and threats', () => {
    const myChamp = champion('Garen', 'Garen', ['Fighter', 'Tank'], 7, 1);
    const enemies = [
      champion('Lux', 'Lux', ['Mage'], 2, 9),
      champion('Ahri', 'Ahri', ['Mage', 'Assassin'], 3, 8),
      champion('Sylas', 'Sylas', ['Mage', 'Assassin'], 3, 8),
      champion('Darius', 'Darius', ['Fighter', 'Tank'], 8, 1),
      champion('Soraka', 'Soraka', ['Support'], 1, 7),
    ];
    const data = dataset([myChamp, ...enemies]);

    const teamBuild = getTeamCounterBuild(myChamp, enemies, data);
    expect(teamBuild.enemyTeam).toHaveLength(5);
    expect(teamBuild.teamDamageProfile.apPct).toBeGreaterThan(55);
    expect(teamBuild.teamDamageProfile.healCount).toBeGreaterThanOrEqual(2);
    expect(teamBuild.threatTags.some((tag) => tag.includes('AP'))).toBe(true);
  });

  it('normalizes champion names for OP.GG routes', () => {
    expect(championToOpggSlug('K’Sante')).toBe('ksante');
    expect(championToOpggSlug('MonkeyKing')).toBe('wukong');
    expect(championToOpggSlug('Aurelion Sol')).toBe('aurelionsol');
  });

  it('never recommends rushing anti-heal on 1st recall against heavy heal enemies', () => {
    const lux = champion('Lux', 'Lux', ['Mage'], 2, 9);
    const sylas = champion('Sylas', 'Sylas', ['Mage', 'Assassin'], 3, 8);
    const data = withMageItems(dataset([lux, sylas]));

    const build = getTeamCounterBuild(lux, [sylas], data);
    const antiHealIds = ['3916', '3123', '3076', '3165', '6609', '3033'];
    const firstRecall = build.orderedBuild.find((s) => s.stageEs === '1.º Back');

    // El primer regreso nunca debe ser cortacuras: si hay paso, tiene que ser otro objeto.
    if (firstRecall) {
      expect(antiHealIds).not.toContain(firstRecall.item.id);
    }
    // El cortacuras barato sí aparece, pero después del 1.º ítem.
    const antiHealStep = build.orderedBuild.find((s) => antiHealIds.includes(s.item.id));
    expect(antiHealStep).toBeDefined();
    expect(antiHealStep?.stepNumber).toBeGreaterThan(2);
    expect(build.gameplanEs.early).toContain('No compres cortacuras en tu primer back');
  });

  it('ships native English reasons for every build step (no Spanish leaks into the EN UI)', () => {
    const lux = champion('Lux', 'Lux', ['Mage'], 2, 9);
    const sylas = champion('Sylas', 'Sylas', ['Mage', 'Assassin'], 3, 8);
    const data = withMageItems(dataset([lux, sylas]));

    const build = getCounterBuild(lux, sylas, data);

    expect(build.matchupSummaryEn).not.toMatch(/\b(arma|mitiga|equipo|compra)\b/i);
    for (const phase of Object.values(build.gameplanEn)) {
      expect(phase).not.toMatch(/\b(respeta|botas|base|equipo|compra|prioriza)\b/i);
    }
    expect(build.orderedBuild.length).toBeGreaterThan(0);
    for (const step of build.orderedBuild) {
      expect(step.reasonEn, `paso "${step.stageEn}" sin traducción`).toBeTruthy();
      if (/[áéíóúñ¿¡]/.test(step.reasonEs)) {
        expect(step.reasonEn, `paso "${step.stageEn}" sigue en español`).not.toMatch(
          /[áéíóúñ¿¡]/,
        );
      }
    }
  });

  it('resuelve las líneas del mapa para los campeones sin override de perfil', () => {
    const camille = champion('Camille', 'Camille', ['Fighter', 'Assassin'], 8, 2);
    const viego = champion('Viego', 'Viego', ['Fighter', 'Assassin'], 8, 2);
    const locke = champion('Locke', 'Locke', ['Assassin', 'Mage'], 6, 8);
    const yunara = champion('Yunara', 'Yunara', ['Marksman'], 9, 0);
    const zaahen = champion('Zaahen', 'Zaahen', ['Fighter'], 8, 1);

    expect(inferLanes(camille)).toEqual(['TOP']);
    expect(inferLanes(viego)).toEqual(['JUNGLE']);
    expect(inferLanes(locke)).toEqual(['MID', 'JUNGLE']);
    expect(inferLanes(yunara)).toEqual(['ADC']);
    expect(inferLanes(zaahen)).toEqual(['TOP', 'JUNGLE']);
  });

  it('prioriza líneas de perfil sobre mapa y heurístico', () => {
    const yasuo = champion('Yasuo', 'Yasuo', ['Fighter', 'Assassin']);
    const sylas = champion('Sylas', 'Sylas', ['Mage', 'Assassin']);
    const zed = champion('Zed', 'Zed', ['Assassin']);

    expect(inferLanes(yasuo)).toEqual(['MID', 'TOP', 'ADC']);
    expect(inferLanes(sylas)).toEqual(['MID', 'TOP']);
    expect(inferLanes(zed)).toEqual(['MID']);
  });

  it('usa el contexto de línea elegido antes que la línea principal del campeón para OP.GG', () => {
    expect(resolveOpggLane('TOP', ['ADC', 'TOP'])).toBe('TOP');
    expect(resolveOpggLane('MID', ['ADC', 'MID'])).toBe('MID');
    expect(resolveOpggLane('ADC', ['SUPPORT', 'ADC'])).toBe('ADC');
    expect(resolveOpggLane('ALL', ['SUPPORT', 'ADC'])).toBe('SUPPORT');
  });

  it('no permite que quien llama mute los traits cacheados', () => {
    const unknown = champion('UnknownTraitCopy', 'Unknown', ['Mage'], 2, 9);
    const firstResult = inferTraits(unknown);
    firstResult.push('heavyHeal');

    expect(inferTraits(unknown)).not.toContain('heavyHeal');
  });

  it('usa el heurístico de tags solo con campeones fuera del mapa (futuros lanzamientos)', () => {
    const newSkirmisher = champion('NewSkirmisher', 'NewSkirmisher', ['Fighter', 'Assassin'], 8, 2);
    const newMage = champion('NewMage', 'NewMage', ['Mage', 'Support'], 3, 9);
    const newTank = champion('NewTank', 'NewTank', ['Tank'], 5, 2);
    const newWarden = champion('NewWarden', 'NewWarden', ['Support'], 2, 8);
    const newGunner = champion('NewGunner', 'NewGunner', ['Marksman'], 9, 1);
    const newShade = champion('NewShade', 'NewShade', ['Assassin', 'Mage'], 7, 6);

    expect(inferLanes(newSkirmisher)).toEqual(['TOP', 'JUNGLE']);
    expect(inferLanes(newMage)).toEqual(['MID', 'SUPPORT']);
    expect(inferLanes(newTank)).toEqual(['TOP', 'JUNGLE']);
    expect(inferLanes(newWarden)).toEqual(['SUPPORT']);
    expect(inferLanes(newGunner)).toEqual(['ADC']);
    expect(inferLanes(newShade)).toEqual(['MID', 'JUNGLE']);
  });

  it('devuelve una copia para que nadie mute el mapa compartido', () => {
    const camille = champion('Camille', 'Camille', ['Fighter', 'Assassin'], 8, 2);
    const yasuo = champion('Yasuo', 'Yasuo', ['Fighter', 'Assassin']);

    const lanes = inferLanes(camille);
    lanes.push('ADC');
    inferLanes(yasuo).push('SUPPORT');

    expect(inferLanes(camille)).toEqual(['TOP']);
    expect(inferLanes(yasuo)).toEqual(['MID', 'TOP', 'ADC']);
  });

  it('nunca recomienda ítems que Riot marcó como no comprables', () => {
    const bruiser = champion('Sett', 'Sett', ['Fighter', 'Tank'], 8, 3);
    const enemy = champion('Darius', 'Darius', ['Fighter'], 9, 1);

    const data = dataset([bruiser, enemy]);
    const retired: ItemData = {
      id: '6630',
      nameEs: 'Goredrinker',
      nameEn: 'Goredrinker',
      plaintextEs: '',
      goldTotal: 3200,
      purchasable: false,
      tags: [],
      stats: {},
      maps: { '11': true },
      imageUrl: '',
    };
    data.itemsById = { '6630': retired };
    data.items = [retired];

    const build = getCounterBuild(bruiser, enemy, data);
    const usedIds = [
      ...build.coreItems.map((rec) => rec.item.id),
      ...build.orderedBuild.map((step) => step.item.id),
    ];

    expect(usedIds).not.toContain('6630');
  });
});
