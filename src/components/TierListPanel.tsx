import { useEffect, useMemo, useState } from 'react';
import { Award, ChevronDown, ChevronUp, ExternalLink, Info, Shield, Wrench } from 'lucide-react';
import { getPatchTierList, inferLanes } from '../engine/counterEngine';
import { formatChampionTag, formatRelativeTime, UI_TEXT, type Lang } from '../i18n/translations';
import type { ChampionData, Lane, PatchDataset, TierListEntry } from '../types/lol';
import { ChampionSpotlight } from './ChampionSpotlight';
import { championToOpggSlug, fetchOpggTierList, type OpggTierData } from '../services/opgg';

interface TierListPanelProps {
  dataset: PatchDataset;
  lang: Lang;
  onInspectCounters: (champ: ChampionData) => void;
  onUseInMatch: (champ: ChampionData) => void;
}

const LANE_FILTERS: Array<Lane | 'ALL'> = ['ALL', 'TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT'];
const TIER_ORDER: Array<TierListEntry['tier']> = ['S+', 'S', 'A', 'B'];

const TIER_META: Record<
  TierListEntry['tier'],
  { accent: string; soft: string; descEs: string; descEn: string }
> = {
  'S+': {
    accent: 'var(--accent-amber-ink)',
    soft: 'var(--accent-amber-soft)',
    descEs: 'Mayor puntuación local',
    descEn: 'Highest local score',
  },
  S: {
    accent: 'var(--accent-violet)',
    soft: 'var(--accent-violet-soft)',
    descEs: 'Puntuación local alta',
    descEn: 'High local score',
  },
  A: {
    accent: 'var(--accent-mint-ink)',
    soft: 'var(--accent-mint-soft)',
    descEs: 'Puntuación local media',
    descEn: 'Mid-range local score',
  },
  B: {
    accent: 'var(--ink-secondary)',
    soft: 'var(--bg-soft)',
    descEs: 'Puntuación local menor',
    descEn: 'Lower local score',
  },
};

