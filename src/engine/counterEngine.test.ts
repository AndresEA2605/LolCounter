import { describe, expect, it } from 'vitest';
import { getCounterBuild, getCountersForChampion, getLaneThreatProfile, getPatchTierList, getTeamCounterBuild, inferLanes, inferTraits } from './counterEngine';
import { normalizeSearchText } from '../services/ddragon';
import { championToOpggSlug } from '../services/opgg';
import type { ChampionData, PatchDataset } from '../types/lol';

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

  it('computes lane threat difficulty and tactical rule for enemy champions', () => {
    const darius = champion('Darius', 'Darius', ['Fighter', 'Tank'], 9, 1);
    const threat = getLaneThreatProfile(darius);

    expect(threat.score).toBeGreaterThanOrEqual(70);
    expect(threat.level).toBe('hard');
    expect(threat.goldenRuleEs.length).toBeGreaterThan(10);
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
    const data = dataset([lux, sylas]);

    const build = getTeamCounterBuild(lux, [sylas], data);
    const firstRecall = build.orderedBuild.find((s) => s.stageEs === '1.º Back');
    expect(firstRecall).toBeUndefined();
    expect(build.gameplanEs.early).toContain('No compres cortacuras en tu primer back');
  });
});
