import { useMemo, useState } from 'react';
import { Award, ChevronDown, ChevronUp, Search, Shield, Wrench, X } from 'lucide-react';
import { getPatchTierList } from '../engine/counterEngine';
import { UI_TEXT, type Lang } from '../i18n/translations';
import { normalizeSearchText } from '../services/ddragon';
import type { ChampionData, Lane, PatchDataset, TierListEntry } from '../types/lol';
import { ChampionSpotlight } from './ChampionSpotlight';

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
    descEs: 'Dominan el meta actual',
    descEn: 'Dominant in the current meta',
  },
  S: {
    accent: 'var(--accent-violet)',
    soft: 'var(--accent-violet-soft)',
    descEs: 'Picks muy fuertes y consistentes',
    descEn: 'Very strong & consistent picks',
  },
  A: {
    accent: 'var(--accent-mint-ink)',
    soft: 'var(--accent-mint-soft)',
    descEs: 'Sólidos en buenos matchups',
    descEn: 'Solid in favorable matchups',
  },
  B: {
    accent: 'var(--ink-secondary)',
    soft: 'var(--bg-soft)',
    descEs: 'Situacionales o de nicho',
    descEn: 'Situational or niche picks',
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
  const [search, setSearch] = useState('');
  const [spotlightChamp, setSpotlightChamp] = useState<ChampionData | null>(null);
  const [openTiers, setOpenTiers] = useState<Record<TierListEntry['tier'], boolean>>({
    'S+': true,
    S: true,
    A: false,
    B: false,
  });

  const t = UI_TEXT[lang];

  const laneLabels: Record<Lane | 'ALL', string> = {
    ALL: t.laneAll,
    TOP: t.laneTop,
    JUNGLE: t.laneJungle,
    MID: t.laneMid,
    ADC: t.laneAdc,
    SUPPORT: t.laneSupport,
  };

  const allEntries = useMemo(
    () => getPatchTierList(dataset, laneFilter),
    [dataset, laneFilter],
  );

  const filteredEntries = useMemo(() => {
    const q = normalizeSearchText(search);
    return allEntries.filter((entry) => {
      if (tierFilter !== 'ALL' && entry.tier !== tierFilter) return false;
      if (!q) return true;
      return (
        normalizeSearchText(entry.champion.nameEs).includes(q) ||
        normalizeSearchText(entry.champion.nameEn).includes(q) ||
        normalizeSearchText(entry.champion.id).includes(q)
      );
    });
  }, [allEntries, search, tierFilter]);

  const maxScore = allEntries[0]?.score ?? 50;

  const grouped = useMemo(() => {
    const groups: Record<TierListEntry['tier'], Array<TierListEntry & { rank: number }>> = {
      'S+': [],
      S: [],
      A: [],
      B: [],
    };
    const rankMap = new Map<string, number>();
    allEntries.forEach((e, idx) => rankMap.set(e.champion.id, idx + 1));

    for (const entry of filteredEntries) {
      groups[entry.tier].push({
        ...entry,
        rank: rankMap.get(entry.champion.id) ?? 1,
      });
    }
    return groups;
  }, [allEntries, filteredEntries]);

  const tierBadgeClass = (tier: TierListEntry['tier']) => {
    if (tier === 'S+') return 'tier-Splus';
    if (tier === 'S') return 'tier-S';
    return 'tier-A';
  };

  const isSearchingOrFilteringTier = Boolean(search.trim()) || tierFilter !== 'ALL';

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
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div className="pastel-badge pastel-amber">
              <Award size={20} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
                {t.tierListTitle} · {dataset.version}
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: '0.82rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                {t.tierListSub.replace('{version}', dataset.version)}
              </p>
            </div>
          </div>

          {/* Inline Search */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '0 12px',
              minWidth: 220,
              flex: '1 1 220px',
              maxWidth: 320,
              background: 'var(--bg-soft)',
              border: '1px solid var(--border-subtle)',
              borderRadius: 999,
            }}
          >
            <Search size={15} color="var(--ink-secondary)" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'en' ? 'Filter champion...' : 'Filtrar campeón...'}
              style={{
                width: '100%',
                background: 'transparent',
                border: 'none',
                outline: 'none',
                color: 'var(--ink-primary)',
                padding: '9px 0',
                fontSize: '0.85rem',
                fontWeight: 500,
              }}
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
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
                  {tier === 'ALL' ? (lang === 'en' ? 'All Tiers' : 'Todos') : `Tier ${tier}`}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {filteredEntries.length === 0 ? (
        <section className="surface-card" style={{ padding: 28, textAlign: 'center', color: 'var(--ink-secondary)' }}>
          {t.noSearchMatch.replace('{query}', search)}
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
                    Tier {tier}
                  </span>
                  <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--ink-primary)' }}>
                    {lang === 'en' ? meta.descEn : meta.descEs}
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
                    const scorePct = Math.min(100, Math.max(45, Math.round((item.score / maxScore) * 100)));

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
                                {item.champion.tags[0]}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Compact Meta Score Bar */}
                        <div className="advantage-track" style={{ height: 5 }}>
                          <div className="advantage-fill" style={{ width: `${scorePct}%` }} />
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