export function TierListPanel({
  dataset,
  lang,
  onInspectCounters,
  onUseInMatch,
}: TierListPanelProps) {
  const [laneFilter, setLaneFilter] = useState<Lane | 'ALL'>('ALL');
  const [tierFilter, setTierFilter] = useState<TierListEntry['tier'] | 'ALL'>('ALL');
  const [spotlightChamp, setSpotlightChamp] = useState<ChampionData | null>(null);
  const [opggData, setOpggData] = useState<OpggTierData | null>(null);
  const [opggFailedLane, setOpggFailedLane] = useState<Lane | 'ALL' | null>(null);
  const [openTiers, setOpenTiers] = useState<Record<TierListEntry['tier'], boolean>>({
    'S+': true,
    S: true,
    A: false,
    B: false,
  });

  const t = UI_TEXT[lang];

  useEffect(() => {
    let active = true;
    const requestedLane = laneFilter;
    fetchOpggTierList(requestedLane)
      .then((data) => {
        if (active) {
          setOpggData(data);
          setOpggFailedLane(null);
        }
      })
      .catch(() => {
        if (active) setOpggFailedLane(requestedLane);
      });
    return () => {
      active = false;
    };
  }, [laneFilter]);

  const laneLabels: Record<Lane | 'ALL', string> = {
    ALL: t.laneAll,
    TOP: t.laneTop,
    JUNGLE: t.laneJungle,
    MID: t.laneMid,
    ADC: t.laneAdc,
    SUPPORT: t.laneSupport,
  };

  const localEntries = useMemo(
    () => getPatchTierList(dataset, laneFilter),
    [dataset, laneFilter],
  );

  const championsByOpggSlug = useMemo(
    () => new Map(dataset.champions.map((champion) => [championToOpggSlug(champion.nameEn), champion])),
    [dataset.champions],
  );
  const liveStatsByChampionId = useMemo(() => {
    const byId = new Map<string, OpggTierData['entries'][number]>();
    if (opggData?.lane === laneFilter) {
      for (const entry of opggData.entries) {
        const champion = championsByOpggSlug.get(entry.championSlug);
        if (champion) byId.set(champion.id, entry);
      }
    }
    return byId;
  }, [opggData, laneFilter, championsByOpggSlug]);
  const liveEntries = useMemo(() => {
    if (!opggData || opggData.lane !== laneFilter) return null;
    const ranked = opggData.entries
      .map((entry) => ({ entry, champion: championsByOpggSlug.get(entry.championSlug) }))
      .filter((entry): entry is { entry: OpggTierData['entries'][number]; champion: ChampionData } => Boolean(entry.champion));
    if (ranked.length < 10) return null;
    return ranked.map(({ champion }, index) => {
      const percentile = index / ranked.length;
      const tier: TierListEntry['tier'] =
        percentile < 0.12 ? 'S+' : percentile < 0.34 ? 'S' : percentile < 0.68 ? 'A' : 'B';
      return {
        champion,
        tier,
        score: 0,
        lanes: inferLanes(champion),
        roleSummary: formatChampionTag(champion.tags[0] ?? 'Fighter', lang),
      };
    });
  }, [opggData, laneFilter, championsByOpggSlug, lang]);
  const showingLiveStats = Boolean(liveEntries?.length);
  const liveResponseMatches = opggData?.lane === laneFilter;
  const liveDataUnmapped = liveResponseMatches && !showingLiveStats;
  const loadingLiveStats = !showingLiveStats && !liveDataUnmapped && opggFailedLane !== laneFilter;
  const allEntries = liveEntries ?? localEntries;

  const filteredEntries = useMemo(() => {
    if (tierFilter === 'ALL') return allEntries;
    return allEntries.filter((entry) => entry.tier === tierFilter);
  }, [allEntries, tierFilter]);

  const opggPosition = laneFilter === 'ALL' ? 'all' : laneFilter.toLowerCase();
  const opggTierUrl = `https://op.gg/lol/champions?${laneFilter === 'ALL' ? '' : `position=${opggPosition}&`}region=global&tier=all&type=ranked`;

  const grouped = useMemo(() => {
    const groups: Record<TierListEntry['tier'], Array<TierListEntry & { rank: number }>> = {
      'S+': [],
      S: [],
      A: [],
      B: [],
    };
    const rankMap = new Map<string, number>();
    allEntries.forEach((e, idx) => {
      rankMap.set(
        e.champion.id,
        showingLiveStats ? liveStatsByChampionId.get(e.champion.id)?.rank ?? idx + 1 : idx + 1,
      );
    });

    for (const entry of filteredEntries) {
      groups[entry.tier].push({
        ...entry,
        rank: rankMap.get(entry.champion.id) ?? 1,
      });
    }
    return groups;
  }, [allEntries, filteredEntries, showingLiveStats, liveStatsByChampionId]);

  const tierBadgeClass = (tier: TierListEntry['tier']) => {
    if (tier === 'S+') return 'tier-Splus';
    if (tier === 'S') return 'tier-S';
    if (tier === 'B') return 'tier-B';
    return 'tier-A';
  };

  const tierDisplayLabel = (tier: TierListEntry['tier']) => {
    if (!showingLiveStats) return `Local ${tier}`;
    const labels: Record<TierListEntry['tier'], string> = {
      'S+': 'Top 12%',
      S: lang === 'en' ? 'Next 22%' : 'Siguiente 22%',
      A: lang === 'en' ? 'Next 34%' : 'Siguiente 34%',
      B: lang === 'en' ? 'Rest 32%' : 'Resto 32%',
    };
    return labels[tier];
  };

  const isSearchingOrFilteringTier = tierFilter !== 'ALL';
  if (spotlightChamp) {
    return (
      <ChampionSpotlight
        champion={spotlightChamp}
        lang={lang}
        onBack={() => setSpotlightChamp(null)}
        onInspectCounters={onInspectCounters}
        onUseInMatch={onUseInMatch}
      />
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Header & Controls Card */}
      <section className="surface-card" style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="pastel-badge pastel-amber">
            <Award size={20} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
              {showingLiveStats ? t.tierListLiveTitle : t.tierListTitle}
            </h2>
            <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
              {showingLiveStats
                ? t.tierListLiveSub.replace('{lane}', laneLabels[laneFilter])
                : t.tierListSub.replace('{version}', dataset.version)}
            </p>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: '0.72rem',
                color: 'var(--ink-muted)',
                fontWeight: 600,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
              }}
              title={t.tierListDisclaimer}
            >
              <Info size={12} aria-hidden="true" />
              {showingLiveStats ? t.tierListLiveDisclaimer : t.tierListDisclaimer}
            </p>
            {showingLiveStats && opggData && (
              <p className="tier-live-status" role="status">
                <span className="patch-dot" />
                {t.tierListLiveUpdated.replace('{time}', formatRelativeTime(opggData.fetchedAt, lang))}
              </p>
            )}
            {!showingLiveStats && (opggFailedLane === laneFilter || liveDataUnmapped) && (
              <p className="tier-fallback-status" role="status">
                {liveDataUnmapped ? t.tierListUnmappedStatus : t.tierListFallbackStatus}
              </p>
            )}
            {loadingLiveStats && (
              <p className="tier-loading-status" role="status">{t.tierListLoadingStatus}</p>
            )}
            <a href={opggTierUrl} target="_blank" rel="noreferrer" className="tier-source-link">
              <ExternalLink size={12} aria-hidden="true" />
              {t.tierSourceLink}
              <span>· {lang === 'en' ? 'Global · all ranks' : 'Global · todos los rangos'}</span>
            </a>
          </div>
        </div>

        {/* Lane Filters + Tier Pills */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
          }}
        >
          <div className="filter-pills-row">
            {LANE_FILTERS.map((lane) => {
              const isActive = laneFilter === lane;
              return (
                <button
                  key={lane}
                  type="button"
                  onClick={() => setLaneFilter(lane)}
                  className={`filter-pill ${isActive ? 'active' : ''}`}
                >
                  <span>{laneLabels[lane]}</span>
                  {isActive && <span className="filter-pill-count">{filteredEntries.length}</span>}
                </button>
              );
            })}
          </div>

          <div className="filter-pills-row">
            {(['ALL', ...TIER_ORDER] as const).map((tier) => {
              const isActive = tierFilter === tier;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() => setTierFilter(tier)}
                  className={`filter-pill ${isActive ? 'active' : ''}`}
                  style={{ padding: '6px 12px', fontSize: '0.78rem' }}
                >
                  {tier === 'ALL' ? (lang === 'en' ? 'All groups' : 'Todos los grupos') : tierDisplayLabel(tier)}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {filteredEntries.length === 0 ? (
        <section className="surface-card" style={{ padding: 28, textAlign: 'center', color: 'var(--ink-secondary)' }}>
          {lang === 'en' ? 'No champions in this tier.' : 'No hay campeones en este tier.'}
        </section>
      ) : (
        TIER_ORDER.map((tier) => {
          const list = grouped[tier];
          if (list.length === 0) return null;

          const meta = TIER_META[tier];
          const isOpen = isSearchingOrFilteringTier || openTiers[tier];

          return (
            <section key={tier} className="surface-card" style={{ padding: 18 }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  marginBottom: isOpen ? 14 : 0,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                  <span
                    className={`tier-badge ${tierBadgeClass(tier)}`}
                    style={{ fontSize: '0.84rem', padding: '5px 12px' }}
                  >
                    {tierDisplayLabel(tier)}
                  </span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                    {showingLiveStats
                      ? lang === 'en' ? 'OP.GG rank percentile' : 'Percentil del ranking OP.GG'
                      : lang === 'en' ? meta.descEn : meta.descEs}
                  </span>
                  <span style={{ fontSize: '0.76rem', color: 'var(--ink-muted)', fontWeight: 600 }}>
                    ({list.length})
                  </span>
                </div>

                {!isSearchingOrFilteringTier && (
                  <button
                    type="button"
                    className="secondary-pill-btn"
                    onClick={() => setOpenTiers((prev) => ({ ...prev, [tier]: !prev[tier] }))}
                    style={{ padding: '6px 12px', fontSize: '0.76rem' }}
                  >
                    <span>
                      {isOpen
                        ? lang === 'en'
                          ? 'Collapse'
                          : 'Ocultar'
                        : lang === 'en'
                          ? `Show ${list.length}`
                          : `Ver ${list.length}`}
                    </span>
                    {isOpen ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                )}
              </div>

              {isOpen && (
                <div className="grid-tierlist">
                  {list.map((item) => {
                    const name = lang === 'en' ? item.champion.nameEn : item.champion.nameEs;

                    return (
                      <article key={item.champion.id} className="tier-champ-card">
                        <div
                          onClick={() => setSpotlightChamp(item.champion)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              setSpotlightChamp(item.champion);
                            }
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 11,
                            minWidth: 0,
                            cursor: 'pointer',
                          }}
                        >
                          <div style={{ position: 'relative', flexShrink: 0 }}>
                            <img
                              src={item.champion.imageUrl}
                              alt={name}
                              width={46}
                              height={46}
                              style={{
                                borderRadius: 14,
                                objectFit: 'cover',
                                border: `2px solid ${meta.soft}`,
                                display: 'block',
                              }}
                              loading="lazy"
                            />
                            <span
                              style={{
                                position: 'absolute',
                                top: -6,
                                left: -6,
                                background: 'var(--bg-surface)',
                                border: '1px solid var(--border-subtle)',
                                borderRadius: 999,
                                padding: '1px 6px',
                                fontSize: '0.66rem',
                                fontWeight: 800,
                                color: 'var(--ink-secondary)',
                                boxShadow: 'var(--shadow-soft)',
                              }}
                            >
                              #{item.rank}
                            </span>
                          </div>

                          <div style={{ minWidth: 0, flex: 1 }}>
                            <div
                              style={{
                                fontWeight: 800,
                                fontSize: '0.94rem',
                                color: 'var(--ink-primary)',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                              }}
                            >
                              {name}
                            </div>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 3 }}>
                              {item.lanes.slice(0, 2).map((l) => (
                                <span
                                  key={l}
                                  style={{
                                    fontSize: '0.66rem',
                                    fontWeight: 700,
                                    padding: '1px 7px',
                                    borderRadius: 999,
                                    background: meta.soft,
                                    color: meta.accent,
                                  }}
                                >
                                  {l}
                                </span>
                              ))}
                              <span style={{ fontSize: '0.7rem', color: 'var(--ink-muted)', fontWeight: 500 }}>
                                {formatChampionTag(item.champion.tags[0] ?? 'Fighter', lang)}
                              </span>
                            </div>
                            {showingLiveStats && (() => {
                              const stats = liveStatsByChampionId.get(item.champion.id);
                              if (!stats) return null;
                              return <div className="tier-live-stats">
                                {stats.winRate !== null && <span>{stats.winRate.toFixed(2)}% {t.winRateLabel}</span>}
                                {stats.pickRate !== null && <span>{stats.pickRate.toFixed(2)}% {t.pickRateLabel}</span>}
                              </div>;
                            })()}
                          </div>
                        </div>

                        {/* Clean Compact Action Row */}
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                          <button
                            type="button"
                            className="secondary-pill-btn"
                            onClick={() => onInspectCounters(item.champion)}
                            style={{ padding: '6px 8px', fontSize: '0.74rem' }}
                          >
                            <Shield size={12} />
                            <span>{t.tabCountersShort}</span>
                          </button>
                          <button
                            type="button"
                            className="secondary-pill-btn"
                            onClick={() => onUseInMatch(item.champion)}
                            style={{ padding: '6px 8px', fontSize: '0.74rem' }}
                          >
                            <Wrench size={12} />
                            <span>{t.tabBuildShort}</span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </section>
          );
        })
      )}
    </div>
  );
}
