import type { ChampionData } from '../types/lol';

export type JungleLanguage = 'es' | 'en';
type Bilingual = Record<JungleLanguage, string>;

export type JungleDuelKnowledge = 'conditional-known' | 'unknown';

/** Only a sourced champion-specific interaction can support a matchup label. */
export function getJungleDuelKnowledge(
  myChampion: ChampionData,
  enemyChampion: ChampionData,
): JungleDuelKnowledge {
  return myChampion.id === 'Poppy' && enemyChampion.id === 'Kayn'
    ? 'conditional-known'
    : 'unknown';
}

/** The route sample is patch-scoped; never silently reuse it on newer patches. */
export function hasKaynPathData(currentPatch: string): boolean {
  return /^16\.24\.\d+$/.test(currentPatch);
}

export const EARLY_FIGHTERS = new Set([
  'Briar', 'Elise', 'Graves', 'JarvanIV', 'Kindred', 'LeeSin', 'Nidalee', 'Olaf',
  'Pantheon', 'Poppy', 'RekSai', 'Shaco', 'Trundle', 'Udyr', 'Vi', 'Volibear',
  'Warwick', 'XinZhao', 'MonkeyKing',
]);
export const FARMING_JUNGLERS = new Set([
  'Amumu', 'Evelynn', 'Fiddlesticks', 'Ivern', 'Karthus', 'Kayn', 'MasterYi', 'Shyvana',
]);

function getJungleGamePlan(myChampion: ChampionData, enemy: ChampionData): Record<'early' | 'mid' | 'late', Bilingual> {
  if (myChampion.id === 'Poppy' && enemy.id === 'Kayn') {
    return {
      early: {
        es: 'Antes de que aparezcan los campamentos, coloca visión en la entrada al Azul o Picuchillos de Kayn. Empieza por tu Rojo y limpia hacia nivel 3; guarda W para cortar su Q si se cruzan. No invadas a ciegas: confirma primero dónde empezó.',
        en: "Before camps spawn, ward Kayn's Blue or Raptors entrance. Start at your Red and clear toward level 3; hold W to stop his Q if you meet. Do not blind invade: confirm his start first.",
      },
      mid: {
        es: 'Kayn suele iniciar Azul (44.3%) o Picuchillos (41.3%) en la muestra del parche. Si lo ves iniciar Azul, espera que limpie hacia Rojo/Krugs; si inicia Picuchillos, puede hacer Rojo/Krugs y cruzar a su lado Azul. Invade solo su cuadrante opuesto si tienes vida y prioridad de línea; si no, asegura cangrejo o campamentos propios.',
        en: 'Kayn most often starts Blue (44.3%) or Raptors (41.3%) in the patch sample. From Blue, expect him to clear toward Red/Krugs; from Raptors, he may take Red/Krugs then cross to Blue. Invade his far quadrant only with health and lane priority; otherwise take Scuttle or your own camps.',
      },
      late: {
        es: 'Tras su transformación, deja de buscar el duelo aislado. Guarda W para su entrada con Q/E y usa E contra una pared cuando tus aliados puedan seguir el control.',
        en: 'After Kayn transforms, stop looking for isolated duels. Save W for his Q/E entry and use E into a wall when allies can follow up.',
      },
    };
  }

  const enemyFarms = FARMING_JUNGLERS.has(enemy.id);
  const ownEarly = EARLY_FIGHTERS.has(myChampion.id);
  return {
    early: {
      es: enemyFarms
        ? `Contra ${enemy.nameEs}, espera una limpieza extensa si no muestra una emboscada temprana. Coloca visión en una entrada de su jungla y elige un inicio que te deje cerca de la línea que quieres ayudar; no cruces el río sin saber dónde está.`
        : `Contra ${enemy.nameEs}, vigila las líneas vulnerables desde el nivel 2–3. Empieza en el lado que te permita cubrirlas y no dueles en río si tus líneas cercanas no pueden moverse primero.`,
      en: enemyFarms
        ? `Against ${enemy.nameEn}, expect an extended clear unless they reveal an early gank. Ward one jungle entrance and start toward the lane you want to help; do not cross river without tracking them.`
        : `Against ${enemy.nameEn}, watch vulnerable lanes from levels 2–3. Start where you can cover them, and avoid river duels if nearby lanes cannot move first.`,
    },
    mid: {
      es: ownEarly
        ? `Con ${myChampion.nameEs}, busca una jugada corta tras tu primer pico de nivel, pero entra al cuadrante rival solo después de ver a ${enemy.nameEs} al otro lado.`
        : `Con ${myChampion.nameEs}, prioriza campamentos y contraemboscadas. Si ${enemy.nameEs} aparece lejos, toma el objetivo o campamentos cercanos en vez de perseguirlo por el mapa.`,
      en: ownEarly
        ? `On ${myChampion.nameEn}, look for a short play after your first level spike, but enter the enemy quadrant only after spotting ${enemy.nameEn} elsewhere.`
        : `On ${myChampion.nameEn}, prioritize camps and counter-ganks. If ${enemy.nameEn} shows far away, take a nearby objective or camps instead of chasing across the map.`,
    },
    late: {
      es: `En peleas, juega alrededor de la herramienta principal de ${myChampion.nameEs}; no persigas a ${enemy.nameEs} si eso te aleja de tu equipo o del objetivo que aparece en el mapa.`,
      en: `In fights, play around ${myChampion.nameEn}'s main strength; do not chase ${enemy.nameEn} away from your team or the objective on the map.`,
    },
  };
}

export function getJungleMatchupGamePlan(myChampion: ChampionData, enemy: ChampionData, lang: JungleLanguage) {
  const plan = getJungleGamePlan(myChampion, enemy);
  return { early: plan.early[lang], mid: plan.mid[lang], late: plan.late[lang] };
}
