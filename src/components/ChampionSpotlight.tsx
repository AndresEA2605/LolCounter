import { useState } from 'react';
import { AlertTriangle, CheckCircle2, ChevronLeft, Shield, Wrench, Zap } from 'lucide-react';
import type { ChampTrait } from '../data/matchupKnowledge';
import { getLaneThreatProfile, inferLanes, inferTraits } from '../engine/counterEngine';
import { formatChampionTags, type Lang } from '../i18n/translations';
import type { ChampionData, ChampionTag } from '../types/lol';

interface ChampionSpotlightProps {
  champion: ChampionData;
  lang: Lang;
  mode?: 'enemy' | 'tierlist';
  onBack?: () => void;
  onInspectCounters?: (champ: ChampionData) => void;
  onUseInMatch?: (champ: ChampionData) => void;
}

const CLASS_GLOW: Record<ChampionTag, { color: string; glow: string }> = {
  Mage: { color: '#6d5dfb', glow: 'rgba(109, 93, 251, 0.34)' },
  Fighter: { color: '#f59e0b', glow: 'rgba(245, 158, 11, 0.34)' },
  Tank: { color: '#10b981', glow: 'rgba(16, 185, 129, 0.34)' },
  Assassin: { color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.34)' },
  Marksman: { color: '#0ea5e9', glow: 'rgba(14, 165, 233, 0.34)' },
  Support: { color: '#ec4899', glow: 'rgba(236, 72, 153, 0.34)' },
};

const TRAIT_LABELS: Record<ChampTrait, { es: string; en: string }> = {
  heavyHeal: { es: 'Curación Alta', en: 'High Heal' },
  tanky: { es: 'Tanque', en: 'Tanky' },
  mobileDash: { es: 'Movilidad', en: 'Mobility' },
  burstAP: { es: 'Burst AP', en: 'AP Burst' },
  burstAD: { es: 'Burst AD', en: 'AD Burst' },
  autoAttacker: { es: 'Autoataques', en: 'Auto-Attacker' },
  poke: { es: 'Poke', en: 'Poke' },
  ccHeavy: { es: 'CC Pesado', en: 'Heavy CC' },
  shielding: { es: 'Escudos', en: 'Shielding' },
  crit: { es: 'Crítico', en: 'Crit' },
};

type SpotlightTab = 'stats' | 'profile';

function getDifficultyColor(score: number): { color: string; bg: string } {
  if (score >= 70) {
    return { color: '#ef4444', bg: 'rgba(239, 68, 68, 0.14)' };
  }
  if (score >= 48) {
    return { color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.14)' };
  }
  return { color: '#10b981', bg: 'rgba(16, 185, 129, 0.14)' };
}

