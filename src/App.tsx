import { useCallback, useEffect, useRef, useState } from 'react';
import { AlertTriangle, CloudOff, HelpCircle, Menu, Moon, RefreshCw, Shield, SlidersHorizontal, Sparkles, Sun, Swords, Wrench, X } from 'lucide-react';
import { CounterListPanel } from './components/CounterListPanel';
import { InGameBuildPanel } from './components/InGameBuildPanel';
import { formatRelativeTime, getUiText, type Lang } from './i18n/translations';
import { checkForNewPatch, loadPatchDataset } from './services/ddragon';
import type { ChampionData, PatchDataset } from './types/lol';

type ActiveTab = 'counters' | 'build';
type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = 'lol_counter_theme';
const LANG_STORAGE_KEY = 'lol_counter_lang';
const GUIDES_STORAGE_KEY = 'lol_counter_guides';
const AUTO_CHECK_INTERVAL_MS = 1000 * 60 * 15; // 15 minutes

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // Ignore storage errors
  }
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

function getInitialLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === 'es' || saved === 'en') return saved;
  } catch {
    // Ignore storage errors
  }
  return 'es';
}

function getInitialGuides(): boolean {
  try {
    const saved = localStorage.getItem(GUIDES_STORAGE_KEY);
    if (saved === 'false') return false;
  } catch {
    // Ignore storage errors
  }
  return true;
}

