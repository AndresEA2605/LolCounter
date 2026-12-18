import { useState } from 'react';
import { AlertTriangle, ArrowRight, Compass, ShieldCheck } from 'lucide-react';
import type { ChampionData } from '../types/lol';

interface JunglePathingGuideProps {
  myChampion: ChampionData;
  enemyJungler: ChampionData;
  lang: 'es' | 'en';
}

const EARLY_FIGHTERS = new Set([
  'Briar', 'Elise', 'Graves', 'JarvanIV', 'Kindred', 'LeeSin', 'Nidalee', 'Olaf',
  'Pantheon', 'Poppy', 'RekSai', 'Shaco', 'Trundle', 'Udyr', 'Vi', 'Volibear',
  'Warwick', 'XinZhao', 'MonkeyKing',
]);
const SCALING_JUNGLERS = new Set([
  'Amumu', 'Evelynn', 'Fiddlesticks', 'Ivern', 'Karthus', 'Kayn', 'MasterYi', 'Shyvana',
]);

type RouteMode = 'safe' | 'steal';

export function JunglePathingGuide({ myChampion, enemyJungler, lang }: JunglePathingGuideProps) {
  const [routeMode, setRouteMode] = useState<RouteMode>('safe');
  const [side, setSide] = useState<'blue' | 'red'>('blue');
  const isEn = lang === 'en';
  const favoredToInvade = EARLY_FIGHTERS.has(myChampion.id) && SCALING_JUNGLERS.has(enemyJungler.id);
  const avoidInvade = SCALING_JUNGLERS.has(myChampion.id) && EARLY_FIGHTERS.has(enemyJungler.id);
  const canShowSteal = !avoidInvade;
  const basePoints = routeMode === 'safe'
    ? [[790, 875], [680, 790], [610, 680], [720, 600], [850, 570], [960, 620]]
    : [[790, 875], [860, 760], [980, 640], [1110, 520], [1250, 405], [1110, 520]];
  const points = basePoints.map(([x, y]) => side === 'blue' ? [x, y] : [1838 - x, 1149 - y]);
  const route = points.map(([x, y], index) => `${index === 0 ? 'M' : 'L'} ${x} ${y}`).join(' ');

  return (
    <section className="surface-card" style={{ padding: 20 }} aria-labelledby="jungle-pathing-title">
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
        <div className="pastel-badge pastel-mint" style={{ width: 36, height: 36, borderRadius: 11 }}>
          <Compass size={18} />
        </div>
        <div>
          <h3 id="jungle-pathing-title" style={{ margin: 0, fontSize: '1rem', fontWeight: 850, color: 'var(--ink-primary)' }}>
            {isEn ? 'Jungle route vs' : 'Ruta de jungla contra'} {enemyJungler.nameEs}
          </h3>
          <div style={{ fontSize: '0.76rem', color: 'var(--ink-secondary)' }}>
            {isEn ? 'Matchup-based guide · adapt it to lane priority' : 'Guía por matchup · ajústala a la prioridad de tus líneas'}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8, margin: '12px 0' }}>
      <div className="filter-pills-row" role="group" aria-label={isEn ? 'Jungle route type' : 'Tipo de ruta de jungla'}>
        <button type="button" className={`filter-pill ${routeMode === 'safe' ? 'active' : ''}`} aria-pressed={routeMode === 'safe'} onClick={() => setRouteMode('safe')}>
          {isEn ? 'Safe clear' : 'Ruta segura'}
        </button>
        <button type="button" className={`filter-pill ${routeMode === 'steal' ? 'active' : ''}`} aria-pressed={routeMode === 'steal'} disabled={!canShowSteal} onClick={() => setRouteMode('steal')}>
          {isEn ? 'Conditional invade' : 'Robo condicional'}
        </button>
      </div>
      <div className="filter-pills-row" role="group" aria-label={isEn ? 'Your side of the map' : 'Tu lado del mapa'}>
        <button type="button" className={`filter-pill ${side === 'blue' ? 'active' : ''}`} aria-pressed={side === 'blue'} onClick={() => setSide('blue')}>{isEn ? 'Blue side' : 'Lado azul'}</button>
        <button type="button" className={`filter-pill ${side === 'red' ? 'active' : ''}`} aria-pressed={side === 'red'} onClick={() => setSide('red')}>{isEn ? 'Red side' : 'Lado rojo'}</button>
      </div>
      </div>

      <div style={{ position: 'relative', overflow: 'hidden', border: '1px solid var(--border-subtle)', borderRadius: 14, background: '#101820', aspectRatio: '1838 / 1149' }}>
        <img src="/summoners-rift-pathing.webp" alt={isEn ? "Summoner's Rift map" : 'Mapa de la Grieta del Invocador'} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }} />
        <svg viewBox="0 0 1838 1149" role="img" aria-label={isEn ? `${routeMode === 'safe' ? 'Safe clear' : 'Conditional invade'} route from ${side} side` : `Ruta ${routeMode === 'safe' ? 'segura' : 'de invasión condicional'} desde el lado ${side === 'blue' ? 'azul' : 'rojo'}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          <path d={route} fill="none" stroke={routeMode === 'safe' ? '#42efaa' : '#ffc45c'} strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" strokeDasharray={routeMode === 'safe' ? undefined : '28 18'} opacity="0.95" />
          {points.map(([x, y], index) => (
            <g key={`${x}-${y}-${index}`}>
              <circle cx={x} cy={y} r="26" fill="#151927" stroke={routeMode === 'safe' ? '#42efaa' : '#ffc45c'} strokeWidth="8" />
              <text x={x} y={y + 9} textAnchor="middle" fill="#fff" fontSize="26" fontWeight="900">{index + 1}</text>
            </g>
          ))}
        </svg>
      </div>
      <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginTop: 8, fontSize: '0.72rem', color: 'var(--ink-secondary)' }}>
        <span><strong style={{ color: routeMode === 'safe' ? '#42efaa' : '#ffc45c' }}>●</strong> {routeMode === 'safe' ? (isEn ? 'Suggested route' : 'Ruta sugerida') : (isEn ? 'Optional invade route' : 'Ruta de invasión opcional')}</span>
        <span>{isEn ? 'Numbers show the route order; adjust the start to your actual first camp.' : 'Los números marcan el orden; ajusta el inicio al campamento donde aparezcas.'}</span>
      </div>

      <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginTop: 12, padding: 12, borderRadius: 12, background: 'var(--bg-soft)' }}>
        {routeMode === 'safe' ? <ShieldCheck size={18} color="var(--accent-mint)" /> : <AlertTriangle size={18} color="var(--accent-amber)" />}
        <div style={{ fontSize: '0.82rem', lineHeight: 1.5, color: 'var(--ink-secondary)' }}>
          {routeMode === 'safe' ? (
            <>
              <strong style={{ color: 'var(--ink-primary)' }}>{isEn ? 'Default: clear toward the lane you can help.' : 'Por defecto: limpia hacia la línea que puedas ayudar.'}</strong>{' '}
              {isEn ? 'Take your camps in sequence, check lanes between camps, then choose river crab, a gank, or keep farming. If the enemy jungler shows on the other side, trade camps instead of crossing the map late.' : 'Haz tus campamentos en secuencia, revisa las líneas entre campamentos y después decide entre cangrejo, emboscada o seguir limpiando. Si el rival aparece al otro lado, intercambia campamentos en vez de cruzar tarde el mapa.'}
            </>
          ) : (
            <>
              <strong style={{ color: 'var(--ink-primary)' }}>{favoredToInvade ? (isEn ? 'Favorable window, not a guaranteed steal.' : 'Ventana favorable; el robo no está garantizado.') : (isEn ? 'Only take one camp if the map gives you a safe window.' : 'Roba un campamento solo si el mapa te da una ventana segura.')}</strong>{' '}
              {isEn ? 'First spot the enemy jungler on the opposite side, make sure nearby allies can move first, confirm the camp is alive, and keep an exit route. If any check fails, take your own opposite-side camps.' : 'Primero localiza al jungla rival al lado opuesto, confirma que tus aliados cercanos puedan moverse antes, verifica que el campamento siga vivo y conserva una salida. Si falla alguna condición, toma tus campamentos del lado opuesto.'}
            </>
          )}
        </div>
      </div>
      {routeMode === 'steal' && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 9, fontSize: '0.74rem', color: 'var(--ink-muted)' }}>
          <ArrowRight size={14} />
          {avoidInvade
            ? (isEn ? `Avoid an early duel: ${enemyJungler.nameEn} is more likely to win it. Trade the opposite quadrant.` : `Evita el duelo temprano: ${enemyJungler.nameEs} tiene ventaja probable. Intercambia por el cuadrante opuesto.`)
            : (isEn ? 'This is a champion-archetype estimate, not live game data. Lane priority and health decide the invade.' : 'Es una estimación por arquetipo, no datos de la partida en vivo. La prioridad de líneas y tu vida deciden si invadir.')}
        </div>
      )}
    </section>
  );
}
