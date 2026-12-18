import { useEffect, useMemo, useState } from 'react';
import {
  Clock,
  Flame,
  Search,
  Sparkles,
  Swords,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { getTeamCounterBuild, inferLanes } from '../engine/counterEngine';
import { getUiText, type Lang } from '../i18n/translations';
import { normalizeSearchText } from '../services/ddragon';
import type { BuildStyle, ChampionData, KaynForm, Lane, PatchDataset } from '../types/lol';
import { buildOpggMatchupUrl, championToOpggSlug, fetchOpggBuild, type OpggBuildData, type OpggCoreBuild } from '../services/opgg';
import { localizeText } from '../i18n/localize';
import { GuideBubble } from './GuideBubble';
import { getJungleMatchupGamePlan } from '../engine/jungleMatchupPlan';
import { JunglePathingGuide } from './JunglePathingGuide';

interface InGameBuildPanelProps {
  dataset: PatchDataset;
  lang: Lang;
  showGuides: boolean;
  myChampion: ChampionData | null;
  preferredLane: { championId: string; lane: Lane } | null;
  onChangePreferredLane: (championId: string, lane: Lane) => void;
  enemyTeam: ChampionData[];
  onSelectMyChampion: (champ: ChampionData | null) => void;
  onChangeEnemyTeam: (team: ChampionData[]) => void;
}

function buildSignature(build: OpggCoreBuild): string {
  return [...build.itemIds].sort().join(':');
}

function chooseOpggCoreBuild(
  data: OpggBuildData,
  style: BuildStyle,
  dataset: PatchDataset,
  enemyDamage: { adPct: number; apPct: number },
): OpggCoreBuild | null {
  const options = data.coreBuilds ?? [];
  if (options.length === 0) return null;
  if (style === 'recommended') return options[0];

  const utilityIds = new Set(['3109', '3190', '3050', '3222', '3107', '2065', '3504', '4005', '3116', '3165', '3076', '3026']);
  const defensiveIds = new Set(['3157', '3102', '3156', '2504', '3143', '3110', '3026', '3190', '3047', '3111']);
  const score = (option: OpggCoreBuild) => {
    let total = 0;
    for (const id of option.itemIds) {
      const item = dataset.itemsById[id];
      if (!item) continue;
      const stats = item.stats;
      const attack = (stats.FlatMagicDamageMod ?? 0) * 0.1 +
        (stats.FlatPhysicalDamageMod ?? 0) * 0.1 +
        (stats.FlatCritChanceMod ?? 0) * 100 +
        (stats.PercentAttackSpeedMod ?? 0) * 25 +
        (stats.PercentArmorPenetrationMod ?? 0) * 40 +
        (stats.PercentMagicPenetrationMod ?? 0) * 40;
      const defense = (stats.FlatHPPoolMod ?? 0) * 0.015 +
        (stats.FlatArmorMod ?? 0) * (enemyDamage.adPct >= enemyDamage.apPct ? 0.7 : 0.2) +
        (stats.FlatSpellBlockMod ?? 0) * (enemyDamage.apPct > enemyDamage.adPct ? 0.7 : 0.2) +
        (defensiveIds.has(id) ? 3 : 0);
      const utility = (utilityIds.has(id) ? 4 : 0) +
        (item.tags.some((tag) => /Support|AbilityHaste|Mana|Heal|Shield/i.test(tag)) ? 1 : 0);
      total += style === 'damage' ? attack : style === 'defensive' ? defense : utility;
    }
    return total + Math.log10(Math.max(1, option.games ?? 1)) * 0.05;
  };

  const recommendedSignature = buildSignature(options[0]);
  const alternative = [...options]
    .filter((option) => buildSignature(option) !== recommendedSignature)
    .map((option) => ({ option, score: score(option) }))
    .sort((a, b) => b.score - a.score)[0];
  if (!alternative || alternative.score < (style === 'damage' ? 1 : 2)) return null;
  return alternative.option;
}

export function InGameBuildPanel({
  dataset,
  lang,
  showGuides,
  myChampion,
  preferredLane,
  onChangePreferredLane,
  enemyTeam,
  onSelectMyChampion,
  onChangeEnemyTeam,
}: InGameBuildPanelProps) {
  const t = getUiText(lang);
  const buildStyleOptions: Array<{ value: BuildStyle; label: string }> = [
    { value: 'recommended', label: lang === 'en' ? 'Recommended' : 'Recomendada' },
    { value: 'defensive', label: lang === 'en' ? 'Defensive' : 'Defensiva' },
    { value: 'damage', label: lang === 'en' ? 'Damage' : 'Daño' },
    { value: 'utility', label: lang === 'en' ? 'Utility' : 'Utilidad' },
  ];
  const [opggBuild, setOpggBuild] = useState<OpggBuildData | null>(null);
  const [opggBuildFailedKey, setOpggBuildFailedKey] = useState<string | null>(null);
  const [pickTarget, setPickTarget] = useState<'me' | 'enemy'>(() =>
    myChampion ? 'enemy' : 'me',
  );
  const [gridQuery, setGridQuery] = useState('');
  const [buildStyle, setBuildStyle] = useState<BuildStyle>('recommended');
  const [kaynFormChoice, setKaynFormChoice] = useState<{ championId: string; form: KaynForm } | null>(null);
  const kaynForm = myChampion?.id === 'Kayn' && kaynFormChoice?.championId === 'Kayn'
    ? kaynFormChoice.form
    : null;
  const activeLane = myChampion
    ? preferredLane?.championId === myChampion.id
      ? preferredLane.lane
      : inferLanes(myChampion)[0] ?? 'MID'
    : 'MID';

  const teamAnalysis = useMemo(() => {
    if (enemyTeam.length === 0) return null;
    // Compute team damage & threats even before myChampion is chosen
    return getTeamCounterBuild(myChampion ?? enemyTeam[0], enemyTeam, dataset, activeLane, buildStyle, kaynForm ?? 'rhaast');
  }, [myChampion, enemyTeam, dataset, activeLane, buildStyle, kaynForm]);

  const activeOpggBuild = myChampion && opggBuild &&
    opggBuild?.championSlug === championToOpggSlug(myChampion.nameEn) &&
    opggBuild.lane === activeLane
      ? opggBuild
      : null;

  const selectedOpggCoreBuild = useMemo(
    () => activeOpggBuild && teamAnalysis && myChampion?.id !== 'Kayn'
      ? chooseOpggCoreBuild(activeOpggBuild, buildStyle, dataset, teamAnalysis.teamDamageProfile)
      : null,
    [activeOpggBuild, teamAnalysis, buildStyle, dataset, myChampion],
  );

  const buildStyleDescription: Record<BuildStyle, string> = {
    recommended: activeOpggBuild && selectedOpggCoreBuild
      ? lang === 'en' ? 'Most common core build for this champion and position on OP.GG.' : 'N\u00FAcleo m\u00E1s frecuente en OP.GG para este campe\u00F3n y posici\u00F3n.'
      : lang === 'en' ? 'Local role-aware fallback; no usable OP.GG core build was returned.' : 'Alternativa local seg\u00FAn el rol; OP.GG no devolvi\u00F3 un n\u00FAcleo utilizable.',
    defensive: selectedOpggCoreBuild && buildStyle === 'defensive'
      ? lang === 'en' ? 'Defensive alternative found in this position’s OP.GG builds.' : 'Variante defensiva encontrada entre las builds de esta posición en OP.GG.'
      : lang === 'en' ? 'Heuristic option: moves a defensive answer earlier for the enemy team damage.' : 'Opción heurística: adelanta una respuesta defensiva según el daño rival.',
    damage: selectedOpggCoreBuild && buildStyle === 'damage'
      ? lang === 'en' ? 'Offensive alternative found in this position’s OP.GG builds.' : 'Variante ofensiva encontrada entre las builds de esta posición en OP.GG.'
      : lang === 'en' ? 'Heuristic option: prioritizes champion damage, with less room for defense and utility.' : 'Opción heurística: prioriza el daño y deja menos espacio para defensa y utilidad.',
    utility: selectedOpggCoreBuild && buildStyle === 'utility'
      ? lang === 'en' ? 'Utility alternative found in this position’s OP.GG builds.' : 'Variante de utilidad encontrada entre las builds de esta posición en OP.GG.'
      : lang === 'en' ? 'Heuristic option: prioritizes control, healing, shields, anti-heal, or effects that fit this champion.' : 'Opción heurística: prioriza control, curación, escudos, anti-curación o efectos acordes al campeón.',
  };

  const build = useMemo(() => {
    if (!myChampion || enemyTeam.length === 0) return null;
    if (myChampion.id === 'Kayn' && !kaynForm) return null;
    if (!teamAnalysis) return null;
    if (!activeOpggBuild) return teamAnalysis;

    const bootIds = new Set(['3006', '3009', '3020', '3047', '3111', '3117', '3158']);
    const excludedOpggIds = new Set([
      '2003', '2010', '2031', '2033', '2055',
      '1054', '1055', '1056', '1082', '1083',
      '1101', '1102', '1103', '3865', '3869', '3870', '3871', '3876', '3877',
      ...bootIds,
    ]);
    const opggItems = activeOpggBuild.itemIds
      .map((id) => dataset.itemsById[id])
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    const opggCoreItems = (selectedOpggCoreBuild?.itemIds ?? [])
      .map((id) => dataset.itemsById[id])
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .filter((item) => !excludedOpggIds.has(item.id) && item.goldTotal >= 1800)
      .map((item, index) => ({
        item,
        category: 'core' as const,
        priority: index + 1,
        reasonEs: lang === 'en'
          ? `Popular OP.GG build for ${myChampion.nameEn}.`
          : `Build popular en OP.GG para ${myChampion.nameEs}.`,
      }));

    const jungleStarterIds = new Set(['1101', '1102', '1103']);
    const supportStarterIds = new Set(['3865', '3869', '3870', '3871', '3876', '3877']);
    const laneStarterIds = activeLane === 'JUNGLE'
      ? jungleStarterIds
      : activeLane === 'SUPPORT'
        ? supportStarterIds
        : new Set(['1054', '1055', '1056']);
    const opggStarter = (activeOpggBuild.starterItemIds ?? [])
      .map((id) => dataset.itemsById[id])
      .find((item) => item && laneStarterIds.has(item.id)) ??
      opggItems.find((item) => laneStarterIds.has(item.id));
    const opggBoots = (activeOpggBuild.bootItemIds ?? [])
      .map((id) => dataset.itemsById[id])
      .find((item) => item && bootIds.has(item.id)) ??
      opggItems.find((item) => bootIds.has(item.id));
    let coreIndex = 0;
    const orderedBuild = teamAnalysis.orderedBuild
      .map((step) => {
        if (step.stageEs === 'Inicial' && opggStarter) {
          return {
            ...step,
            item: opggStarter,
            reasonEs: `Inicio observado en OP.GG para ${myChampion.nameEs} en ${activeLane}.`,
            reasonEn: `OP.GG observed starter for ${myChampion.nameEn} in ${activeLane}.`,
          };
        }
        if (step.stageEs === 'Botas' && opggBoots) {
          return {
            ...step,
            item: opggBoots,
            reasonEs: `Botas observadas en OP.GG para ${myChampion.nameEs} en ${activeLane}.`,
            reasonEn: `OP.GG observed boots for ${myChampion.nameEn} in ${activeLane}.`,
          };
        }
        if (!step.isMatchupSpecific && step.item.goldTotal >= 1800 && opggCoreItems[coreIndex]) {
          const coreItem = opggCoreItems[coreIndex++].item;
          return {
            ...step,
            item: coreItem,
            reasonEs: `Objeto principal observado en OP.GG para ${myChampion.nameEs} en ${activeLane}.`,
            reasonEn: `OP.GG observed core item for ${myChampion.nameEn} in ${activeLane}.`,
          };
        }
        return step;
      })
      .map((step, index, steps) => ({
        ...step,
        cumulativeGold: steps.slice(0, index + 1).reduce((gold, itemStep) => gold + itemStep.item.goldTotal, 0),
      }));

    const uniqueSteps = orderedBuild.filter((step, index, steps) =>
      steps.findIndex((candidate) => candidate.item.id === step.item.id) === index,
    ).map((step, index, steps) => ({
      ...step,
      stepNumber: index + 1,
      cumulativeGold: steps.slice(0, index + 1).reduce((gold, itemStep) => gold + itemStep.item.goldTotal, 0),
    }));

    return {
      ...teamAnalysis,
      coreItems: opggCoreItems.length > 0 ? opggCoreItems : teamAnalysis.coreItems,
      orderedBuild: uniqueSteps,
    };
  }, [myChampion, enemyTeam.length, teamAnalysis, activeOpggBuild, selectedOpggCoreBuild, dataset, lang, activeLane, kaynForm]);
  const hasPositionSpecificStats = Boolean(activeOpggBuild && selectedOpggCoreBuild);
  const jungleGamePlan = myChampion && activeLane === 'JUNGLE' && enemyTeam[0]
    ? getJungleMatchupGamePlan(myChampion, enemyTeam[0], lang)
    : null;

  const opggMatchupUrl = useMemo(() => {
    if (!myChampion) return null;
    return buildOpggMatchupUrl(myChampion.nameEn, enemyTeam[0]?.nameEn, activeLane);
  }, [myChampion, enemyTeam, activeLane]);

  const opggBuildRequestKey = myChampion ? `${myChampion.id}:${activeLane}` : '';
  const opggBuildFailed =
    opggBuildFailedKey !== null && opggBuildFailedKey === opggBuildRequestKey;

  useEffect(() => {
    if (!myChampion) return;
    let active = true;
    const requestKey = opggBuildRequestKey;
    fetchOpggBuild(myChampion.nameEn, activeLane)
      .then((data) => {
        if (active) {
          setOpggBuild(data);
          setOpggBuildFailedKey(null);
        }
      })
      .catch(() => {
        if (active) {
          setOpggBuild(null);
          setOpggBuildFailedKey(requestKey);
        }
      });
    return () => {
      active = false;
    };
  }, [myChampion, activeLane, opggBuildRequestKey]);

  const filteredChampions = useMemo(() => {
    const q = normalizeSearchText(gridQuery);
    if (!q) return dataset.champions;
    return dataset.champions.filter(
      (c) =>
        normalizeSearchText(c.nameEs).includes(q) ||
        normalizeSearchText(c.nameEn).includes(q) ||
        normalizeSearchText(c.id).includes(q),
    );
  }, [dataset.champions, gridQuery]);

  const handleGridChampionClick = (champ: ChampionData) => {
    if (pickTarget === 'me') {
      if (enemyTeam.some((e) => e.id === champ.id)) return;
      onSelectMyChampion(champ);
      setPickTarget('enemy');
      setGridQuery('');
      return;
    }

    if (myChampion?.id === champ.id) return;
    if (enemyTeam.some((e) => e.id === champ.id)) {
      onChangeEnemyTeam(enemyTeam.filter((e) => e.id !== champ.id));
      return;
    }
    if (enemyTeam.length >= 5) return;
    onChangeEnemyTeam([...enemyTeam, champ]);
  };

  const handleRemoveEnemy = (id: string) => {
    onChangeEnemyTeam(enemyTeam.filter((c) => c.id !== id));
    setPickTarget('enemy');
  };


  return (
    <div className="build-dashboard">
      {/* Matchup Selection Card */}
      <section className="surface-card matchup-selection-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <h2
              style={{
                margin: 0,
                fontSize: '1.15rem',
                fontWeight: 800,
                color: 'var(--ink-primary)',
              }}
            >
              {t.inGameTitle}
            </h2>
            <p
              style={{
                margin: '3px 0 0',
                fontSize: '0.84rem',
                color: 'var(--ink-secondary)',
                fontWeight: 500,
              }}
            >
              {t.inGameSubtitle.replace('{version}', dataset.version)}
            </p>
          </div>

        </div>


        {/* Compact Selected Slots */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {/* My Champion Slot */}
          <div
            onClick={() => setPickTarget('me')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setPickTarget('me');
              }
            }}
            className="soft-tile"
            style={{
              padding: '9px 12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              cursor: 'pointer',
              border:
                pickTarget === 'me'
                  ? '1.5px solid var(--accent-mint)'
                  : '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
              {myChampion ? (
                <>
                  <img
                    src={myChampion.imageUrl}
                    alt={myChampion.nameEs}
                    width={34}
                    height={34}
                    style={{ borderRadius: '50%', border: '2px solid var(--accent-mint)', objectFit: 'cover' }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent-mint)', textTransform: 'uppercase' }}>
                      {t.yourChampion}
                    </div>
                    <div style={{ fontWeight: 800, fontSize: '0.9rem', color: 'var(--ink-primary)' }}>
                      {lang === 'en' ? myChampion.nameEn : myChampion.nameEs}
                    </div>
                  </div>
                </>
              ) : (
                <div>
                  <div style={{ fontSize: '0.66rem', fontWeight: 800, color: 'var(--accent-mint)', textTransform: 'uppercase' }}>
                    {t.yourChampion}
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                    {lang === 'en' ? 'Click a champion below...' : 'Elige un campeón abajo...'}
                  </div>
                </div>
              )}
            </div>

            {myChampion && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectMyChampion(null);
                  setPickTarget('me');
                }}
                aria-label={t.changeChampion}
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: '50%',
                  width: 26,
                  height: 26,
                  color: 'var(--ink-secondary)',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <X size={13} />
              </button>
            )}
          </div>

          {myChampion && (
            <label
              className="soft-tile"
              onClick={(event) => event.stopPropagation()}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '9px 12px',
                color: 'var(--ink-secondary)',
                fontSize: '0.78rem',
                fontWeight: 700,
              }}
            >
              <span>{lang === 'en' ? 'Your position' : 'Tu posición'}</span>
              <select
                aria-label={lang === 'en' ? 'Your position' : 'Tu posición'}
                value={activeLane}
                onChange={(event) => onChangePreferredLane(myChampion.id, event.target.value as Lane)}
                style={{
                  minWidth: 135,
                  padding: '7px 10px',
                  borderRadius: 10,
                  border: '1px solid var(--border-subtle)',
                  background: 'var(--bg-surface)',
                  color: 'var(--ink-primary)',
                  font: 'inherit',
                }}
              >
                {(['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT'] as const).map((lane) => {
                  const labels: Record<Lane, string> = {
                    TOP: t.laneTop,
                    JUNGLE: t.laneJungle,
                    MID: t.laneMid,
                    ADC: t.laneAdc,
                    SUPPORT: t.laneSupport,
                  };
                  return <option key={lane} value={lane}>{labels[lane]}</option>;
                })}
              </select>
            </label>
          )}

          {/* Enemy Team Slots (1 to 5) */}
          <div
            onClick={() => setPickTarget('enemy')}
            className="soft-tile"
            style={{
              padding: '10px 12px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
              cursor: 'pointer',
              border:
                pickTarget === 'enemy'
                  ? '1.5px solid var(--accent-violet)'
                  : '1px solid var(--border-subtle)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Users size={14} color="var(--accent-violet)" />
                <span style={{ fontSize: '0.72rem', fontWeight: 800, textTransform: 'uppercase', color: 'var(--accent-violet)' }}>
                  {`${t.enemyTeamLabel} (${enemyTeam.length}/5)`}
                </span>
              </div>

              {enemyTeam.length > 0 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onChangeEnemyTeam([]);
                    setPickTarget('enemy');
                  }}
                  className="secondary-pill-btn"
                  style={{ padding: '3px 9px', fontSize: '0.7rem' }}
                >
                  <Trash2 size={11} />
                  <span>{t.clearLabel}</span>
                </button>
              )}
            </div>

            {enemyTeam.length === 0 ? (
              <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                {t.enemyTeamEmpty}
              </div>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {enemyTeam.map((enemy, idx) => {
                  const name = lang === 'en' ? enemy.nameEn : enemy.nameEs;
                  return (
                    <div
                      key={enemy.id}
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '3px 6px 3px 4px',
                        borderRadius: 999,
                        background: 'var(--bg-surface)',
                        border: `1.5px solid ${idx === 0 ? 'var(--accent-violet)' : 'var(--border-subtle)'}`,
                      }}
                    >
                      <img
                        src={enemy.imageUrl}
                        alt={name}
                        width={22}
                        height={22}
                        style={{ borderRadius: '50%', objectFit: 'cover' }}
                      />
                      <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                        {name}
                      </span>
                      {idx === 0 && (
                        <span
                          style={{
                            fontSize: '0.6rem',
                            fontWeight: 800,
                            padding: '1px 5px',
                            borderRadius: 999,
                            background: 'var(--accent-violet-soft)',
                            color: 'var(--accent-violet)',
                          }}
                        >
                          {activeLane === 'JUNGLE'
                            ? lang === 'en' ? 'Jungle matchup' : 'Rival de jungla'
                            : t.laneLabel}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveEnemy(enemy.id);
                        }}
                        aria-label={`Quitar ${name}`}
                        style={{
                          background: 'var(--bg-soft)',
                          border: 'none',
                          borderRadius: '50%',
                          width: 18,
                          height: 18,
                          color: 'var(--ink-secondary)',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <X size={11} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Mode Toggle + Search + Full Champion Icon Grid */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <GuideBubble
            show={showGuides && (!myChampion || enemyTeam.length === 0)}
            tone={!myChampion ? 'mint' : 'violet'}
            text={
              !myChampion
                ? lang === 'en'
                  ? 'Step 1: Tap your champion in the grid below'
                  : 'Paso 1: Toca tu campeón en la cuadrícula'
                : lang === 'en'
                  ? activeLane === 'JUNGLE'
                    ? 'Step 2: Add your jungle matchup first, then the rest of the enemy team'
                    : 'Step 2: Tap your lane opponent first (up to 5 enemies)'
                  : activeLane === 'JUNGLE'
                    ? 'Paso 2: Elige primero a tu rival de jungla y luego al resto del equipo enemigo'
                    : 'Paso 2: Toca primero a tu rival de l\u00ednea (hasta 5 enemigos)'
            }
          />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
            <button
              type="button"
              onClick={() => setPickTarget('me')}
              className={`filter-pill ${pickTarget === 'me' ? 'active' : ''}`}
              style={{ justifyContent: 'center', padding: '7px 10px', fontSize: '0.76rem' }}
            >
              {myChampion
                ? (lang === 'en' ? '1. Mine ✓' : '1. Tuyo ✓')
                : (lang === 'en' ? '1. Pick Mine' : '1. Tu Campeón')}
            </button>
            <button
              type="button"
              onClick={() => setPickTarget('enemy')}
              className={`filter-pill ${pickTarget === 'enemy' ? 'active' : ''}`}
              style={{ justifyContent: 'center', padding: '7px 10px', fontSize: '0.76rem' }}
            >
              {lang === 'en' ? `2. Enemies (${enemyTeam.length}/5)` : `2. Enemigos (${enemyTeam.length}/5)`}
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '0 12px',
              background: 'var(--bg-soft)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 'var(--radius-sm)',
            }}
          >
            <Search size={15} color="var(--ink-secondary)" style={{ flexShrink: 0 }} />
            <input
              type="text"
              value={gridQuery}
              onChange={(e) => setGridQuery(e.target.value)}
              placeholder={
                pickTarget === 'me'
                  ? t.yourChampPlaceholder
                  : t.enemyChampPlaceholder
              }
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--ink-primary)',
                padding: '9px 0',
                fontSize: '0.84rem',
                fontWeight: 500,
              }}
            />
            {gridQuery && (
              <button
                type="button"
                onClick={() => setGridQuery('')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--ink-secondary)',
                  cursor: 'pointer',
                  padding: 2,
                  display: 'inline-flex',
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* All Champions Grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(56px, 1fr))',
              gap: 6,
              maxHeight: 330,
              overflowY: 'auto',
              paddingRight: 4,
            }}
          >
            {filteredChampions.map((champ) => {
              const name = lang === 'en' ? champ.nameEn : champ.nameEs;
              const isMe = myChampion?.id === champ.id;
              const enemyIdx = enemyTeam.findIndex((e) => e.id === champ.id);
              const isEnemy = enemyIdx !== -1;
              const disabledForMode =
                (pickTarget === 'me' && isEnemy) ||
                (pickTarget === 'enemy' && isMe) ||
                (pickTarget === 'enemy' && !isEnemy && enemyTeam.length >= 5);

              return (
                <button
                  key={champ.id}
                  type="button"
                  onClick={() => handleGridChampionClick(champ)}
                  disabled={disabledForMode}
                  title={name}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    padding: '6px 4px',
                    borderRadius: 12,
                    background: isMe
                      ? 'var(--accent-mint-soft)'
                      : isEnemy
                        ? 'var(--accent-violet-soft)'
                        : 'var(--bg-soft)',
                    border: isMe
                      ? '1.5px solid var(--accent-mint)'
                      : isEnemy
                        ? '1.5px solid var(--accent-violet)'
                        : '1px solid transparent',
                    opacity: disabledForMode ? 0.35 : 1,
                    cursor: disabledForMode ? 'not-allowed' : 'pointer',
                    position: 'relative',
                  }}
                >
                  <img
                    src={champ.imageUrl}
                    alt={name}
                    width={38}
                    height={38}
                    style={{ borderRadius: 10, objectFit: 'cover', display: 'block' }}
                    loading="lazy"
                  />
                  {(isMe || isEnemy) && (
                    <span
                      style={{
                        position: 'absolute',
                        top: 2,
                        right: 2,
                        padding: '1px 4px',
                        borderRadius: 999,
                        fontSize: '0.56rem',
                        fontWeight: 800,
                        background: isMe ? 'var(--accent-mint)' : 'var(--accent-violet)',
                        color: '#ffffff',
                      }}
                    >
                      {isMe ? (lang === 'en' ? 'YOU' : 'TÚ') : `E${enemyIdx + 1}`}
                    </span>
                  )}
                  <span
                    style={{
                      width: '100%',
                      fontSize: '0.66rem',
                      fontWeight: 600,
                      color: 'var(--ink-primary)',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      textAlign: 'center',
                    }}
                  >
                    {name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {!teamAnalysis ? (
        <section
          className="surface-card compact-matchup-empty"
          style={{
            padding: '28px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="pastel-badge pastel-mint" style={{ width: 48, height: 48, borderRadius: 16 }}>
              <Swords size={22} />
            </div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.1rem', color: 'var(--ink-primary)' }}>
                {t.selectBothTitle}
              </div>
              <p style={{ margin: '2px 0 0', color: 'var(--ink-secondary)', fontSize: '0.86rem' }}>
                {t.selectBothDesc}
              </p>
            </div>
          </div>

          <div className="grid-items" style={{ gap: 10 }}>
            <div
              className="soft-tile"
              style={{
                padding: '12px 14px',
                border: myChampion ? '1.5px solid var(--accent-mint)' : '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-mint)' }}>
                {lang === 'en' ? 'STEP 1' : 'PASO 1'}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink-primary)', marginTop: 2 }}>
                {myChampion
                  ? `${lang === 'en' ? myChampion.nameEn : myChampion.nameEs} ✓`
                  : t.yourChampion}
              </div>
            </div>

            <div
              className="soft-tile"
              style={{
                padding: '12px 14px',
                border: enemyTeam.length > 0 ? '1.5px solid var(--accent-violet)' : '1px solid var(--border-subtle)',
              }}
            >
              <div style={{ fontSize: '0.72rem', fontWeight: 800, color: 'var(--accent-violet)' }}>
                {lang === 'en' ? 'STEP 2' : 'PASO 2'}
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem', color: 'var(--ink-primary)', marginTop: 2 }}>
                {lang === 'en'
                  ? `Enemy Team (${enemyTeam.length}/5)`
                  : `Equipo Enemigo (${enemyTeam.length}/5)`}
              </div>
            </div>
          </div>
        </section>
      ) : (
        <div className="build-results" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Matchup & Team Damage Profile Hero Summary (Shows immediately when enemies are picked!) */}
          <section className="surface-card" style={{ padding: 20 }}>
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                marginBottom: 14,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center' }}>
                  {myChampion && (
                    <img
                      src={myChampion.imageUrl}
                      alt={myChampion.nameEs}
                      width={46}
                      height={46}
                      style={{
                        borderRadius: '50%',
                        border: '2px solid var(--accent-mint)',
                        boxShadow: 'var(--shadow-soft)',
                      }}
                    />
                  )}
                  {teamAnalysis.enemyTeam.map((en, idx) => (
                    <img
                      key={en.id}
                      src={en.imageUrl}
                      alt={en.nameEs}
                      width={38}
                      height={38}
                      style={{
                        borderRadius: '50%',
                        border: '2px solid var(--avatar-ring)',
                        marginLeft: myChampion || idx > 0 ? -10 : 0,
                        boxShadow: 'var(--shadow-soft)',
                      }}
                    />
                  ))}
                </div>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--ink-primary)' }}>
                    {myChampion
                      ? `${lang === 'en' ? myChampion.nameEn : myChampion.nameEs} vs `
                      : `${t.enemyTeamName}: `}
                    {teamAnalysis.enemyTeam.length > 1
                      ? `${teamAnalysis.enemyTeam.length} ${t.enemiesLabel}`
                      : lang === 'en'
                        ? teamAnalysis.enemyChampion.nameEn
                        : teamAnalysis.enemyChampion.nameEs}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                    {t.recommendedStrategy} {teamAnalysis.patch}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {teamAnalysis.threatTags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: '0.73rem',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: 999,
                      background: 'var(--danger-soft)',
                      color: 'var(--danger)',
                    }}
                  >
                    {localizeText(tag, lang)}
                  </span>
                ))}
              </div>
            </div>

            {/* AD / AP Team Damage Split Bar */}
            <div className="soft-tile" style={{ padding: '10px 12px', marginBottom: 12 }} title={lang === 'en' ? 'Heuristic index based on champion ratings and archetypes; not a measured damage share.' : 'Índice heurístico basado en valoraciones y arquetipos; no es una proporción de daño medida.'}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  marginBottom: 6,
                }}
              >
                <span style={{ color: 'var(--accent-amber)' }}>
                  {lang === 'en' ? 'Physical tendency (AD)' : 'Tendencia física (AD)'} · {teamAnalysis.teamDamageProfile.adPct}%
                </span>
                <span style={{ color: 'var(--accent-mint)' }}>
                  {teamAnalysis.teamDamageProfile.apPct}% · {lang === 'en' ? 'Magic tendency (AP)' : 'Tendencia mágica (AP)'}
                </span>
              </div>
              <div
                style={{
                  width: '100%',
                  height: 8,
                  borderRadius: 999,
                  background: 'var(--accent-mint)',
                  overflow: 'hidden',
                  display: 'flex',
                }}
              >
                <div
                  style={{
                    width: `${teamAnalysis.teamDamageProfile.adPct}%`,
                    height: '100%',
                    background: 'var(--accent-amber)',
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>

            {myChampion && build ? (
              <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--ink-primary)', fontWeight: 500 }}>
                {lang === 'en' ? build.matchupSummaryEn : build.matchupSummaryEs}
              </p>
            ) : (
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: 12,
                  background: 'var(--accent-violet-soft)',
                  color: 'var(--accent-violet)',
                  fontSize: '0.84rem',
                  fontWeight: 700,
                }}
              >
                {myChampion?.id === 'Kayn' && !kaynForm
                  ? (lang === 'en'
                    ? 'Choose Kayn’s form below. Red and Blue Kayn need different item paths.'
                    : 'Elige abajo la forma de Kayn. Kayn Rojo y Azul necesitan rutas distintas.')
                  : (lang === 'en'
                    ? 'Select "Your champion" above to generate a role-aware item plan against this team.'
                    : 'Elige "Tu campe\u00f3n" arriba para generar un plan de objetos seg\u00fan tu posici\u00f3n y este equipo.')}
              </div>
            )}
          </section>

          {myChampion?.id === 'Kayn' && (
            <section className="surface-card" style={{ padding: 16 }}>
              <div style={{ fontWeight: 800, color: 'var(--ink-primary)', marginBottom: 8 }}>
                {lang === 'en' ? 'Which Kayn form are you building?' : '¿Qu\u00e9 forma de Kayn vas a jugar?'}
              </div>
              <div className="filter-pills-row" role="group" aria-label={lang === 'en' ? 'Kayn form' : 'Forma de Kayn'}>
                {([
                  { value: 'rhaast', es: 'Kayn Rojo · Rhaast', en: 'Red Kayn · Rhaast' },
                  { value: 'shadow-assassin', es: 'Kayn Azul · Asesino Sombrío', en: 'Blue Kayn · Shadow Assassin' },
                ] as const).map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    className={`filter-pill ${kaynForm === option.value ? 'active' : ''}`}
                    aria-pressed={kaynForm === option.value}
                    onClick={() => setKaynFormChoice({ championId: 'Kayn', form: option.value })}
                  >
                    {lang === 'en' ? option.en : option.es}
                  </button>
                ))}
              </div>
              <p style={{ margin: '8px 0 0', fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
                {lang === 'en'
                  ? 'The form changes Kayn’s role in fights and his core items.'
                  : 'La forma cambia el papel de Kayn en las peleas y sus objetos principales.'}
              </p>
            </section>
          )}

          {build && (
            <>
          <section className="surface-card" style={{ padding: 16 }}>
            <div style={{ fontWeight: 800, color: 'var(--ink-primary)', marginBottom: 8 }}>
              {lang === 'en' ? 'Choose a build focus' : 'Elige el enfoque de la build'}
            </div>
            <div className="filter-pills-row" role="group" aria-label={lang === 'en' ? 'Build focus' : 'Enfoque de build'}>
              {buildStyleOptions.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  className={`filter-pill ${buildStyle === option.value ? 'active' : ''}`}
                  aria-pressed={buildStyle === option.value}
                  onClick={() => setBuildStyle(option.value)}
                >
                  {option.label}
                </button>
              ))}
            </div>
            <p style={{ margin: '8px 0 0', fontSize: '0.76rem', color: 'var(--ink-secondary)' }} role="status">
              {buildStyleDescription[buildStyle]}
              {selectedOpggCoreBuild && (
                <span>
                  {' · '}{selectedOpggCoreBuild.pickRate?.toFixed(1) ?? '—'}% {lang === 'en' ? 'pick' : 'de selección'}
                  {' · '}{selectedOpggCoreBuild.winRate?.toFixed(1) ?? '—'}% WR
                  {' · '}{selectedOpggCoreBuild.games?.toLocaleString(lang === 'en' ? 'en-US' : 'es-ES') ?? '—'} {lang === 'en' ? 'games' : 'partidas'}
                </span>
              )}
            </p>
          </section>

          {/* Exact Step-by-Step Purchase Order */}
          <section className="surface-card" style={{ padding: 20 }}>
            <GuideBubble
              show={showGuides}
              tone="violet"
              text={
                lang === 'en'
                  ? 'Follow steps 1 → 6 from left to right; purple steps counter this matchup'
                  : 'Sigue el orden del 1 al 6: los pasos morados son clave contra este rival'
              }
            />
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 14, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div className="pastel-badge pastel-violet">
                  <Swords size={20} />
                </div>
                <div>
                  <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
                    {lang === 'en'
                      ? `${hasPositionSpecificStats ? 'OP.GG purchase order' : 'Suggested purchase route'} (vs ${build.enemyChampion.nameEn})`
                      : `${hasPositionSpecificStats ? 'Orden de compra de OP.GG' : 'Ruta de compra sugerida'} (vs ${build.enemyChampion.nameEs})`}
                  </h3>
                  <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)' }}>
                    {hasPositionSpecificStats
                      ? (lang === 'en'
                        ? 'Based on the selected champion, position and available OP.GG sample.'
                        : 'Basada en el campe\u00f3n, la posici\u00f3n y la muestra disponible de OP.GG.')
                      : (lang === 'en'
                        ? 'Local role and champion archetype suggestion; adjust it to the game.'
                        : 'Sugerencia local por posici\u00f3n y arquetipo; aj\u00fastala a la partida.')}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {opggMatchupUrl && (
                  <a
                    href={opggMatchupUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="secondary-pill-btn"
                    style={{ textDecoration: 'none', fontSize: '0.72rem' }}
                  >
                    {lang === 'en'
                      ? `OP.GG vs ${build.enemyChampion.nameEn} ↗`
                      : `OP.GG vs ${build.enemyChampion.nameEs} ↗`}
                  </a>
                )}
                {activeOpggBuild?.sourceUrl && (
                  <a
                    href={activeOpggBuild.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="secondary-pill-btn"
                    style={{ textDecoration: 'none', fontSize: '0.72rem' }}
                  >
                    OP.GG Build ↗
                  </a>
                )}
              </div>

              {opggBuildFailed && (
                <p
                  role="status"
                  style={{
                    margin: '8px 0 0',
                    fontSize: '0.75rem',
                    fontWeight: 600,
                    color: '#b45309',
                  }}
                >
                  {t.opggUnavailable}
                </p>
              )}
            </div>

            {/* Visual Quick Strip: 1 -> 2 -> 3 -> 4 -> 5 -> 6 */}
            <div
              className="soft-tile"
              style={{
                padding: '12px 14px',
                marginBottom: 14,
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                overflowX: 'auto',
              }}
            >
              {build.orderedBuild.map((step, idx) => {
                const primaryName = lang === 'en' ? step.item.nameEn : step.item.nameEs;
                const stageLabel = lang === 'en' ? step.stageEn : step.stageEs;
                return (
                  <div
                    key={`strip-${step.stepNumber}-${step.item.id}`}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: 4,
                        minWidth: 52,
                      }}
                    >
                      <div style={{ position: 'relative' }}>
                        <img
                          src={step.item.imageUrl}
                          alt={primaryName}
                          width={40}
                          height={40}
                          title={primaryName}
                          style={{
                            borderRadius: 11,
                            border: step.isMatchupSpecific
                              ? '2px solid var(--accent-violet)'
                              : '1px solid var(--border-subtle)',
                            display: 'block',
                          }}
                        />
                        <span
                          style={{
                            position: 'absolute',
                            top: -5,
                            right: -5,
                            width: 17,
                            height: 17,
                            borderRadius: '50%',
                            background: step.isMatchupSpecific ? 'var(--accent-violet)' : 'var(--pill-active-bg)',
                            color: 'var(--pill-active-ink)',
                            fontSize: '0.62rem',
                            fontWeight: 800,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          {step.stepNumber}
                        </span>
                      </div>
                      <span
                        style={{
                          fontSize: '0.65rem',
                          fontWeight: 700,
                          color: step.isMatchupSpecific ? 'var(--accent-violet)' : 'var(--ink-secondary)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {stageLabel}
                      </span>
                    </div>
                    {idx < build.orderedBuild.length - 1 && (
                      <span
                        aria-hidden="true"
                        style={{
                          color: 'var(--ink-muted)',
                          fontWeight: 800,
                          fontSize: '0.85rem',
                          marginBottom: 16,
                        }}
                      >
                        →
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Clean 1-Column Sequential List */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {build.orderedBuild.map((step) => {
                const primaryName = lang === 'en' ? step.item.nameEn : step.item.nameEs;
                const stageLabel = lang === 'en' ? step.stageEn : step.stageEs;
                const reasonText = lang === 'en' ? step.reasonEn : localizeText(step.reasonEs, lang);

                return (
                  <div
                    key={`${step.stepNumber}-${step.item.id}`}
                    className="soft-tile"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 12,
                      padding: '11px 14px',
                      border: step.isMatchupSpecific
                        ? '1.5px solid var(--border-strong)'
                        : '1px solid var(--border-subtle)',
                    }}
                  >
                    <div
                      style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: step.isMatchupSpecific ? 'var(--accent-violet)' : 'var(--pill-active-bg)',
                        color: 'var(--pill-active-ink)',
                        fontSize: '0.78rem',
                        fontWeight: 800,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      {step.stepNumber}
                    </div>

                    <img
                      src={step.item.imageUrl}
                      alt={primaryName}
                      width={44}
                      height={44}
                      style={{
                        borderRadius: 11,
                        border: '1px solid var(--border-subtle)',
                        boxShadow: 'var(--shadow-soft)',
                        flexShrink: 0,
                      }}
                    />

                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 800, fontSize: '0.94rem', color: 'var(--ink-primary)' }}>
                            {primaryName}
                          </span>
                          <span
                            style={{
                              fontSize: '0.68rem',
                              fontWeight: 800,
                              textTransform: 'uppercase',
                              letterSpacing: '0.04em',
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: step.isMatchupSpecific
                                ? 'var(--accent-violet-soft)'
                                : 'var(--bg-surface)',
                              color: step.isMatchupSpecific
                                ? 'var(--accent-violet)'
                                : 'var(--ink-secondary)',
                            }}
                          >
                            {stageLabel}
                          </span>
                        </div>

                        {step.item.goldTotal > 0 && (
                          <span
                            style={{
                              fontSize: '0.74rem',
                              fontWeight: 700,
                              padding: '2px 8px',
                              borderRadius: 999,
                              background: 'var(--accent-amber-soft)',
                              color: 'var(--accent-amber-ink)',
                              whiteSpace: 'nowrap',
                            }}
                            title={t.cumulativeGoldHint.replace(
                              '{total}',
                              String(step.cumulativeGold),
                            )}
                          >
                            {step.item.goldTotal} {t.gold}
                          </span>
                        )}
                        {step.cumulativeGold > step.item.goldTotal && step.item.goldTotal > 0 && (
                          <span
                            style={{
                              fontSize: '0.7rem',
                              fontWeight: 700,
                              color: 'var(--ink-muted)',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            Σ {step.cumulativeGold} {t.gold}
                          </span>
                        )}
                      </div>

                      <p style={{ margin: '3px 0 0', fontSize: '0.8rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                        {reasonText}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {myChampion && activeLane === 'JUNGLE' && enemyTeam[0] && (
            <JunglePathingGuide
              myChampion={myChampion}
              enemyJungler={enemyTeam[0]}
              currentPatch={dataset.version}
              lang={lang}
            />
          )}

          {/* 2-Column Pastel Gameplan & Matchup Notes */}
          {!(myChampion && activeLane === 'JUNGLE' && enemyTeam[0]) && (
          <section className="surface-card" style={{ padding: 20 }}>
            <h3
              style={{
                margin: '0 0 14px',
                fontSize: '1rem',
                fontWeight: 800,
                color: 'var(--ink-primary)',
              }}
            >
              {t.gameplanTitle}
            </h3>
            <div className="grid-items">
              <div className="soft-tile" style={{ padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div className="pastel-badge pastel-mint" style={{ width: 34, height: 34, borderRadius: 11 }}>
                    <Clock size={16} />
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
                    {t.earlyGame}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                  {jungleGamePlan?.early ?? (lang === 'en' ? build.gameplanEn.early : build.gameplanEs.early)}
                </p>
              </div>

              <div className="soft-tile" style={{ padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                  <div className="pastel-badge pastel-amber" style={{ width: 34, height: 34, borderRadius: 11 }}>
                    <Flame size={16} />
                  </div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
                    {t.midGame}
                  </div>
                </div>
                <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                  {jungleGamePlan?.mid ?? (lang === 'en' ? build.gameplanEn.mid : build.gameplanEs.mid)}
                </p>
              </div>
            </div>

            <div className="soft-tile" style={{ padding: 14, marginTop: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div className="pastel-badge pastel-pink" style={{ width: 34, height: 34, borderRadius: 11 }}>
                  <Sparkles size={16} />
                </div>
                <div style={{ fontSize: '0.82rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
                  {t.lateGame}
                </div>
              </div>
              <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                {jungleGamePlan?.late ?? (lang === 'en' ? build.gameplanEn.late : build.gameplanEs.late)}
              </p>
            </div>
          </section>
          )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
