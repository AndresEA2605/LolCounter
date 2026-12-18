import { useState } from 'react';
import { AlertTriangle, Compass, Eye, Swords } from 'lucide-react';
import type { ChampionData } from '../types/lol';
import { EARLY_FIGHTERS, FARMING_JUNGLERS } from '../engine/jungleMatchupPlan';

interface JunglePathingGuideProps {
  myChampion: ChampionData;
  enemyJungler: ChampionData;
  lang: 'es' | 'en';
}

type Bilingual = { es: string; en: string };
type MapView = 'mine' | 'enemy';
type MapSide = 'blue' | 'red';
type CampId = (typeof KAYN_PATCH_PATH.commonRoute)[number];

const KAYN_PATCH_PATH = {
  patch: '16.24',
  firstCamps: [
    { camp: 'Azul', campEn: 'Blue', share: '44.3%' },
    { camp: 'Picuchillos', campEn: 'Raptors', share: '41.3%' },
    { camp: 'Rojo', campEn: 'Red', share: '10.8%' },
    { camp: 'Lobos', campEn: 'Wolves', share: '3.6%' },
  ],
  commonRoute: ['blue', 'gromp', 'wolves', 'raptors', 'red', 'krugs'] as const,
  alternativeRoute: ['raptors', 'red', 'krugs', 'wolves', 'blue', 'gromp'] as const,
  source: 'https://www.leagueofgraphs.com/champions/jungle-paths/kayn',
};
const POPPY_KAYN_SOURCE = 'https://op.gg/lol/champions/kayn/counters/jungle?target_champion=poppy&type=flex';
const POPPY_PATH_SOURCE = 'https://op.gg/lol/champions/poppy/jungle-paths/jungle?patch=16.24&region=global&tier=emerald_plus&type=ranked';

const CAMP_LABELS: Record<(typeof KAYN_PATCH_PATH.commonRoute)[number], Bilingual> = {
  blue: { es: 'Azul', en: 'Blue' },
  gromp: { es: 'Gromp', en: 'Gromp' },
  wolves: { es: 'Lobos', en: 'Wolves' },
  raptors: { es: 'Picuchillos', en: 'Raptors' },
  red: { es: 'Rojo', en: 'Red' },
  krugs: { es: 'Krugs', en: 'Krugs' },
};

// The map asset is the user-supplied 1280 × 1103 image. Positions are stored
// per camp and per side, never per route step: changing the route only changes
// the connecting line and the marker numbers, not where a camp lives.
// These anchors are user-supplied approximations, not official game coordinates.
const MAP_WIDTH = 1280;
const MAP_HEIGHT = 1103;
const CAMP_ANCHORS: Record<MapSide, Record<CampId, [number, number]>> = {
  blue: {
    blue: [450, 450],
    gromp: [585, 300],
    wolves: [550, 500],
    raptors: [650, 640],
    red: [520, 750],
    krugs: [410, 570],
  },
  red: {
    blue: [850, 520],
    gromp: [1025, 450],
    wolves: [900, 400],
    raptors: [760, 320],
    red: [950, 600],
    krugs: [1010, 700],
  },
};

