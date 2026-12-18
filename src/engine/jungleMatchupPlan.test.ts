import { describe, expect, it } from 'vitest';
import { getJungleDuelKnowledge, hasKaynPathData } from './jungleMatchupPlan';
import type { ChampionData } from '../types/lol';

function champion(id: string): ChampionData {
  return {
    id,
    key: '1',
    nameEs: id,
    nameEn: id,
    titleEs: '',
    tags: ['Fighter'],
    info: { attack: 5, defense: 5, magic: 5, difficulty: 5 },
    stats: { hp: 1000, armor: 30, spellblock: 30, attackrange: 125, movespeed: 330 },
    imageUrl: '',
  };
}

describe('jungle evidence boundaries', () => {
  it('marks only the sourced Poppy vs Kayn interaction as conditional knowledge', () => {
    expect(getJungleDuelKnowledge(champion('Poppy'), champion('Kayn'))).toBe('conditional-known');
    expect(getJungleDuelKnowledge(champion('LeeSin'), champion('Karthus'))).toBe('unknown');
  });

  it('exposes Kayn path data only on its documented patch family', () => {
    expect(hasKaynPathData('16.24.1')).toBe(true);
    expect(hasKaynPathData('16.25.1')).toBe(false);
    expect(hasKaynPathData('latest')).toBe(false);
  });
});
