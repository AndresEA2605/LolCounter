import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, ChevronDown, ChevronUp, ShieldAlert, Sparkles } from 'lucide-react';
import { getCountersForChampion, inferLanes } from '../engine/counterEngine';
import { formatChampionTags, getUiText, type Lang } from '../i18n/translations';
import { localizeText } from '../i18n/localize';
import type { ChampionData, Lane, PatchDataset } from '../types/lol';
import { ChampionPicker } from './ChampionPicker';
import { ChampionSpotlight } from './ChampionSpotlight';
import { GuideBubble } from './GuideBubble';
import { TierListPanel } from './TierListPanel';
import { championToOpggSlug, fetchOpggCounters, resolveOpggLane, type OpggCounterData } from '../services/opgg';

interface CounterListPanelProps {
  dataset: PatchDataset;
  lang: Lang;
  showGuides: boolean;
  enemyChampion: ChampionData | null;
  onSelectEnemy: (champ: ChampionData | null) => void;
  onOpenBuildWithCounter: (myChamp: ChampionData, enemyChamp: ChampionData, lane?: Lane) => void;
}

const LANE_OPTIONS: Array<{ value: Lane | 'ALL'; label: string }> = [
  { value: 'ALL', label: 'Todas' },
  { value: 'TOP', label: 'Top' },
  { value: 'JUNGLE', label: 'Jungla' },
  { value: 'MID', label: 'Mid' },
  { value: 'ADC', label: 'ADC' },
  { value: 'SUPPORT', label: 'Soporte' },
];

