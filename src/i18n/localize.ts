const REPLACEMENTS: Array<[RegExp, string]> = [
  [/Prioriza una ruta de campamentos segura, mira dónde empieza el jungla rival y sincroniza tus emboscadas con las líneas que tienen prioridad\./i, 'Plan a safe camp route, track the enemy jungler start, and time ganks with lanes that have priority.'],
  [/Alternativa general de ([^ ]+) contra un rival de perfil (.+)\. No es un counter estadístico confirmado\./i, 'General $1 alternative against an enemy with a $2 profile. This is not a statistically confirmed counter.'],
  [/Con ([^,]+) frente a ([^,]+),/gi, 'With $1 against $2,'],
  [/prioriza/gi, 'prioritize'],
  [/mitigar/gi, 'mitigate'],
  [/mientras/gi, 'while'],
  [/frente a/gi, 'against'],
  [/más fácil/gi, 'more easily'],
  [/Su W /gi, 'Their W '],
  [/Su E /gi, 'Their E '],
  [/Su R /gi, 'Their R '],
  [/Su Q /gi, 'Their Q '],
  [/Su pasiva /gi, 'Their passive '],
  [/Su definitiva /gi, 'Their ultimate '],
  [/Su activa /gi, 'Their active '],
  [/Su escudo /gi, 'Their shield '],
  [/Su jaula /gi, 'Their cage '],
  [/Su velo /gi, 'Their veil '],
  [/Lo kiting /gi, 'They kite '],
  [/Puede devolver /gi, 'Can return '],
  [/Aplica /gi, 'Applies '],
  [/Corta /gi, 'Cuts '],
  [/Usa /gi, 'Use '],
  [/Guarda /gi, 'Save '],
  [/Mantén /gi, 'Keep '],
  [/Tira /gi, 'Cast '],
  [/Castiga /gi, 'Punish '],
  [/Controla /gi, 'Control '],
  [/Pelea /gi, 'Fight '],
  [/Compra /gi, 'Buy '],
  [/Prioriza /gi, 'Prioritize '],
  [/Evita /gi, 'Avoid '],
  [/Busca /gi, 'Look for '],
  [/No /gi, 'Do not '],
  [/contra /gi, 'against '],
  [/temprano/gi, 'early'],
  [/curación/gi, 'healing'],
  [/curaciones/gi, 'healing'],
  [/daño mágico/gi, 'magic damage'],
  [/daño físico/gi, 'physical damage'],
  [/armadura/gi, 'armor'],
  [/vida máxima/gi, 'maximum health'],
  [/línea/gi, 'lane'],
  [/peleas grupales/gi, 'teamfights'],
  [/intercambios largos/gi, 'extended trades'],
  [/intercambio/gi, 'trade'],
  [/objetivos/gi, 'objectives'],
  [/equipo/gi, 'team'],
  [/enemigo/gi, 'enemy'],
];

export function localizeText(text: string, lang: 'es' | 'en'): string {
  if (lang === 'es') return text;

  let output = text;
  for (const [pattern, replacement] of REPLACEMENTS) {
    output = output.replace(pattern, replacement);
  }

  const exact: Record<string, string> = {
    'Estrategia recomendada · Parche': 'Recommended strategy · Patch',
    'Selecciona ambos campeones': 'Select both champions',
    'Build popular en OP.GG': 'Popular OP.GG build',
  };
  for (const [source, translated] of Object.entries(exact)) {
    output = output.replace(source, translated);
  }
  return output;
}
