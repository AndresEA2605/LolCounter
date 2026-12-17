import { describe, expect, it } from 'vitest';
import { parseOpggTierHtml } from './opgg';

describe('parseOpggTierHtml', () => {
  it('extracts the OP.GG role, ranking and rate columns from champion rows', () => {
    const html = `
      <table><tbody>
        <tr>
          <td><span>1</span></td>
          <td><a href="/lol/champions/thresh/build/support?region=global"><strong>Thresh</strong></a></td>
          <td><svg></svg></td><td><svg></svg></td>
          <td align="center">51.05%</td><td align="center">13.03%</td><td align="center">11.25%</td>
        </tr>
        <tr>
          <td><span>2</span><svg><text>1</text></svg></td>
          <td><a href="/lol/champions/renata-glasc/build/support?region=global"><strong>Renata Glasc</strong></a></td>
          <td><svg></svg></td><td><svg></svg></td>
          <td>50.25%</td><td>1.82%</td><td>0.30%</td>
        </tr>
        <tr>
          <td>3</td><td><a href="/lol/champions/thresh/build/support"><strong>Thresh</strong></a></td>
          <td></td><td></td><td>51.05%</td><td>13.03%</td><td>11.25%</td>
        </tr>
      </tbody></table>`;

    expect(parseOpggTierHtml(html)).toEqual([
      {
        rank: 1,
        championSlug: 'thresh',
        championName: 'Thresh',
        winRate: 51.05,
        pickRate: 13.03,
        banRate: 11.25,
      },
      {
        rank: 2,
        championSlug: 'renata-glasc',
        championName: 'Renata Glasc',
        winRate: 50.25,
        pickRate: 1.82,
        banRate: 0.3,
      },
    ]);
  });
});
