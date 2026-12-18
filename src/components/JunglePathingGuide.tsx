import { useState } from 'react';
import { AlertTriangle, Check, Compass, Eye, Swords } from 'lucide-react';
import type { ChampionData } from '../types/lol';
import { EARLY_FIGHTERS, FARMING_JUNGLERS, getJungleMatchupGamePlan } from '../engine/jungleMatchupPlan';

interface JunglePathingGuideProps {
  myChampion: ChampionData;
  enemyJungler: ChampionData;
  lang: 'es' | 'en';
}

type Bilingual = { es: string; en: string };
type MapView = 'mine' | 'enemy';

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

// Camp centres aligned to the visible clearings in the supplied map artwork.
const BLUE_SIDE_CAMPS: Record<(typeof KAYN_PATCH_PATH.commonRoute)[number], [number, number]> = {
  blue: [600, 450],
  gromp: [460, 500],
  wolves: [600, 620],
  raptors: [760, 730],
  red: [940, 800],
  krugs: [850, 960],
};

export function JunglePathingGuide({ myChampion, enemyJungler, lang }: JunglePathingGuideProps) {
  const [mapView, setMapView] = useState<MapView>('mine');
  const [side, setSide] = useState<'blue' | 'red'>('blue');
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
  const campPoints = route.map((camp) => {
    const [baseX, baseY] = BLUE_SIDE_CAMPS[camp];
    const reflect = (side === 'red') !== (mapView === 'enemy');
    return reflect ? [1838 - baseX, 1149 - baseY] : [baseX, baseY];
  });
  const routePath = campPoints.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');
  const gamePlan = getJungleMatchupGamePlan(myChampion, enemyJungler, lang);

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
              ? (isEn ? "Poppy's W can stop Kayn's Q dash. This is a kit interaction, not a guaranteed duel result: health, level, cooldowns and nearby lane priority still decide it." : 'La W de Poppy puede detener el desplazamiento de la Q de Kayn. Es una interacción de habilidades, no una victoria segura: vida, nivel, enfriamientos y prioridad cercana siguen decidiendo el duelo.')
              : (isEn ? 'This is a champion-archetype estimate, not measured 1v1 data. Check health, level and nearby lane priority before committing.' : 'Esto es una estimación por arquetipo, no una estadística de duelos 1v1. Comprueba vida, nivel y prioridad de las líneas cercanas antes de entrar.')}
          </p>
          {poppyVsKayn && <a href={POPPY_KAYN_SOURCE} target="_blank" rel="noreferrer" style={{ display: 'inline-block', marginTop: 5, fontSize: '0.72rem', color: 'var(--accent-violet)' }}>{isEn ? 'OP.GG: Poppy W interrupts Kayn Q' : 'OP.GG: la W de Poppy interrumpe la Q de Kayn'}</a>}
        </div>
        <div className="soft-tile" style={{ padding: 13 }}>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: '0.75rem', fontWeight: 850, color: 'var(--ink-secondary)' }}><Eye size={16} />{isEn ? 'IS THEIR JUNGLE STEALABLE?' : '¿SE PUEDE ROBAR SU JUNGLA?'}</div>
          <strong style={{ display: 'block', marginTop: 6, color: earlyDisadvantage ? 'var(--accent-amber)' : 'var(--accent-mint)', fontSize: '0.84rem' }}>{isEn ? stealVerdict.en : stealVerdict.es}</strong>
          <p style={{ margin: '5px 0 0', fontSize: '0.76rem', lineHeight: 1.45, color: 'var(--ink-secondary)' }}>
            {isEn ? 'Go only after you see the enemy jungler on the opposite side, can enter and leave safely, and nearby allies can move first. If not, trade your opposite-side camps.' : 'Entra solo cuando veas al jungla rival al otro lado, tengas entrada y salida seguras y tus aliados cercanos puedan moverse primero. Si no, intercambia por tus campamentos del lado opuesto.'}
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

      <div style={{ position: 'relative', overflow: 'hidden', border: '1px solid var(--border-subtle)', borderRadius: 14, background: '#101820', aspectRatio: '1838 / 1149' }}>
        <img src="/summoners-rift-pathing.webp" alt={isEn ? "Summoner's Rift map" : 'Mapa de la Grieta del Invocador'} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
        {campPoints.length > 0 ? (
          <svg viewBox="0 0 1838 1149" role="img" aria-label={isEn ? `${mapView === 'mine' ? 'Recommended' : 'Likely enemy'} jungle route` : `Ruta ${mapView === 'mine' ? 'recomendada' : 'probable del rival'}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
            <path d={routePath} fill="none" stroke={mapView === 'mine' ? '#42efaa' : '#ffc45c'} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={mapView === 'enemy' ? '28 18' : undefined} opacity="0.96" />
            {campPoints.map(([x, y], index) => (
              <g key={`${x}-${y}-${index}`}>
                <circle cx={x} cy={y} r="26" fill="#151927" stroke={mapView === 'mine' ? '#42efaa' : '#ffc45c'} strokeWidth="8" />
                <text x={x} y={y + 9} textAnchor="middle" fill="#fff" fontSize="26" fontWeight="900">{index + 1}</text>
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

      <div style={{ display: 'grid', gap: 8, marginTop: 14 }}>
        <strong style={{ fontSize: '0.9rem', color: 'var(--ink-primary)' }}>{isEn ? 'Game plan, based on this matchup' : 'Plan de partida según este matchup'}</strong>
        {[
          { title: isEn ? '1 · Before camps spawn' : '1 · Antes de aparecer los campamentos', text: gamePlan.early, icon: <Eye size={16} /> },
          { title: isEn ? '2 · First route and tracking' : '2 · Primera ruta y seguimiento', text: gamePlan.mid, icon: <Compass size={16} /> },
          { title: isEn ? '3 · Fight or leave' : '3 · Pelear o retirarte', text: poppyVsKayn
            ? (isEn ? 'If Kayn is level 3 and you are healthy, Poppy can contest when W is ready and a wall is nearby. If W is down, you are low, or enemy lanes can rotate first, disengage.' : 'Si Kayn está nivel 3 y llegas con buena vida, Poppy puede disputarle si W está disponible y hay una pared cerca. Si gastaste W, estás bajo de vida o las líneas rivales pueden llegar primero, retírate.')
            : (isEn ? 'Commit only with a level, health or numbers advantage. If those are unclear, do not force the duel.' : 'Entra solo con ventaja de nivel, vida o número de aliados. Si no está clara, no fuerces el duelo.'), icon: <Swords size={16} /> },
          { title: isEn ? '4 · Steal decision' : '4 · Decisión de robo', text: isEn ? 'Stealing camps does not require changing your clear: cross only after you locate the enemy on the other side, check lane priority, take the nearest camp, and leave.' : 'Robar campamentos no exige cambiar toda tu ruta: cruza solo después de ubicar al rival al otro lado, revisa la prioridad de líneas, toma el campamento cercano y sal.', icon: <Check size={16} /> },
        ].map((step) => (
          <div className="soft-tile" key={step.title} style={{ display: 'flex', alignItems: 'flex-start', gap: 9, padding: 11 }}>
            <span style={{ color: 'var(--accent-violet)', marginTop: 2 }}>{step.icon}</span>
            <div><strong style={{ display: 'block', fontSize: '0.78rem', color: 'var(--ink-primary)' }}>{step.title}</strong><span style={{ fontSize: '0.76rem', lineHeight: 1.45, color: 'var(--ink-secondary)' }}>{step.text}</span></div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', marginTop: 10, padding: 10, borderRadius: 10, background: 'var(--bg-soft)', color: 'var(--ink-secondary)', fontSize: '0.74rem', lineHeight: 1.4 }}>
        <AlertTriangle size={16} style={{ flexShrink: 0, color: 'var(--accent-amber)' }} />
        {isEn ? 'Path percentages describe what players chose, not what the enemy in your match will do. The duel verdict is tactical guidance; no public site measures who wins an isolated level-3 fight.' : 'Los porcentajes describen lo que eligieron otros jugadores, no lo que hará el rival de tu partida. El veredicto de duelo es orientación táctica; ninguna fuente pública mide quién gana un 1v1 aislado al nivel 3.'}
      </div>
    </section>
  );
}