export function App() {
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [lang, setLang] = useState<Lang>(getInitialLang);
  const [showGuides, setShowGuides] = useState<boolean>(getInitialGuides);
  const [dataset, setDataset] = useState<PatchDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [syncWarning, setSyncWarning] = useState<string | null>(null);
  const [autoUpdateBanner, setAutoUpdateBanner] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);
  const datasetRef = useRef<PatchDataset | null>(null);

  useEffect(() => {
    datasetRef.current = dataset;
  }, [dataset]);

  useEffect(() => {
    const onOutsideClick = (event: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(event.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutsideClick);
    return () => document.removeEventListener('mousedown', onOutsideClick);
  }, []);

  const [activeTab, setActiveTab] = useState<ActiveTab>('counters');
  const [enemyChampion, setEnemyChampion] = useState<ChampionData | null>(null);
  const [enemyTeam, setEnemyTeam] = useState<ChampionData[]>([]);
  const [myChampion, setMyChampion] = useState<ChampionData | null>(null);

  const t = getUiText(lang);

  const applyDataset = useCallback((data: PatchDataset) => {
    setDataset(data);
    setError(null);
    setSyncWarning(null);
  }, []);

  const syncPatch = useCallback(
    async (force = false) => {
      try {
        if (force) setSyncing(true);
        const data = await loadPatchDataset(force);
        applyDataset(data);
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'No se pudo conectar con Riot Data Dragon.';
        if (datasetRef.current) {
          // Hay datos válidos en pantalla: no se rompe la UI, solo se avisa.
          setSyncWarning(message);
        } else {
          setError(message);
        }
      } finally {
        setLoading(false);
        setSyncing(false);
      }
    },
    [applyDataset],
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', theme === 'dark' ? '#0c0d16' : '#f2f3f9');
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // Ignore storage errors
    }
  }, [lang]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileMenuOpen]);

  useEffect(() => {
    try {
      localStorage.setItem(GUIDES_STORAGE_KEY, String(showGuides));
    } catch {
      // Ignore storage errors
    }
  }, [showGuides]);

  // Carga inicial: única vía de entrada de datos (promesa encadenada, sin
  // setState síncrono dentro del efecto). syncPatch se reserva para refrescos.
  useEffect(() => {
    let active = true;
    loadPatchDataset(false)
      .then((data) => {
        if (active) applyDataset(data);
      })
      .catch((err: unknown) => {
        if (active && !datasetRef.current) {
          setError(err instanceof Error ? err.message : 'No se pudo conectar con Riot Data Dragon.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [applyDataset]);

  // Automatic background patch detection & adaptation
  useEffect(() => {
    if (!dataset) return;
    let active = true;

    const verifyLatest = async () => {
      const updated = await checkForNewPatch(dataset.version);
      if (active && updated && updated.version !== dataset.version) {
        setDataset(updated);
        setMyChampion((prev) => (prev ? updated.championsById[prev.id] ?? prev : null));
        setEnemyChampion((prev) => (prev ? updated.championsById[prev.id] ?? prev : null));
        setEnemyTeam((prev) => prev.map((c) => updated.championsById[c.id] ?? c));
        setAutoUpdateBanner(updated.version);
      }
    };

    void verifyLatest();
    const interval = setInterval(() => void verifyLatest(), AUTO_CHECK_INTERVAL_MS);
    const onFocus = () => void verifyLatest();
    window.addEventListener('focus', onFocus);

    return () => {
      active = false;
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [dataset]);

  const handleOpenBuildWithCounter = (myChamp: ChampionData, enemyChamp: ChampionData) => {
    setMyChampion(myChamp);
    if (enemyChamp.id === myChamp.id) {
      setEnemyChampion(null);
      setEnemyTeam([]);
    } else {
      setEnemyChampion(enemyChamp);
      setEnemyTeam((prev) => {
        const filtered = prev.filter((c) => c.id !== myChamp.id && c.id !== enemyChamp.id);
        return [enemyChamp, ...filtered].slice(0, 5);
      });
    }
    setActiveTab('build');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeSplashId =
    activeTab === 'build'
      ? (myChampion?.id ?? enemyTeam[0]?.id ?? 'Yasuo')
      : (enemyChampion?.id ?? 'Aatrox');

  return (
    <>
      <div className="lol-backdrop" aria-hidden="true">
        <div
          key={activeSplashId}
          className="lol-backdrop-splash"
          style={{
            backgroundImage: `url(https://ddragon.leagueoflegends.com/cdn/img/champion/splash/${activeSplashId}_0.jpg)`,
          }}
        />
        <div className="lol-backdrop-hexgrid" />
        <div className="lol-backdrop-orb lol-orb-1" />
        <div className="lol-backdrop-orb lol-orb-2" />
        <div className="lol-backdrop-scrim" />
      </div>

      <div className="app-shell">
      {/* Clean Top Bar */}
      <header className="app-header">
        <button
          type="button"
          className="brand-btn"
          onClick={() => {
            setEnemyChampion(null);
            setActiveTab('counters');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          aria-label="Ir al menú principal"
        >
          <div className="brand-mark">
            <Swords size={21} />
          </div>
          <div>
            <h1
              style={{
                margin: 0,
                fontSize: '1.15rem',
                fontWeight: 800,
                letterSpacing: '-0.02em',
                color: 'var(--ink-primary)',
                lineHeight: 1.15,
              }}
            >
              LoL Counter
            </h1>
            <div style={{ fontSize: '0.73rem', color: 'var(--ink-secondary)', fontWeight: 500 }}>
              {t.appSubtitle}
            </div>
          </div>
        </button>

        <div className="header-actions" ref={settingsRef} style={{ position: 'relative' }}>
          {dataset && (
            <span
              className={`patch-badge ${dataset.isOfflineFallback ? 'is-offline' : ''}`}
              title={`${t.dataUpdated} ${formatRelativeTime(dataset.fetchedAt, lang)}`}
            >
              <span className="patch-dot" />
              <span>{dataset.version}</span>
              <span
                className={`patch-badge-age ${dataset.isOfflineFallback ? 'patch-badge-offline' : ''}`}
              >
                {dataset.isOfflineFallback
                  ? t.offlineBadge
                  : t.updatedAgo.replace('{time}', formatRelativeTime(dataset.fetchedAt, lang))}
              </span>
            </span>
          )}
          <button
            type="button"
            className="icon-circle-btn"
            onClick={() => setSettingsOpen((prev) => !prev)}
            aria-expanded={settingsOpen}
            aria-label={lang === 'en' ? 'Settings' : 'Ajustes'}
            title={lang === 'en' ? 'Settings' : 'Ajustes'}
            style={{
              borderColor: settingsOpen ? 'var(--border-strong)' : undefined,
              color: settingsOpen ? 'var(--accent-violet)' : undefined,
            }}
          >
            <SlidersHorizontal size={15} />
            <span className="sync-label">{lang === 'en' ? 'Settings' : 'Ajustes'}</span>
          </button>
          <button
            type="button"
            className="icon-circle-btn mobile-menu-trigger"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-menu"
            aria-label={mobileMenuOpen ? 'Cerrar menú' : 'Abrir menú'}
            title={mobileMenuOpen ? 'Cerrar menú' : 'Menú'}
            style={{ width: 36, padding: 0 }}
          >
            {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>

          {settingsOpen && (
            <div
              className="surface-card"
              style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                width: 248,
                padding: 10,
                zIndex: 70,
                display: 'flex',
                flexDirection: 'column',
                gap: 6,
                boxShadow: '0 18px 42px rgba(20, 21, 34, 0.24)',
              }}
            >
              <button
                type="button"
                className="soft-tile"
                onClick={() => setLang((prev) => (prev === 'es' ? 'en' : 'es'))}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--ink-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span>{lang === 'en' ? 'Language' : 'Idioma'}</span>
                <span style={{ color: 'var(--accent-violet)', fontWeight: 800 }}>
                  {lang === 'en' ? 'English (EN)' : 'Español (ES)'}
                </span>
              </button>

              <button
                type="button"
                className="soft-tile"
                onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--ink-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span>{lang === 'en' ? 'Theme' : 'Tema'}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--accent-violet)' }}>
                  {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
                  {theme === 'dark' ? (lang === 'en' ? 'Dark' : 'Oscuro') : (lang === 'en' ? 'Light' : 'Claro')}
                </span>
              </button>

              <button
                type="button"
                className="soft-tile"
                onClick={() => setShowGuides((prev) => !prev)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--ink-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span>{lang === 'en' ? 'Guide tips' : 'Guías de ayuda'}</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: showGuides ? 'var(--accent-mint)' : 'var(--ink-muted)' }}>
                  <HelpCircle size={14} />
                  {showGuides ? (lang === 'en' ? 'On' : 'Activas') : (lang === 'en' ? 'Off' : 'Ocultas')}
                </span>
              </button>

              <button
                type="button"
                className="soft-tile"
                onClick={() => {
                  void syncPatch(true);
                  setSettingsOpen(false);
                }}
                disabled={syncing || loading}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '9px 12px',
                  border: '1px solid var(--border-subtle)',
                  color: 'var(--ink-primary)',
                  fontSize: '0.82rem',
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                <span>{syncing ? t.syncing : t.sync}</span>
                <RefreshCw
                  size={14}
                  color="var(--accent-violet)"
                  style={{ animation: syncing ? 'spin 1s linear infinite' : undefined }}
                />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Auto-Update Notification */}
      {autoUpdateBanner && (
        <div
          className="surface-card"
          role="status"
          aria-live="polite"
          style={{
            marginBottom: 14,
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 10,
            background: 'var(--accent-violet-soft)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 700, color: 'var(--accent-violet)' }}>
            <Sparkles size={16} />
            <span>
              {t.autoUpdatedToast} {autoUpdateBanner}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAutoUpdateBanner(null)}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--accent-violet)',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {t.close}
          </button>
        </div>
      )}

      {/* Data status: offline cache or failed refresh (never blocks valid data) */}
      {dataset && !autoUpdateBanner && (dataset.isOfflineFallback || syncWarning) && (
        <div
          className="surface-card data-status-banner"
          role="status"
          aria-live="polite"
          style={{
            marginBottom: 14,
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            background: 'var(--bg-soft)',
            borderColor: 'var(--border-strong)',
          }}
        >
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              fontSize: '0.82rem',
              fontWeight: 600,
              color: 'var(--ink-secondary)',
            }}
          >
            {dataset.isOfflineFallback ? (
              <CloudOff size={16} color="var(--accent-amber, #d97706)" aria-hidden="true" />
            ) : (
              <AlertTriangle size={16} color="var(--accent-amber, #d97706)" aria-hidden="true" />
            )}
            <span>
              {dataset.isOfflineFallback
                ? t.offlineBanner.replace('{version}', dataset.version)
                : t.syncFailedBanner.replace('{version}', dataset.version)}
            </span>
          </span>
          <button
            type="button"
            className="secondary-pill-btn"
            onClick={() => void syncPatch(true)}
            disabled={syncing}
            style={{ flexShrink: 0 }}
          >
            <RefreshCw size={13} style={{ animation: syncing ? 'spin 1s linear infinite' : undefined }} />
            <span>{syncing ? t.syncing : t.sync}</span>
          </button>
        </div>
      )}

      {/* Desktop Pill Dock Navigation */}
      {dataset && (
        <nav className="desktop-tabs" aria-label="Modo de consulta">
          <button
            type="button"
            className={`dock-tab-btn ${activeTab === 'counters' ? 'active' : ''}`}
            onClick={() => setActiveTab('counters')}
          >
            <Shield size={16} />
            {t.tabCounters}
          </button>
          <button
            type="button"
            className={`dock-tab-btn ${activeTab === 'build' ? 'active' : ''}`}
            onClick={() => setActiveTab('build')}
          >
            <Wrench size={16} />
            {t.tabBuild}
          </button>
        </nav>
      )}

      {/* Main Content */}
      {loading ? (
        <div
          className="surface-card"
          style={{
            padding: 44,
            textAlign: 'center',
            color: 'var(--ink-secondary)',
            fontWeight: 600,
          }}
        >
          {t.loadingPatch}
        </div>
      ) : error || !dataset ? (
        <div
          className="surface-card"
          style={{
            padding: 32,
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 14,
          }}
        >
          <div style={{ color: 'var(--danger)', fontWeight: 700 }}>
            {error ?? 'Error'}
          </div>
          <button
            type="button"
            className="primary-cta"
            onClick={() => void syncPatch(true)}
          >
            {t.retryConnection}
          </button>
        </div>
      ) : activeTab === 'counters' ? (
        <CounterListPanel
          dataset={dataset}
          lang={lang}
          showGuides={showGuides}
          enemyChampion={enemyChampion}
          onSelectEnemy={setEnemyChampion}
          onOpenBuildWithCounter={handleOpenBuildWithCounter}
        />
      ) : (
        <InGameBuildPanel
          dataset={dataset}
          lang={lang}
          showGuides={showGuides}
          myChampion={myChampion}
          enemyTeam={enemyTeam}
          onSelectMyChampion={(champ) => {
            setMyChampion(champ);
            if (champ) {
              setEnemyTeam((prev) => prev.filter((e) => e.id !== champ.id));
              if (enemyChampion?.id === champ.id) {
                setEnemyChampion(null);
              }
            }
          }}
          onChangeEnemyTeam={(team) => {
            const clean = myChampion ? team.filter((e) => e.id !== myChampion.id) : team;
            setEnemyTeam(clean.slice(0, 5));
            setEnemyChampion(clean[0] ?? null);
          }}
        />
      )}

      {/* Mobile Navigation Drawer */}
      {dataset && mobileMenuOpen && (
        <>
          <button
            type="button"
            className="mobile-menu-backdrop"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Cerrar menú"
          />
          <aside id="mobile-menu" className="mobile-menu-drawer" aria-label="Menú principal">
            <div className="mobile-menu-heading">
              <div>
                <span>LoL Counter</span>
                <small>{t.appSubtitle}</small>
              </div>
              <button
                type="button"
                className="icon-circle-btn"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Cerrar menú"
                style={{ width: 36, padding: 0 }}
              >
                <X size={18} />
              </button>
            </div>

            <nav className="mobile-menu-nav" aria-label="Navegación principal">
              <button
                type="button"
                className={activeTab === 'counters' ? 'active' : ''}
                onClick={() => {
                  setActiveTab('counters');
                  setMobileMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <Shield size={18} />
                <span>
                  <strong>{t.tabCountersShort}</strong>
                  <small>{lang === 'es' ? 'Elegir counter por línea' : 'Pick a lane counter'}</small>
                </span>
              </button>
              <button
                type="button"
                className={activeTab === 'build' ? 'active' : ''}
                onClick={() => {
                  setActiveTab('build');
                  setMobileMenuOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
              >
                <Wrench size={18} />
                <span>
                  <strong>{t.tabBuildShort}</strong>
                  <small>{lang === 'es' ? 'Objetos y juego actual' : 'Build and live game'}</small>
                </span>
              </button>
            </nav>

            <div className="mobile-menu-settings">
              <button
                type="button"
                onClick={() => setLang((prev) => (prev === 'es' ? 'en' : 'es'))}
              >
                <span>{lang === 'es' ? 'Idioma' : 'Language'}</span>
                <strong>{lang.toUpperCase()}</strong>
              </button>
              <button
                type="button"
                onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
              >
                {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
                <span>{theme === 'dark'
                  ? (lang === 'es' ? 'Modo claro' : 'Light mode')
                  : (lang === 'es' ? 'Modo oscuro' : 'Dark mode')}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  void syncPatch(true);
                  setMobileMenuOpen(false);
                }}
                disabled={syncing || loading}
              >
                <RefreshCw size={17} className={syncing ? 'spin-icon' : undefined} />
                <span>{syncing ? t.syncing : t.sync}</span>
              </button>
            </div>
          </aside>
        </>
      )}
    </div>
    </>
  );
}

export default App;