export function CounterListPanel({
  dataset,
  lang,
  showGuides,
  enemyChampion,
  onSelectEnemy,
  onOpenBuildWithCounter,
}: CounterListPanelProps) {
  const [laneSelection, setLaneSelection] = useState<{ championId: string; lane: Lane | 'ALL' } | null>(null);
  const [showAnyChampionPicker, setShowAnyChampionPicker] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [opggData, setOpggData] = useState<OpggCounterData | null>(null);
  const [opggFailedKey, setOpggFailedKey] = useState<string | null>(null);
  const t = getUiText(lang);
  const laneFilter = enemyChampion
    ? laneSelection?.championId === enemyChampion.id
      ? laneSelection.lane
      : inferLanes(enemyChampion)[0] ?? 'ALL'
    : 'ALL';

  const laneLabels: Record<Lane | 'ALL', string> = {
    ALL: t.laneAll,
    TOP: t.laneTop,
    JUNGLE: t.laneJungle,
    MID: t.laneMid,
    ADC: t.laneAdc,
    SUPPORT: t.laneSupport,
  };

  const counters = useMemo(() => {
    if (!enemyChampion) return [];
    return getCountersForChampion(enemyChampion, dataset, laneFilter);
  }, [enemyChampion, dataset, laneFilter]);

  const opggQueryLane: Lane | 'ALL' =
    enemyChampion ? resolveOpggLane(laneFilter, inferLanes(enemyChampion)) : 'ALL';
  const opggRequestKey = enemyChampion
    ? `${championToOpggSlug(enemyChampion.nameEn)}:${opggQueryLane}`
    : '';
  // El aviso de fallo solo aplica a la última petición hecha.
  const opggFailed = opggFailedKey !== null && opggFailedKey === opggRequestKey;

  useEffect(() => {
    if (!enemyChampion) return;
    let active = true;
    const requestKey = opggRequestKey;
    fetchOpggCounters(enemyChampion.nameEn, opggQueryLane)
      .then((data) => {
        if (active) setOpggData(data);
      })
      .catch(() => {
        if (active) {
          setOpggData(null);
          setOpggFailedKey(requestKey);
        }
      });
    return () => {
      active = false;
    };
  }, [enemyChampion, opggQueryLane, opggRequestKey]);

  const activeOpggData =
    enemyChampion &&
    opggData?.championSlug === championToOpggSlug(enemyChampion.nameEn) &&
    opggData.lane === opggQueryLane
      ? opggData
      : null;

  // A single recommendation leads the flow, but fallback heuristics are
  // explicitly labeled so they cannot be mistaken for a verified counter.
  const recommendationLane: Lane = laneFilter === 'ALL'
    ? enemyChampion ? inferLanes(enemyChampion)[0] ?? 'MID' : 'MID'
    : laneFilter;
  const laneSpecificCounters = counters.filter((pick) => pick.lanes.includes(recommendationLane));
  const curatedRecommendation = laneSpecificCounters
    .filter((pick) => pick.source === 'curated')
    .sort((a, b) => ({ 'S+': 0, S: 1, A: 2 }[a.tier] - { 'S+': 0, S: 1, A: 2 }[b.tier]))[0];
  const recommendedPick = curatedRecommendation
    ?? laneSpecificCounters.find((pick) => pick.source === 'meta-engine')
    ?? laneSpecificCounters[0]
    ?? null;
  const remainingCounters = recommendedPick
    ? counters.filter((pick) => pick.champion.id !== recommendedPick.champion.id)
    : counters;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      {/* Picker Card */}
      {!enemyChampion && (
      <section className="surface-card counter-picker-empty-card" style={{ padding: 20 }}>
        <GuideBubble
          show={showGuides}
          tone="violet"
          text={
            lang === 'en'
              ? 'Type or tap the enemy champion you are facing in lane'
              : 'Escribe o toca aquí al campeón enemigo que te tocó en línea'
          }
        />
        <ChampionPicker
          label={t.enemyInLaneLabel}
          placeholder={t.enemyPlaceholder}
          champions={dataset.champions}
          selected={enemyChampion}
          lang={lang}
          onSelect={(c) => {
            onSelectEnemy(c);
            setExpandedIds({});
          }}
        />
      </section>
      )}

      {enemyChampion ? (
        <div className="counter-workspace">
          <aside className="counter-selection-column">
            <section className="surface-card counter-picker-card">
              <ChampionPicker
                label={t.enemyInLaneLabel}
                placeholder={t.enemyPlaceholder}
                champions={dataset.champions}
                selected={enemyChampion}
                lang={lang}
                onSelect={(c) => {
                  onSelectEnemy(c);
                  setExpandedIds({});
                }}
              />
            </section>
            <div className="enemy-spotlight-shell">
              <ChampionSpotlight
                champion={enemyChampion}
                lang={lang}
                mode="enemy"
                onBack={() => onSelectEnemy(null)}
              />
            </div>
          </aside>
          <section className="counter-results-column">
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
              padding: '0 2px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <h2
                style={{
                  margin: 0,
                  fontSize: '1.25rem',
                  fontWeight: 800,
                  letterSpacing: '-0.02em',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  color: 'var(--ink-primary)',
                }}
              >
                <ShieldAlert size={20} color="var(--accent-violet)" />
                {t.countersVs} {lang === 'en' ? enemyChampion.nameEn : enemyChampion.nameEs}
              </h2>
              {activeOpggData && (
                <a
                  href={activeOpggData.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="secondary-pill-btn"
                  style={{ textDecoration: 'none', fontSize: '0.72rem', flexShrink: 0 }}
                >
                  OP.GG ↗
                </a>
              )}
            </div>

            <GuideBubble
              show={showGuides}
              tone="violet"
              text={
                lang === 'en'
              ? 'Choose your lane, then open the item plan for a recommended pick'
              : 'Elige tu línea y abre el plan de objetos del campeón recomendado'
              }
            />
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: '6px 14px',
                fontSize: '0.72rem',
                fontWeight: 600,
                color: 'var(--ink-secondary)',
              }}
            >
              {activeOpggData && (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <span className="patch-dot" style={{ background: 'var(--accent-mint)' }} />
                  {t.consultingOpgg.replace('{lane}', laneLabels[opggQueryLane] ?? laneLabels.ALL)}
                </span>
              )}
              {opggFailed && !activeOpggData && (
                <span
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#b45309' }}
                  role="status"
                >
                  <AlertTriangle size={13} aria-hidden="true" />
                  {t.opggUnavailable}
                </span>
              )}
              <span title={t.laneAdvantageHint}>
                {t.sourceLabel}: {t.curatedPriority}
              </span>
            </div>
            <div className="filter-pills-row">
              {LANE_OPTIONS.map((opt) => {
                const isActive = laneFilter === opt.value;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => enemyChampion && setLaneSelection({ championId: enemyChampion.id, lane: opt.value })}
                    className={`filter-pill ${isActive ? 'active' : ''}`}
                  >
                    <span>{laneLabels[opt.value]}</span>
                    {isActive && (
                      <span className="filter-pill-count">{counters.length}</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {recommendedPick && (
            <article
              className="surface-card"
              style={{
                padding: 20,
                display: 'flex',
                flexWrap: 'wrap',
                gap: 18,
                alignItems: 'center',
                border: '2px solid var(--accent-violet)',
                background: 'linear-gradient(135deg, var(--bg-surface), var(--accent-violet-soft))',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0, flex: '1 1 300px' }}>
                <img
                  src={recommendedPick.champion.imageUrl}
                  alt={lang === 'en' ? recommendedPick.champion.nameEn : recommendedPick.champion.nameEs}
                  width={76}
                  height={76}
                  style={{ borderRadius: 16, objectFit: 'cover', flexShrink: 0, border: '2px solid var(--accent-violet)' }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: '1.05rem', fontWeight: 900, letterSpacing: '0.08em', color: 'var(--accent-violet)' }}>
                    {lang === 'en' ? 'RECOMMENDED' : 'RECOMENDADO'}
                  </div>
                  <h3 style={{ margin: '3px 0', fontSize: '1.2rem', color: 'var(--ink-primary)' }}>
                    {lang === 'en' ? recommendedPick.champion.nameEn : recommendedPick.champion.nameEs}
                  </h3>
                  <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--ink-secondary)' }}>
                    {laneLabels[recommendationLane]} · {recommendedPick.source === 'curated'
                      ? (lang === 'en' ? 'Champion matchup profile' : 'Perfil de matchup del campeón')
                      : recommendedPick.source === 'meta-engine'
                        ? (lang === 'en' ? 'Archetype-based suggestion' : 'Sugerencia por arquetipo')
                        : (lang === 'en' ? 'General lane suggestion' : 'Sugerencia general de línea')}
                  </div>
                  <p style={{ margin: '7px 0 0', fontSize: '0.84rem', color: 'var(--ink-primary)' }}>
                    {localizeText(recommendedPick.reasonEs, lang)}
                  </p>
                </div>
              </div>
              <button
                type="button"
                className="primary-pill-btn"
                onClick={() => onOpenBuildWithCounter(recommendedPick.champion, enemyChampion, recommendationLane)}
                style={{ minHeight: 44, padding: '10px 16px', fontWeight: 800, whiteSpace: 'nowrap' }}
              >
                {lang === 'en' ? 'Recommended answer' : 'Ver respuesta'}
                <ArrowRight size={15} />
              </button>
              <div style={{ flex: '1 0 100%', fontSize: '0.72rem', color: 'var(--ink-secondary)' }} role="note">
                {lang === 'en'
                  ? 'Recommended means the best supported option in the selected lane; no champion is a guaranteed perfect counter.'
                  : 'Recomendado significa la opción mejor respaldada para esta línea; ningún campeón garantiza un counter perfecto.'}
              </div>
            </article>
          )}

          <section className="soft-tile" style={{ padding: 14, display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12 }}>
            <div style={{ flex: '1 1 220px' }}>
              <strong style={{ display: 'block', color: 'var(--ink-primary)', fontSize: '0.88rem' }}>
                {lang === 'en' ? 'Already picked your champion?' : '¿Ya elegiste tu campeón?'}
              </strong>
              <span style={{ color: 'var(--ink-secondary)', fontSize: '0.76rem' }}>
                {lang === 'en' ? 'Open an item plan for any champion, even if it is not the recommended counter.' : 'Busca tu campeón y consulta su build, aunque no sea el counter recomendado.'}
              </span>
            </div>
            {!showAnyChampionPicker && (
              <button type="button" className="secondary-pill-btn" onClick={() => setShowAnyChampionPicker(true)}>
                {lang === 'en' ? 'Choose my champion' : 'Buscar mi campeón'}
                <ArrowRight size={14} />
              </button>
            )}
            {showAnyChampionPicker && (
              <div style={{ flex: '1 1 250px', minWidth: 220 }}>
                <ChampionPicker
                  label={lang === 'en' ? 'Your champion' : 'Tu campeón'}
                  placeholder={lang === 'en' ? 'Search any champion…' : 'Busca cualquier campeón…'}
                  champions={dataset.champions}
                  selected={null}
                  lang={lang}
                  accentColor="mint"
                  onSelect={(champion) => {
                    if (!champion) return;
                    const buildLane = laneFilter === 'ALL' ? inferLanes(champion)[0] ?? recommendationLane : laneFilter;
                    onOpenBuildWithCounter(champion, enemyChampion, buildLane);
                    setShowAnyChampionPicker(false);
                  }}
                />
              </div>
            )}
          </section>

          {remainingCounters.length === 0 ? (
            <div
              className="surface-card"
              style={{
                padding: '30px 20px',
                textAlign: 'center',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
                color: 'var(--ink-secondary)',
              }}
              role="status"
            >
              <ShieldAlert size={26} color="var(--accent-violet)" aria-hidden="true" />
              <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 600, maxWidth: 460 }}>
                {t.noCountersInLane
                  .replace('{champion}', lang === 'en' ? enemyChampion.nameEn : enemyChampion.nameEs)
                  .replace('{lane}', laneLabels[laneFilter])}
              </p>
            </div>
          ) : (
          <div className="grid-counters">
            {remainingCounters.map((pick, index) => {
              const tierClass =
                pick.tier === 'S+'
                  ? 'tier-Splus'
                  : pick.tier === 'S'
                    ? 'tier-S'
                    : 'tier-A';
              const isExpanded = Boolean(expandedIds[pick.champion.id]);
              const isBestPick = index === 0 && !recommendedPick;
              const opggCandidate = activeOpggData?.candidates.find(
                (candidate) =>
                  candidate.slug === championToOpggSlug(pick.champion.nameEn),
              );

              return (
                <article
                  key={pick.champion.id}
                  className="surface-card"
                  style={{
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: 14,
                    border: isBestPick ? '1.5px solid var(--border-strong)' : undefined,
                  }}
                >
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                      <div
                        style={{
                          width: 78,
                          height: 78,
                          borderRadius: 18,
                          background:
                            'linear-gradient(135deg, var(--accent-violet-soft), var(--accent-mint-soft))',
                          padding: 4,
                          flexShrink: 0,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <img
                          src={pick.champion.imageUrl}
                          alt={pick.champion.nameEs}
                          width={70}
                          height={70}
                          style={{
                            borderRadius: 14,
                            objectFit: 'cover',
                            display: 'block',
                          }}
                        />
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'flex-start',
                            justifyContent: 'space-between',
                            gap: 8,
                          }}
                        >
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                flexWrap: 'wrap',
                                fontWeight: 800,
                                fontSize: '1.04rem',
                                color: 'var(--ink-primary)',
                                lineHeight: 1.25,
                              }}
                            >
                              <span>{lang === 'en' ? pick.champion.nameEn : pick.champion.nameEs}</span>
                              {isBestPick && (
                                <span
                                  style={{
                                    fontSize: '0.66rem',
                                    fontWeight: 800,
                                    padding: '2px 7px',
                                    borderRadius: 999,
                                    background: 'var(--accent-violet-soft)',
                                    color: 'var(--accent-violet)',
                                  }}
                                >
                                  {lang === 'en' ? 'Top local option' : 'Prioridad local'}
                                </span>
                              )}
                            </div>
                            <div
                              style={{
                                fontSize: '0.77rem',
                                color: 'var(--ink-secondary)',
                                fontWeight: 500,
                                marginTop: 2,
                              }}
                            >
                              {pick.lanes.join(' / ')} ·{' '}
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                <Sparkles size={11} color="var(--accent-violet)" />
                                {pick.source === 'curated'
                                  ? t.curatedMatchup
                                  : pick.source === 'lane-fallback'
                                    ? t.laneFallback
                                    : t.metaEngine}
                              </span>
                            </div>
                          </div>
                          {pick.source === 'curated' && (
                            <span className={`tier-badge ${tierClass}`}>{pick.tier}</span>
                          )}
                        </div>

                        {opggCandidate && (
                          <a
                            href={opggData?.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              width: '100%',
                              marginTop: 7,
                              padding: '6px 9px',
                              borderRadius: 9,
                              background: 'var(--accent-mint-soft)',
                              border: '1px solid rgba(14,165,164,.18)',
                              color: 'var(--accent-mint-ink)',
                              fontSize: '0.7rem',
                              fontWeight: 800,
                              textDecoration: 'none',
                            }}
                          >
                            <span>OP.GG</span>
                            <span>
                              {lang === 'en' ? 'Matchup data' : 'Datos del enfrentamiento'}
                            </span>
                          </a>
                        )}
                      </div>
                    </div>

                    <p
                      style={{
                        margin: 0,
                        fontSize: '0.88rem',
                        color: 'var(--ink-primary)',
                        fontWeight: 500,
                      }}
                    >
                      {localizeText(pick.reasonEs, lang)}
                    </p>

                    {pick.tipsEs.length > 0 && (
                      <ul
                        className="soft-tile"
                        style={{
                          margin: 0,
                          padding: '10px 12px 10px 26px',
                          color: 'var(--ink-secondary)',
                          fontSize: '0.8rem',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 4,
                        }}
                      >
                        {pick.tipsEs.map((tip, i) => (
                          <li key={i}>{localizeText(tip, lang)}</li>
                        ))}
                      </ul>
                    )}

                    {/* Expandable Champion Stats & Role Info */}
                    {isExpanded && (
                      <div
                        className="soft-tile"
                        style={{
                          padding: 12,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 8,
                          border: '1px solid var(--border-strong)',
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-violet)' }}>
                            {formatChampionTags(pick.champion.tags, lang)}
                          </span>
                          {pick.champion.titleEs && (
                            <span style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)', fontStyle: 'italic' }}>
                              {pick.champion.titleEs}
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: 6,
                          }}
                        >
                          {[
                            { label: t.statHp, val: Math.round(pick.champion.stats.hp) },
                            { label: t.statArmor, val: Math.round(pick.champion.stats.armor) },
                            { label: t.statMr, val: Math.round(pick.champion.stats.spellblock) },
                            { label: t.statRange, val: Math.round(pick.champion.stats.attackrange) },
                          ].map((s) => (
                            <div
                              key={s.label}
                              style={{
                                background: 'var(--bg-surface)',
                                borderRadius: 8,
                                padding: '5px 7px',
                                textAlign: 'center',
                              }}
                            >
                              <div style={{ fontSize: '0.65rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
                                {s.label}
                              </div>
                              <div style={{ fontSize: '0.8rem', color: 'var(--ink-primary)', fontWeight: 800 }}>
                                {s.val}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                    }}
                  >
                    <button
                      type="button"
                      className="secondary-pill-btn"
                      onClick={() => toggleExpand(pick.champion.id)}
                      style={{ padding: '7px 12px', fontSize: '0.78rem' }}
                    >
                      <span>{isExpanded ? t.lessDetails : t.moreDetails}</span>
                      {isExpanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                    </button>

                    <button
                      type="button"
                      className="secondary-pill-btn"
                      onClick={() => onOpenBuildWithCounter(
                        pick.champion,
                        enemyChampion,
                        laneFilter === 'ALL' ? pick.lanes[0] : laneFilter,
                      )}
                    >
                      <span>{t.viewCounterBuild}</span>
                      <ArrowRight size={14} />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
          )}
          </section>
        </div>
      ) : (
        <TierListPanel
          dataset={dataset}
          lang={lang}
          onInspectCounters={(champ) => {
            onSelectEnemy(champ);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onUseInMatch={(champ) => {
            onOpenBuildWithCounter(champ, champ);
          }}
        />
      )}
    </div>
  );
}