export function JunglePathingGuide({ myChampion, enemyJungler, lang }: JunglePathingGuideProps) {
  const [mapView, setMapView] = useState<MapView>('mine');
  const [side, setSide] = useState<MapSide>('blue');
  const isEn = lang === 'en';
  const poppyVsKayn = myChampion.id === 'Poppy' && enemyJungler.id === 'Kayn';
  const earlyAdvantage = poppyVsKayn || (EARLY_FIGHTERS.has(myChampion.id) && FARMING_JUNGLERS.has(enemyJungler.id));
  const earlyDisadvantage = EARLY_FIGHTERS.has(enemyJungler.id) && FARMING_JUNGLERS.has(myChampion.id);
  const hasPatchPathSample = enemyJungler.id === 'Kayn';
  const route = mapView === 'mine'
    ? ['red', 'krugs', 'raptors', 'wolves', 'blue', 'gromp'] as const
    : hasPatchPathSample
      ? KAYN_PATCH_PATH.commonRoute
      : [];
  // Enemy routes are drawn on the opposite side of the map from the player.
  const displaySide: MapSide = mapView === 'enemy' ? (side === 'blue' ? 'red' : 'blue') : side;
  const campPoints = route.map((camp) => CAMP_ANCHORS[displaySide][camp]);
  const routePath = campPoints.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const duelVerdict = poppyVsKayn
    ? { es: 'VENTAJA TEMPRANA PARA POPPY, CONDICIONAL', en: 'EARLY EDGE TO POPPY, CONDITIONAL' }
    : earlyAdvantage
      ? { es: 'VENTAJA PROBABLE POR ARQUETIPO', en: 'LIKELY ARCHETYPE EDGE' }
      : earlyDisadvantage
        ? { es: 'NO BUSQUES EL 1v1 TEMPRANO', en: 'AVOID THE EARLY 1v1' }
        : { es: 'DUELO INCIERTO · SIN DATOS 1v1', en: 'UNCERTAIN DUEL · NO 1v1 DATA' };
  const stealVerdict = poppyVsKayn || earlyAdvantage
    ? { es: 'SÍ, PERO SOLO CON VENTANA SEGURA', en: 'YES, BUT ONLY WITH A SAFE WINDOW' }
    : earlyDisadvantage
      ? { es: 'NO RECOMENDABLE AL INICIO', en: 'NOT RECOMMENDED EARLY' }
      : { es: 'NO A CIEGAS · ESPERA INFORMACIÓN', en: 'NOT BLINDLY · GET INFORMATION FIRST' };

  return (
    <section className="surface-card" style={{ padding: 20 }} aria-labelledby="jungle-pathing-title">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div className="pastel-badge pastel-mint" style={{ width: 36, height: 36, borderRadius: 11 }}><Compass size={18} /></div>
        <div>
          <h3 id="jungle-pathing-title" style={{ margin: 0, fontSize: '1rem', fontWeight: 850, color: 'var(--ink-primary)' }}>
            {isEn ? 'Jungle matchup plan' : 'Plan del matchup de jungla'}: {myChampion.nameEs} vs {enemyJungler.nameEs}
          </h3>
          <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
            {isEn ? 'Duel, invade decision and likely route' : 'Duelo, decisión de invasión y ruta probable'}
          </div>
        </div>
      </div>

      <div className="grid-items" style={{ marginBottom: 14 }}>
        <div className="soft-tile" style={{ padding: 13 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.75rem', fontWeight: 850, color: 'var(--ink-secondary)' }}><Swords size={16} />{isEn ? 'EARLY 1v1' : 'DUELO TEMPRANO'}</div>
          <strong style={{ display: 'block', marginTop: 6, color: poppyVsKayn ? 'var(--accent-mint)' : earlyDisadvantage ? 'var(--accent-amber)' : 'var(--ink-primary)', fontSize: '0.84rem' }}>{isEn ? duelVerdict.en : duelVerdict.es}</strong>
          <p style={{ margin: '5px 0 0', fontSize: '0.76rem', lineHeight: 1.45, color: 'var(--ink-secondary)' }}>
            {poppyVsKayn
              ? (isEn ? "W stops Kayn's Q. Fight only with W ready, enough health and nearby lane priority." : 'La W corta la Q de Kayn. Pelea solo con W disponible, vida suficiente y prioridad cercana.')
              : (isEn ? 'Archetype estimate, not measured 1v1 data. Check health and lane priority.' : 'Estimación por arquetipo, no dato 1v1. Revisa vida y prioridad de líneas.')}
          </p>
          {poppyVsKayn && <a href={POPPY_KAYN_SOURCE} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 5, fontSize: '0.72rem', color: 'var(--accent-violet)' }}>{isEn ? 'OP.GG: Poppy W interrupts Kayn Q' : 'OP.GG: la W de Poppy interrumpe la Q de Kayn'}</a>}
        </div>
        <div className="soft-tile" style={{ padding: 13 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.75rem', fontWeight: 850, color: 'var(--ink-secondary)' }}><Eye size={16} />{isEn ? 'IS THEIR JUNGLE STEALABLE?' : '¿SE PUEDE ROBAR SU JUNGLA?'}</div>
          <strong style={{ display: 'block', marginTop: 6, color: earlyDisadvantage ? 'var(--accent-amber)' : 'var(--accent-mint)', fontSize: '0.84rem' }}>{isEn ? stealVerdict.en : stealVerdict.es}</strong>
          <p style={{ margin: '5px 0 0', fontSize: '0.76rem', lineHeight: 1.45, color: 'var(--ink-secondary)' }}>
            {isEn ? 'Steal if you see them opposite, have lane priority and a safe exit; otherwise take your opposite camps.' : 'Roba si lo ves al otro lado, tienes prioridad y salida segura; si no, toma tus campamentos opuestos.'}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, margin: '12px 0' }}>
        <div className="filter-pills-row" role="group" aria-label={isEn ? 'Whose route to show' : 'Ruta que se muestra'}>
          <button type="button" className={`filter-pill ${mapView === 'mine' ? 'active' : ''}`} aria-pressed={mapView === 'mine'} onClick={() => setMapView('mine')}>{isEn ? 'My suggested route' : 'Mi ruta sugerida'}</button>
          <button type="button" className={`filter-pill ${mapView === 'enemy' ? 'active' : ''}`} aria-pressed={mapView === 'enemy'} disabled={!hasPatchPathSample} onClick={() => setMapView('enemy')}>{isEn ? `${enemyJungler.nameEn}'s likely route` : `Ruta probable de ${enemyJungler.nameEs}`}</button>
        </div>
        <div className="filter-pills-row" role="group" aria-label={isEn ? 'Your side of the map' : 'Tu lado del mapa'}>
          <button type="button" className={`filter-pill ${side === 'blue' ? 'active' : ''}`} aria-pressed={side === 'blue'} onClick={() => setSide('blue')}>{isEn ? 'Blue side' : 'Lado azul'}</button>
          <button type="button" className={`filter-pill ${side === 'red' ? 'active' : ''}`} aria-pressed={side === 'red'} onClick={() => setSide('red')}>{isEn ? 'Red side' : 'Lado rojo'}</button>
        </div>
      </div>

      <div style={{ position: 'relative', overflow: 'hidden', border: '1px solid var(--border-subtle)', borderRadius: 14, background: '#101820', aspectRatio: `${MAP_WIDTH} / ${MAP_HEIGHT}` }}>
        <img src="/summoners-rift-pathing.webp" alt={isEn ? "Summoner's Rift map" : 'Mapa de la Grieta del Invocador'} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
        {campPoints.length > 0 ? (
          <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} role="img" aria-label={isEn ? `${mapView === 'mine' ? 'Recommended' : 'Likely enemy'} jungle route` : `Ruta ${mapView === 'mine' ? 'recomendada' : 'probable del rival'}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path d={routePath} fill="none" stroke={mapView === 'mine' ? '#42efaa' : '#ffc45c'} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={mapView === 'enemy' ? '20 13' : undefined} opacity="0.96" />
            {campPoints.map(([x, y], index) => (
              <g key={`${x}-${y}-${index}`}>
                <circle cx={x} cy={y} r="18" fill="#151927" stroke={mapView === 'mine' ? '#42efaa' : '#ffc45c'} strokeWidth="6" />
                <text x={x} y={y + 6} textAnchor="middle" fill="#fff" fontSize="18" fontWeight="900">{index + 1}</text>
              </g>
            ))}
          </svg>
        ) : (
          <div style={{ position: 'absolute', inset: 'auto 10px 10px', padding: 10, borderRadius: 10, background: 'rgba(15,18,30,.92)', color: '#fff', fontSize: '0.75rem' }}>
            {isEn ? `No reliable patch ${KAYN_PATCH_PATH.patch} route sample for ${enemyJungler.nameEn}. Ward an entrance and read the first lane that gives a leash; the map won't invent a route.` : `No hay una muestra fiable de rutas del parche ${KAYN_PATCH_PATH.patch} para ${enemyJungler.nameEs}. Pon visión en una entrada y observa qué línea le da leash; el mapa no inventará una ruta.`}
          </div>
        )}
      </div>

      {mapView === 'mine' ? (
        <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>
          {isEn ? `Suggested six-camp template for ${myChampion.nameEn}: ` : `Plantilla sugerida de seis campamentos para ${myChampion.nameEs}: `}
          {['red', 'krugs', 'raptors', 'wolves', 'blue', 'gromp'].map((camp, index) => (
            <span key={camp}>{index > 0 ? ' → ' : ''}{CAMP_LABELS[camp as keyof typeof CAMP_LABELS][lang]}</span>
          ))}
          <span>{isEn ? `. No verified champion-specific path sample for ${myChampion.nameEn} is available for patch 16.24.` : `. No hay una muestra verificada de ruta específica de ${myChampion.nameEs} para el parche 16.24.`}</span>
          {myChampion.id === 'Poppy' && <a href={POPPY_PATH_SOURCE} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginLeft: 5, color: 'var(--accent-violet)' }}>{isEn ? 'OP.GG path sample' : 'Muestra de rutas OP.GG'}</a>}
        </div>
      ) : hasPatchPathSample ? (
        <div style={{ marginTop: 8, fontSize: '0.75rem', color: 'var(--ink-secondary)' }}>
          <strong>{isEn ? 'Kayn starts (patch 16.24): ' : 'Inicios de Kayn (parche 16.24): '}</strong>
          {KAYN_PATCH_PATH.firstCamps.map((entry, index) => <span key={entry.camp}>{index ? ' · ' : ''}{isEn ? entry.campEn : entry.camp} {entry.share}</span>)}
          <div style={{ marginTop: 4 }}>
            {isEn ? 'Most common full clear: ' : 'Ruta completa más frecuente: '}
            {KAYN_PATCH_PATH.commonRoute.map((camp, index) => <span key={camp}>{index ? ' → ' : ''}{CAMP_LABELS[camp][lang]}</span>)}
            <span>{isEn ? ' (14.5% of paths, 50.5% win rate).' : ' (14.5% de las rutas, 50.5% de victorias).'}</span>
          </div>
          <div style={{ marginTop: 4 }}>
            {isEn ? 'Alternative: ' : 'Alternativa: '}
            {KAYN_PATCH_PATH.alternativeRoute.map((camp, index) => <span key={camp}>{index ? ' → ' : ''}{CAMP_LABELS[camp][lang]}</span>)}
            <span>{isEn ? ' (5.6%).' : ' (5.6%).'}</span>
          </div>
          <a href={KAYN_PATCH_PATH.source} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 5, color: 'var(--accent-violet)' }}>
            {isEn ? 'Source: LeagueOfGraphs · patch 16.24 · all regions' : 'Fuente: LeagueOfGraphs · parche 16.24 · todas las regiones'}
          </a>
        </div>
      ) : null}

      <div style={{ display: 'grid', gap: 6, marginTop: 12 }} aria-label={isEn ? 'Matchup actions' : 'Decisiones para este matchup'}>
        {[
          {
            title: isEn ? 'Before camps spawn' : 'Antes de que aparezcan',
            text: poppyVsKayn
              ? (isEn ? 'Ward Kayn’s Blue or Raptors. Start Red.' : 'Pon visión en el Azul o Picuchillos de Kayn. Empieza en Rojo.')
              : (isEn ? 'Ward an entrance and start on the side that helps your first play.' : 'Vigila una entrada y empieza del lado que acerque tu primera jugada.'),
            icon: <Eye size={16} />,
          },
          {
            title: isEn ? 'When you spot them' : 'Cuando lo veas',
            text: poppyVsKayn
              ? (isEn ? 'Blue start: expect his clear toward Red. Raptors start: watch for a cross to your Blue.' : 'Si empieza Azul, espera que limpie hacia Rojo. Si empieza Picuchillos, vigila el cruce hacia tu Azul.')
              : (isEn ? 'Use the map route and first camp as clues; keep your nearby camps as the safe option.' : 'Usa la ruta y el primer campamento como pistas; tus campamentos cercanos son la opción segura.'),
            icon: <Compass size={16} />,
          },
          {
            title: isEn ? 'Fight or leave' : 'Decide si pelear',
            text: poppyVsKayn
              ? (isEn ? 'Poppy can stop Q with W. Contest only with W, enough health and lane priority.' : 'Poppy puede cortar la Q con W. Pelea solo con W, vida suficiente y prioridad de línea.')
              : (isEn ? 'Fight only with a clear health, level or numbers edge.' : 'Pelea solo con ventaja clara de vida, nivel o aliados.'),
            icon: <Swords size={16} />,
          },
        ].map((step, index) => (
          <div className="soft-tile" key={step.title} style={{ display: 'grid', gridTemplateColumns: '28px minmax(0, 1fr)', alignItems: 'start', gap: 9, padding: '9px 11px' }}>
            <span aria-hidden="true" style={{ width: 26, height: 26, borderRadius: '50%', display: 'grid', placeItems: 'center', background: 'var(--bg-surface)', color: 'var(--accent-violet)' }}>
              {index + 1}
            </span>
            <div>
              <strong style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--ink-primary)' }}>{step.icon}{step.title}</strong>
              <span style={{ display: 'block', marginTop: 3, fontSize: '0.76rem', lineHeight: 1.4, color: 'var(--ink-secondary)' }}>{step.text}</span>
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 8, color: 'var(--ink-muted)', fontSize: '0.7rem' }}>
        <AlertTriangle size={13} style={{ verticalAlign: 'middle', marginRight: 5, color: 'var(--accent-amber)' }} />
        {isEn ? 'Route stats are trends, not live tracking; duel advice is not a measured 1v1 win rate.' : 'Las rutas son tendencias, no seguimiento en vivo; el duelo no es una estadística 1v1.'}
      </div>
    </section>
  );
}
