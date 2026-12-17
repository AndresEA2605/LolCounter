import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { formatChampionTags, getUiText, type Lang } from '../i18n/translations';
import { normalizeSearchText } from '../services/ddragon';
import { getPatchTierList } from '../engine/counterEngine';
import type { ChampionData, PatchDataset } from '../types/lol';

interface ChampionPickerProps {
  label: string;
  placeholder?: string;
  champions: ChampionData[];
  selected: ChampionData | null;
  excludedId?: string;
  excludedIds?: string[];
  lang: Lang;
  onSelect: (champ: ChampionData | null) => void;
  quickIds?: string[];
  accentColor?: 'violet' | 'mint';
  showAllQuick?: boolean;
}

const DEFAULT_QUICK_IDS = ['Aatrox', 'Yasuo', 'Darius', 'Lux', 'Jinx', 'Zed', 'LeeSin', 'Thresh'];

export function ChampionPicker({
  label,
  placeholder,
  champions,
  selected,
  excludedId,
  excludedIds,
  lang,
  onSelect,
  quickIds = DEFAULT_QUICK_IDS,
  accentColor = 'violet',
  showAllQuick = false,
}: ChampionPickerProps) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [tierFilter, setTierFilter] = useState<'ALL' | 'S+' | 'S' | 'A' | 'B'>('ALL');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const t = getUiText(lang);

  useEffect(() => {
    const handleOutsideClick = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const excludedSet = useMemo(() => {
    const set = new Set<string>(excludedIds ?? []);
    if (excludedId) set.add(excludedId);
    return set;
  }, [excludedId, excludedIds]);

  const availableChampions = useMemo(
    () => (excludedSet.size > 0 ? champions.filter((c) => !excludedSet.has(c.id)) : champions),
    [champions, excludedSet],
  );

  const getPrimaryName = (c: ChampionData) => (lang === 'en' ? c.nameEn : c.nameEs);
  const getSecondaryName = (c: ChampionData) => (lang === 'en' ? c.nameEs : c.nameEn);

  const filtered = useMemo(() => {
    const q = normalizeSearchText(query);
    if (!q) return availableChampions.slice(0, 18);
    return availableChampions
      .filter(
        (c) =>
          normalizeSearchText(c.nameEs).includes(q) ||
          normalizeSearchText(c.nameEn).includes(q) ||
          normalizeSearchText(c.id).includes(q),
      )
      .slice(0, 18);
  }, [availableChampions, query]);

  const quickChamps = useMemo(
    () =>
      showAllQuick
        ? availableChampions
        : quickIds
            .filter((id) => !excludedSet.has(id))
            .map((id) => availableChampions.find((c) => c.id === id))
            .filter((c): c is ChampionData => Boolean(c)),
    [availableChampions, excludedSet, quickIds, showAllQuick],
  );

  const tierChamps = useMemo(() => {
    if (!showAllQuick) return quickChamps;

    const syntheticDataset: PatchDataset = {
      version: 'meta',
      fetchedAt: 0,
      champions: quickChamps,
      championsById: Object.fromEntries(quickChamps.map((champ) => [champ.id, champ])),
      items: [],
      itemsById: {},
    };
    const tierEntries = getPatchTierList(syntheticDataset, 'ALL');
    if (tierFilter === 'ALL') {
      return tierEntries.map((entry) => entry.champion);
    }
    return tierEntries
      .filter((entry) => entry.tier === tierFilter)
      .map((entry) => entry.champion);
  }, [quickChamps, showAllQuick, tierFilter]);

  const accentBorder =
    accentColor === 'mint' ? 'rgba(14, 165, 164, 0.45)' : 'rgba(109, 93, 251, 0.45)';
  const labelColor = accentColor === 'mint' ? 'var(--accent-mint)' : 'var(--accent-violet)';

  return (
    <div ref={containerRef} style={{ position: 'relative', zIndex: open ? 70 : 'auto' }}>
      <label
        style={{
          display: 'block',
          fontSize: '0.76rem',
          fontWeight: 800,
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          color: labelColor,
          marginBottom: 8,
        }}
      >
        {label}
      </label>

      {selected ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            padding: '10px 14px',
            background: 'var(--bg-soft)',
            border: `1.5px solid ${accentBorder}`,
            borderRadius: 'var(--radius-md)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <img
              src={selected.imageUrl}
              alt={getPrimaryName(selected)}
              width={46}
              height={46}
              style={{
                borderRadius: '50%',
                border: `2px solid ${labelColor}`,
                flexShrink: 0,
                objectFit: 'cover',
              }}
            />
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontWeight: 800,
                  fontSize: '1rem',
                  color: 'var(--ink-primary)',
                  whiteSpace: 'nowrap',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                }}
              >
                {getPrimaryName(selected)}
                {getSecondaryName(selected) !== getPrimaryName(selected) && (
                  <span style={{ color: 'var(--ink-secondary)', fontWeight: 500, fontSize: '0.84rem' }}>
                    {' '}
                    ({getSecondaryName(selected)})
                  </span>
                )}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
                {formatChampionTags(selected.tags, lang)}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setQuery('');
              setOpen(false);
              onSelect(null);
            }}
            aria-label={t.changeChampion}
            style={{
              background: 'var(--bg-surface)',
              border: '1px solid var(--border-subtle)',
              borderRadius: '50%',
              width: 34,
              height: 34,
              color: 'var(--ink-secondary)',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'var(--shadow-soft)',
              flexShrink: 0,
            }}
          >
            <X size={16} />
          </button>
        </div>
      ) : (
        <>
          <div style={{ position: 'relative' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '0 14px',
                background: 'var(--bg-soft)',
                border: `1.5px solid ${open ? accentBorder : 'var(--border-subtle)'}`,
                borderRadius: 'var(--radius-md)',
                transition: 'border-color 0.15s ease',
              }}
            >
              <Search size={18} color="var(--ink-secondary)" style={{ flexShrink: 0 }} />
              <input
                ref={inputRef}
                type="text"
                value={query}
                placeholder={placeholder ?? t.enemyPlaceholder}
                onFocus={() => setOpen(true)}
                onKeyDown={(e) => {
                  if (e.key === 'Escape') {
                    setOpen(false);
                    inputRef.current?.blur();
                  }
                }}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setTierFilter('ALL');
                  setOpen(true);
                }}
                style={{
                  width: '100%',
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--ink-primary)',
                  padding: '13px 0',
                  fontSize: '0.95rem',
                  fontWeight: 500,
                }}
              />
              {query && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setTierFilter('ALL');
                    inputRef.current?.focus();
                  }}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--ink-secondary)',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'inline-flex',
                  }}
                >
                  <X size={15} />
                </button>
              )}
            </div>

            {open && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 6px)',
                  left: 0,
                  right: 0,
                  zIndex: 55,
                  maxHeight: 280,
                  overflowY: 'auto',
                  background: 'var(--bg-surface)',
                  border: `1px solid ${accentBorder}`,
                  borderRadius: 'var(--radius-md)',
                  boxShadow: '0 20px 44px rgba(20, 21, 34, 0.18)',
                  padding: 6,
                }}
              >
                {filtered.length === 0 ? (
                  <div style={{ padding: 14, color: 'var(--ink-secondary)', fontSize: '0.88rem' }}>
                    {t.noSearchMatch.replace('{query}', query)}
                  </div>
                ) : (
                  filtered.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onMouseDown={(e) => {
                        e.preventDefault();
                        onSelect(c);
                        setQuery('');
                        setOpen(false);
                      }}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 11,
                        padding: '8px 10px',
                        background: 'transparent',
                        border: 'none',
                        borderRadius: 12,
                        color: 'var(--ink-primary)',
                        cursor: 'pointer',
                        textAlign: 'left',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'var(--bg-soft)';
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'transparent';
                      }}
                    >
                      <img
                        src={c.imageUrl}
                        alt={getPrimaryName(c)}
                        width={36}
                        height={36}
                        style={{ borderRadius: '50%', objectFit: 'cover' }}
                        loading="lazy"
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>
                          {getPrimaryName(c)}
                          {getSecondaryName(c) !== getPrimaryName(c) && (
                            <span style={{ color: 'var(--ink-muted)', fontSize: '0.8rem', fontWeight: 500 }}>
                              {' '}
                              / {getSecondaryName(c)}
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--ink-secondary)' }}>
                          {formatChampionTags(c.tags, lang)}
                        </div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {quickChamps.length > 0 && (
            <div
              className={showAllQuick ? 'champion-all-grid' : 'champion-quick-grid'}
              style={{ marginTop: 12 }}
            >
              {showAllQuick && (
                <div className="champion-tier-index" aria-label="Filtrar campeones por tier">
                  <span className="tier-selector-label">
                    {lang === 'es' ? 'Mostrar tier' : 'Show tier'}
                  </span>
                  {(['ALL', 'S+', 'S', 'A', 'B'] as const).map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      className={tierFilter === tier ? 'active' : ''}
                      onClick={() => setTierFilter(tier)}
                    >
                      {tier === 'ALL' ? (lang === 'es' ? 'Todos' : 'All') : `Tier ${tier}`}
                    </button>
                  ))}
                </div>
              )}
              {tierChamps.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onSelect(c);
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '5px 11px 5px 5px',
                    borderRadius: 999,
                    background: 'var(--bg-soft)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--ink-primary)',
                    fontSize: '0.78rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  <img
                    src={c.imageUrl}
                    alt={getPrimaryName(c)}
                    width={22}
                    height={22}
                    style={{ borderRadius: '50%', objectFit: 'cover' }}
                  />
                  {getPrimaryName(c)}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