export function ChampionSpotlight({
  champion,
  lang,
  mode = 'tierlist',
  onBack,
  onInspectCounters,
  onUseInMatch,
}: ChampionSpotlightProps) {
  const [subTab, setSubTab] = useState<SpotlightTab>('stats');

  const primaryTag = champion.tags[0] ?? 'Fighter';
  const theme = CLASS_GLOW[primaryTag] ?? CLASS_GLOW.Fighter;
  const lanes = inferLanes(champion);
  const traits = inferTraits(champion);
  const laneThreat = getLaneThreatProfile(champion);
  const name = lang === 'en' ? champion.nameEn : champion.nameEs;

  const isEnemyMode = mode === 'enemy';
  const meterScore = isEnemyMode ? laneThreat.score : champion.info.difficulty * 10;
  const meterPalette = getDifficultyColor(meterScore);
  const meterTitle = isEnemyMode
    ? lang === 'en'
      ? 'Lane Difficulty vs Enemy'
      : 'Dificultad contra él en línea'
    : lang === 'en'
      ? 'Champion Pilot Difficulty'
      : 'Dificultad de uso del campeón';
  const meterBadgeText = isEnemyMode
    ? lang === 'en'
      ? laneThreat.labelEn
      : laneThreat.labelEs
    : meterScore >= 70
      ? lang === 'en'
        ? 'High'
        : 'Alta'
      : meterScore >= 48
        ? lang === 'en'
          ? 'Medium'
          : 'Media'
        : lang === 'en'
          ? 'Easy'
          : 'Fácil';

  const statRows = [
    {
      label: lang === 'en' ? 'Attack' : 'Ataque',
      value: champion.info.attack * 10,
      max: 100,
    },
    {
      label: lang === 'en' ? 'Defense' : 'Defensa',
      value: champion.info.defense * 10,
      max: 100,
    },
    {
      label: lang === 'en' ? 'Magic' : 'Magia',
      value: champion.info.magic * 10,
      max: 100,
    },
    {
      label: lang === 'en' ? 'Move Spd' : 'Velocidad',
      value: Math.round(champion.stats.movespeed),
      max: 375,
    },
  ];

  return (
    <div
      className="surface-card"
      style={{
        padding: '20px 18px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top Row: Back + Champion Key */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 6,
        }}
      >
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="icon-circle-btn"
            style={{ width: 34, height: 34, padding: 0 }}
            aria-label={lang === 'en' ? 'Back' : 'Volver'}
          >
            <ChevronLeft size={18} />
          </button>
        ) : (
          <span style={{ width: 34 }} />
        )}

        <span
          style={{
            fontSize: '0.78rem',
            fontWeight: 800,
            color: 'var(--ink-secondary)',
            letterSpacing: '0.06em',
          }}
        >
          #{champion.key.padStart(4, '0')}
        </span>

        <span style={{ width: 34 }} />
      </div>

      {/* Centered Hero Portrait with Ambient Radial Glow */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          position: 'relative',
          padding: '6px 0 14px',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: 104,
            height: 104,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 10,
          }}
        >
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: -24,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
              pointerEvents: 'none',
            }}
          />
          <img
            src={champion.imageUrl}
            alt={name}
            width={92}
            height={92}
            style={{
              position: 'relative',
              borderRadius: 26,
              border: `2.5px solid ${theme.color}`,
              boxShadow: `0 12px 28px ${theme.glow}`,
              objectFit: 'cover',
            }}
          />
        </div>

        <h3
          style={{
            margin: 0,
            fontSize: '1.42rem',
            fontWeight: 800,
            letterSpacing: '-0.02em',
            color: 'var(--ink-primary)',
          }}
        >
          {name}
        </h3>
        <div
          style={{
            fontSize: '0.82rem',
            color: 'var(--ink-secondary)',
            fontWeight: 600,
            marginTop: 2,
          }}
        >
          {formatChampionTags(champion.tags, lang, ' / ')}
          {lang === 'es' && champion.titleEs ? ` · ${champion.titleEs}` : ''}
        </div>
      </div>

      {/* PRIORITY TOP DIFFICULTY / THREAT BAR (Blitz / Mobalytics style) */}
      <div
        className="soft-tile"
        style={{
          padding: '12px 14px',
          maxWidth: 580,
          margin: '0 auto 14px',
          border: `1px solid ${meterPalette.color}44`,
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 8,
            flexWrap: 'wrap',
          }}
        >
          <span style={{ fontSize: '0.8rem', fontWeight: 800, color: 'var(--ink-primary)' }}>
            {meterTitle}
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span
              style={{
                fontSize: '0.72rem',
                fontWeight: 800,
                padding: '3px 10px',
                borderRadius: 999,
                background: meterPalette.bg,
                color: meterPalette.color,
              }}
            >
              {meterBadgeText} · {meterScore}/100
            </span>
          </div>
        </div>

        <div className="advantage-track" style={{ height: 9 }}>
          <div
            style={{
              width: `${meterScore}%`,
              height: '100%',
              borderRadius: 999,
              background: meterPalette.color,
              transition: 'width 0.3s ease',
            }}
          />
        </div>

        {/* Blitz / Mobalytics Tactical Micro-Brief when facing in lane */}
        {isEnemyMode && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  padding: '3px 9px',
                  borderRadius: 999,
                  background: 'var(--accent-violet-soft)',
                  color: 'var(--accent-violet)',
                }}
              >
                <Zap size={12} />
                {lang === 'en' ? laneThreat.powerSpikeEn : laneThreat.powerSpikeEs}
              </span>
              {lanes.map((l) => (
                <span
                  key={l}
                  style={{
                    fontSize: '0.71rem',
                    fontWeight: 700,
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: 'var(--bg-surface)',
                    border: '1px solid var(--border-subtle)',
                    color: 'var(--ink-secondary)',
                  }}
                >
                  {l}
                </span>
              ))}
            </div>

            <div className="spotlight-tactical-grid">
              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 12,
                  padding: '9px 11px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                }}
              >
                <CheckCircle2 size={16} color="#10b981" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: '0.79rem', color: 'var(--ink-primary)', fontWeight: 600 }}>
                  <div style={{ fontSize: '0.69rem', color: '#10b981', fontWeight: 800, textTransform: 'uppercase' }}>
                    {lang === 'en' ? 'Golden Rule' : 'Regla de Oro'}
                  </div>
                  {lang === 'en' ? laneThreat.goldenRuleEn : laneThreat.goldenRuleEs}
                </div>
              </div>

              <div
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border-subtle)',
                  borderRadius: 12,
                  padding: '9px 11px',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 8,
                }}
              >
                <AlertTriangle size={16} color="#ef4444" style={{ flexShrink: 0, marginTop: 2 }} />
                <div style={{ fontSize: '0.79rem', color: 'var(--ink-primary)', fontWeight: 600 }}>
                  <div style={{ fontSize: '0.69rem', color: '#ef4444', fontWeight: 800, textTransform: 'uppercase' }}>
                    {lang === 'en' ? 'Watch Out' : 'Qué Evitar'}
                  </div>
                  {lang === 'en' ? laneThreat.avoidEn : laneThreat.avoidEs}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Pokedex-style Pill Sub-Tabs */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          gap: 8,
          marginBottom: 14,
        }}
      >
        {(
          [
            { id: 'stats', label: lang === 'en' ? 'Base Stats' : 'Estadísticas' },
            { id: 'profile', label: lang === 'en' ? 'Threat Profile' : 'Perfil y Líneas' },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSubTab(tab.id)}
              style={{
                padding: '6px 16px',
                borderRadius: 999,
                background: active ? `${theme.glow.replace('0.34', '0.14')}` : 'transparent',
                border: `1.5px solid ${active ? theme.color : 'var(--border-subtle)'}`,
                color: active ? 'var(--ink-primary)' : 'var(--ink-secondary)',
                fontSize: '0.8rem',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {subTab === 'stats' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 520, margin: '0 auto' }}>
          {statRows.map((row) => {
            const pct = Math.min(100, Math.max(12, Math.round((row.value / row.max) * 100)));
            return (
              <div
                key={row.label}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '84px 40px 1fr',
                  alignItems: 'center',
                  gap: 10,
                }}
              >
                <span style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)', fontWeight: 600 }}>
                  {row.label}
                </span>
                <span
                  style={{
                    fontSize: '0.84rem',
                    color: 'var(--ink-primary)',
                    fontWeight: 800,
                    textAlign: 'right',
                  }}
                >
                  {row.value}
                </span>
                <div className="advantage-track" style={{ height: 8 }}>
                  <div
                    style={{
                      width: `${pct}%`,
                      height: '100%',
                      borderRadius: 999,
                      background: `linear-gradient(90deg, ${theme.color}, ${theme.color}cc)`,
                      transition: 'width 0.3s ease',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div
          className="soft-tile"
          style={{
            padding: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            maxWidth: 560,
            margin: '0 auto',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, justifyContent: 'center' }}>
            {lanes.map((l) => (
              <span
                key={l}
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: 'var(--accent-violet-soft)',
                  color: 'var(--accent-violet)',
                }}
              >
                {l}
              </span>
            ))}
            {traits.map((trait) => (
              <span
                key={trait}
                style={{
                  fontSize: '0.73rem',
                  fontWeight: 700,
                  padding: '3px 10px',
                  borderRadius: 999,
                  background: 'var(--danger-soft)',
                  color: 'var(--danger)',
                }}
              >
                {TRAIT_LABELS[trait][lang]}
              </span>
            ))}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, 1fr)',
              gap: 8,
            }}
          >
            {[
              { label: lang === 'en' ? 'HP' : 'Vida', val: Math.round(champion.stats.hp) },
              { label: lang === 'en' ? 'Armor' : 'Armadura', val: Math.round(champion.stats.armor) },
              { label: lang === 'en' ? 'MR' : 'Res. Mág.', val: Math.round(champion.stats.spellblock) },
              { label: lang === 'en' ? 'Range' : 'Rango', val: Math.round(champion.stats.attackrange) },
            ].map((s) => (
              <div
                key={s.label}
                style={{
                  background: 'var(--bg-surface)',
                  borderRadius: 10,
                  padding: '7px 8px',
                  textAlign: 'center',
                  border: '1px solid var(--border-subtle)',
                }}
              >
                <div style={{ fontSize: '0.68rem', color: 'var(--ink-muted)', fontWeight: 700 }}>
                  {s.label}
                </div>
                <div style={{ fontSize: '0.86rem', color: 'var(--ink-primary)', fontWeight: 800 }}>
                  {s.val}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(onInspectCounters || onUseInMatch) && (
        <div
          style={{
            display: 'flex',
            justifyContent: 'center',
            gap: 10,
            marginTop: 16,
            flexWrap: 'wrap',
          }}
        >
          {onInspectCounters && (
            <button
              type="button"
              className="primary-cta"
              onClick={() => onInspectCounters(champion)}
              style={{ padding: '10px 18px', fontSize: '0.84rem' }}
            >
              <Shield size={15} />
              <span>{lang === 'en' ? 'See Counters' : 'Ver Counters'}</span>
            </button>
          )}
          {onUseInMatch && (
            <button
              type="button"
              className="secondary-pill-btn"
              onClick={() => onUseInMatch(champion)}
              style={{ padding: '10px 16px', fontSize: '0.84rem' }}
            >
              <Wrench size={15} />
              <span>{lang === 'en' ? 'Use in Match' : 'Usar en Partida'}</span>
            </button>
          )}
        </div>
      )}
    </div>
  );
}
