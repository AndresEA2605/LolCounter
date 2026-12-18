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
  const isEn = lang === 'en';
  const favoredToInvade = EARLY_FIGHTERS.has(myChampion.id) && SCALING_JUNGLERS.has(enemyJungler.id);
  const avoidInvade = SCALING_JUNGLERS.has(myChampion.id) && EARLY_FIGHTERS.has(enemyJungler.id);
  const canShowSteal = !avoidInvade;
  const route = routeMode === 'safe'
    ? 'M 117 158 C 156 157 169 118 205 121 S 257 166 298 151 S 337 112 373 109 S 423 140 454 123 S 487 93 520 91'
    : 'M 117 158 C 180 164 214 188 263 168 S 351 129 399 106 S 474 81 551 47';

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

      <div className="filter-pills-row" role="group" aria-label={isEn ? 'Jungle route type' : 'Tipo de ruta de jungla'} style={{ margin: '12px 0' }}>
        <button type="button" className={`filter-pill ${routeMode === 'safe' ? 'active' : ''}`} aria-pressed={routeMode === 'safe'} onClick={() => setRouteMode('safe')}>
          {isEn ? 'Safe clear' : 'Ruta segura'}
        </button>
        <button type="button" className={`filter-pill ${routeMode === 'steal' ? 'active' : ''}`} aria-pressed={routeMode === 'steal'} disabled={!canShowSteal} onClick={() => setRouteMode('steal')}>
          {isEn ? 'Conditional invade' : 'Robo condicional'}
        </button>
      </div>

      <div style={{ overflow: 'hidden', border: '1px solid var(--border-subtle)', borderRadius: 14, background: 'linear-gradient(145deg, #122b35, #18202f 56%, #30243a)' }}>
        <svg viewBox="0 0 700 230" role="img" aria-label={isEn ? 'Schematic jungle route map' : 'Mapa esquemático de la ruta de jungla'} style={{ display: 'block', width: '100%', minHeight: 150 }}>
          <path d="M0 194 149 0M212 230 418 0M499 230 700 36" stroke="rgba(145,190,170,.12)" strokeWidth="30" />
          <path d="M-20 176 226 230M280 0 378 230M486 0 700 92" stroke="rgba(102,175,192,.2)" strokeWidth="17" />
          <path d="M-20 176 226 230M280 0 378 230M486 0 700 92" stroke="rgba(184,219,213,.2)" strokeWidth="2" strokeDasharray="5 7" />
          <path d={route} fill="none" stroke={routeMode === 'safe' ? '#45d3a0' : '#f7b955'} strokeWidth="7" strokeLinecap="round" strokeDasharray={routeMode === 'safe' ? undefined : '12 9'} />
          {[
            { x: 117, y: 158, label: isEn ? 'START' : 'INICIO', color: '#7c6cff' },
            { x: 205, y: 121, label: isEn ? 'CAMP' : 'CAMP', color: '#45d3a0' },
            { x: 298, y: 151, label: isEn ? 'CAMP' : 'CAMP', color: '#45d3a0' },
            { x: 373, y: 109, label: isEn ? 'BUFF' : 'BUFF', color: '#e05e58' },
            { x: 454, y: 123, label: isEn ? 'RIVER' : 'RÍO', color: '#56c7dc' },
            { x: routeMode === 'safe' ? 520 : 551, y: routeMode === 'safe' ? 91 : 47, label: routeMode === 'safe' ? (isEn ? 'GANK' : 'GANK') : (isEn ? 'ENEMY CAMP' : 'CAMP. RIVAL'), color: routeMode === 'safe' ? '#7c6cff' : '#f7b955' },
          ].map((node, index) => (
            <g key={`${node.label}-${index}`}>
              <circle cx={node.x} cy={node.y} r="15" fill="#151927" stroke={node.color} strokeWidth="4" />
              <text x={node.x} y={node.y + 31} textAnchor="middle" fill="#f2f3f7" fontSize="10" fontWeight="800">{node.label}</text>
            </g>
          ))}
          <text x="18" y="24" fill="#b6bed2" fontSize="11" fontWeight="700">{isEn ? 'YOUR SIDE' : 'TU LADO'}</text>
          <text x="564" y="212" fill="#b6bed2" fontSize="11" fontWeight="700">{isEn ? 'ENEMY SIDE' : 'LADO RIVAL'}</text>
        </svg>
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
