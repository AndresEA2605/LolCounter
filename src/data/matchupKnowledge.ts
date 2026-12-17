import type { Lane } from '../types/lol';

export type ChampTrait =
  | 'heavyHeal'
  | 'tanky'
  | 'mobileDash'
  | 'burstAP'
  | 'burstAD'
  | 'autoAttacker'
  | 'poke'
  | 'ccHeavy'
  | 'shielding'
  | 'crit';

export interface CuratedCounterEntry {
  id: string;
  tier: 'S+' | 'S' | 'A';
  lanes: Lane[];
  reasonEs: string;
  tipsEs: string[];
}

export interface ChampionMetaProfile {
  lanes: Lane[];
  traits: ChampTrait[];
  counters: CuratedCounterEntry[];
}

export const CHAMPION_PROFILES: Record<string, ChampionMetaProfile> = {
  Aatrox: {
    lanes: ['TOP'],
    traits: ['heavyHeal', 'burstAD', 'tanky'],
    counters: [
      {
        id: 'Irelia',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Su Q te permite esquivar el punto dulce de las Q de Aatrox y castigarlo cuerpo a cuerpo.',
        tipsEs: [
          'Guarda tu Q para deslizarte dentro de Aatrox cuando lance los dos primeros cortes de su Q.',
          'Compra Cetro Vampírico o Cortacuras temprano para superar su curación.',
        ],
      },
      {
        id: 'Fiora',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Puede bloquear el tercer golpe de la Q o las cadenas (W) de Aatrox con Réplica (W) y ganarle duelos largos por daño verdadero.',
        tipsEs: ['Usa tu W cuando lance su tercera Q o cuando vaya a cerrar su W.', 'Pelea alrededor de tus marcas vitales.'],
      },
      {
        id: 'Kled',
        tier: 'S',
        lanes: ['TOP'],
        reasonEs: 'Aplica Heridas Graves con su Q y tiene presión constante antes de que Aatrox escale.',
        tipsEs: ['Engancha cuando gaste su Q en oleada.', 'Tu Q reduce su curación sin gastar oro extra al inicio.'],
      },
      {
        id: 'Vayne',
        tier: 'A',
        lanes: ['TOP'],
        reasonEs: 'Lo kiting fácilmente con Q y E, evitando que conecte sus combos.',
        tipsEs: ['Usa tu E si logra acercarse con E+Q.', 'Mantén la oleada cerca de tu torre.'],
      },
    ],
  },
  Darius: {
    lanes: ['TOP'],
    traits: ['heavyHeal', 'tanky', 'burstAD'],
    counters: [
      {
        id: 'Vayne',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Rango superior y E para empujarlo cada vez que intente acercarse con Fantasmal.',
        tipsEs: ['Nunca gastes tu E ofensivamente si él tiene E disponible.', 'Esquiva su Q con tu Q hacia adentro o afuera.'],
      },
      {
        id: 'Quinn',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Cancela su enganche con E y lo desgasta sin dejarlo acumular Hemorragia.',
        tipsEs: ['Guarda tu E para cuando él use su E o Fantasmal.', 'Rota rápido tras empujar oleada.'],
      },
      {
        id: 'Yorick',
        tier: 'S',
        lanes: ['TOP'],
        reasonEs: 'Su jaula (W) atrapa a Darius sin movilidad y sus espectros lo desgastan a distancia.',
        tipsEs: ['Encierra a Darius en tu W cuando active Fantasmal.', 'Juega con tus 4 tumbas listas antes de intercambiar.'],
      },
      {
        id: 'Kayle',
        tier: 'A',
        lanes: ['TOP'],
        reasonEs: 'Escala gratis si respeta los primeros niveles y su R niega la definitiva de Darius.',
        tipsEs: ['Farmear seguro hasta nivel 6.', 'Usa tu R justo antes de que Darius lance su R con 5 cargas.'],
      },
    ],
  },
  Garen: {
    lanes: ['TOP'],
    traits: ['tanky', 'burstAD', 'ccHeavy'],
    counters: [
      {
        id: 'Camille',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Su escudo pasivo absorbe el silencio de Garen y su daño verdadero atraviesa su W.',
        tipsEs: ['Haz trades cortos cuando tengas tu pasiva lista.', 'Usa tu R para esquivar su R si es necesario.'],
      },
      {
        id: 'Kayle',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Desde nivel 6 le pega a distancia sin dejar que se acerque y su definitiva (R) bloquea la ejecución de Garen.',
        tipsEs: ['Usa tu Q para ralentizarlo cuando corra hacia ti con Q.', 'Rota tu R al ver la animación de su definitiva.'],
      },
      {
        id: 'Vayne',
        tier: 'S',
        lanes: ['TOP'],
        reasonEs: 'No tiene forma de alcanzarla sin Destello y el daño verdadero ignora su armadura.',
        tipsEs: ['Empújalo con E cuando active Q hacia ti.'],
      },
      {
        id: 'Mordekaiser',
        tier: 'A',
        lanes: ['TOP'],
        reasonEs: 'Le gana peleas prolongadas y le roba estadísticas dentro del Reino de la Muerte.',
        tipsEs: ['Pelea cuando su W esté en enfriamiento.'],
      },
    ],
  },
  Yasuo: {
    lanes: ['MID', 'TOP', 'ADC'],
    traits: ['mobileDash', 'crit', 'autoAttacker', 'shielding'],
    counters: [
      {
        id: 'Pantheon',
        tier: 'S+',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Aturdimiento directo (W) imposible de esquivar y su escudo frontal (E) bloquea todo el combo de Yasuo.',
        tipsEs: ['Rompe su escudo pasivo con Q antes de saltar con W.', 'Juega agresivo desde nivel 2.'],
      },
      {
        id: 'Renekton',
        tier: 'S+',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Su W potenciada rompe escudos al instante y lo borra en un combo.',
        tipsEs: ['Carga 50 de furia para romper su pasiva y hacer burst.', 'No pelees nivel 1; espera al nivel 3.'],
      },
      {
        id: 'Annie',
        tier: 'S',
        lanes: ['MID'],
        reasonEs: 'Sus habilidades principales atraviesan o ignoran el Muro de Viento (W) y su stun es instantáneo.',
        tipsEs: ['Usa W o R con stun cargado porque el Muro de Viento no las bloquea.'],
      },
      {
        id: 'Malzahar',
        tier: 'A',
        lanes: ['MID'],
        reasonEs: 'Empuja la línea seguro y su R frena por completo la movilidad de Yasuo en peleas.',
        tipsEs: ['Quítale el escudo con un básico antes de usar R.'],
      },
    ],
  },
  Yone: {
    lanes: ['MID', 'TOP'],
    traits: ['mobileDash', 'crit', 'autoAttacker', 'burstAD'],
    counters: [
      {
        id: 'Pantheon',
        tier: 'S+',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Castiga cada entrada de Yone con W instantánea y bloquea su daño con E.',
        tipsEs: ['Salta sobre él cuando use su E hacia adelante.'],
      },
      {
        id: 'Vex',
        tier: 'S+',
        lanes: ['MID'],
        reasonEs: 'Su pasiva castiga cada desplazamiento de Yone (tercer golpe de Q, E o definitiva) con miedo y daño extra.',
        tipsEs: ['Guarda tu W con Miedo cargado para cuando Yone se lance hacia ti con su espíritu (E) y el tornado de Q.'],
      },
      {
        id: 'Renekton',
        tier: 'S',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Domina los intercambios cortos y rompe su escudo de W con Furia.',
        tipsEs: ['Castiga su cuerpo original si regresa tarde de su E.'],
      },
      {
        id: 'Akali',
        tier: 'A',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Su velo (W) niega los ataques básicos de Yone durante su E.',
        tipsEs: ['Usa W apenas Yone active su E para que pierda toda la ventana de daño.'],
      },
    ],
  },
  Zed: {
    lanes: ['MID'],
    traits: ['mobileDash', 'burstAD'],
    counters: [
      {
        id: 'Lissandra',
        tier: 'S+',
        lanes: ['MID'],
        reasonEs: 'Su R (en sí misma o en Zed) anula por completo la Marca de la Muerte.',
        tipsEs: ['Cuando Zed use R sobre ti, espera a que aparezca detrás y lánzate R o W+R.'],
      },
      {
        id: 'Malphite',
        tier: 'S+',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Acumula armadura fácilmente y reduce el daño de Zed a casi cero en línea.',
        tipsEs: ['Armadura temprana + Q constante para desgastarlo.'],
      },
      {
        id: 'Pantheon',
        tier: 'S',
        lanes: ['MID'],
        reasonEs: 'Bloquea la explosión de la R de Zed con E y lo aturde al instante.',
        tipsEs: ['Orienta tu E hacia donde aparece Zed o antes de que explote la marca.'],
      },
      {
        id: 'Kayle',
        tier: 'A',
        lanes: ['MID'],
        reasonEs: 'Su definitiva bloquea el estallido de la R de Zed en cada pelea.',
        tipsEs: ['Usa tu R justo antes de que detone la Marca de la Muerte.'],
      },
    ],
  },
  Katarina: {
    lanes: ['MID'],
    traits: ['mobileDash', 'burstAP'],
    counters: [
      {
        id: 'Kassadin',
        tier: 'S+',
        lanes: ['MID'],
        reasonEs: 'Su Q cancela el canalizado de la R de Katarina y su pasiva reduce todo su daño mágico.',
        tipsEs: ['Guarda tu Q exclusivamente para cortar su definitiva.'],
      },
      {
        id: 'Pantheon',
        tier: 'S+',
        lanes: ['MID'],
        reasonEs: 'Corta su R con W al instante y gana todos los intercambios tempranos.',
        tipsEs: ['No te pares sobre sus dagas en el suelo.'],
      },
      {
        id: 'Vex',
        tier: 'S',
        lanes: ['MID'],
        reasonEs: 'Cada salto de Katarina recarga la pasiva de Vex y le corta el combo con Miedo.',
        tipsEs: ['Guarda tu miedo para cuando salte hacia ti o hacia tus dagas.'],
      },
      {
        id: 'Galio',
        tier: 'A',
        lanes: ['MID'],
        reasonEs: 'Escudo mágico natural y doble CC (W/E) para cancelar su definitiva.',
        tipsEs: ['Empuja la oleada y síguela con tu definitiva (R) si intenta rotar a otras líneas.'],
      },
    ],
  },
  Lux: {
    lanes: ['MID', 'SUPPORT'],
    traits: ['poke', 'burstAP', 'ccHeavy', 'shielding'],
    counters: [
      {
        id: 'Fizz',
        tier: 'S+',
        lanes: ['MID'],
        reasonEs: 'Su E esquiva la Q de Lux con facilidad y la borra en un combo desde nivel 6.',
        tipsEs: ['Guarda tu E para saltar su Q cuando intente detener tu entrada.'],
      },
      {
        id: 'Yasuo',
        tier: 'S',
        lanes: ['MID'],
        reasonEs: 'El Muro de Viento bloquea su Q, E y pasiva de proyectil, además de moverse entre súbditos.',
        tipsEs: ['Usa el Muro de Viento (W) para bloquear su cárcel de luz (Q) cuando vayas a pelear a muerte.'],
      },
      {
        id: 'Blitzcrank',
        tier: 'S',
        lanes: ['SUPPORT'],
        reasonEs: 'Castiga su falta de movilidad en bot; un gancho la obliga a gastar Destello o morir.',
        tipsEs: ['Presiona el arbusto y busca el gancho cuando lance su E.'],
      },
      {
        id: 'Zed',
        tier: 'A',
        lanes: ['MID'],
        reasonEs: 'Esquiva su Q con W o R y ejerce presión constante en línea.',
        tipsEs: ['Usa R justo cuando veas la animación de su Q.'],
      },
    ],
  },
  Ahri: {
    lanes: ['MID'],
    traits: ['mobileDash', 'burstAP', 'poke', 'ccHeavy'],
    counters: [
      {
        id: 'Sylas',
        tier: 'S+',
        lanes: ['MID'],
        reasonEs: 'Robar la R de Ahri le da a Sylas movilidad extrema para matarla sin que escape.',
        tipsEs: [
          'Usa el primer salto de tu E para esquivar el Encanto (E) de Ahri y conecta las cadenas para acercarte.',
          'Roba su definitiva (R) para perseguirla cuando intente escapar con sus saltos.',
        ],
      },
      {
        id: 'Kassadin',
        tier: 'S',
        lanes: ['MID'],
        reasonEs: 'Escala más fuerte, mitiga su daño mágico y la alcanza después de sus 3 dashes.',
        tipsEs: ['Juega seguro hasta nivel 6 y luego presiona con R.'],
      },
      {
        id: 'Yasuo',
        tier: 'S',
        lanes: ['MID'],
        reasonEs: 'Bloquea su Encanto (E) y Q con Muro de Viento.',
        tipsEs: ['Guarda la W para bloquear su E antes de entrar.'],
      },
      {
        id: 'Annie',
        tier: 'A',
        lanes: ['MID'],
        reasonEs: 'Daño instantáneo con stun que no depende de skillshots lentos.',
        tipsEs: ['Busca el burst cuando Ahri gaste su R o su E.'],
      },
    ],
  },
  Jinx: {
    lanes: ['ADC'],
    traits: ['crit', 'autoAttacker', 'poke'],
    counters: [
      {
        id: 'Draven',
        tier: 'S+',
        lanes: ['ADC'],
        reasonEs: 'La aplasta en daño temprano y no la deja farmear tranquila para escalar.',
        tipsEs: ['Busca peleas cortas desde nivel 1-2 con tus hachas activas.'],
      },
      {
        id: 'Tristana',
        tier: 'S',
        lanes: ['ADC'],
        reasonEs: 'Salta encima de Jinx con W+E y la explota antes de que active su pasiva.',
        tipsEs: ['Entra agresivo cuando tu soporte conecte CC.'],
      },
      {
        id: 'Lucian',
        tier: 'S',
        lanes: ['ADC'],
        reasonEs: 'Domina los intercambios cortos en línea antes de que Jinx tenga 2-3 ítems.',
        tipsEs: ['Presiona con tu soporte de engage o encantador agresivo.'],
      },
      {
        id: 'Ashe',
        tier: 'A',
        lanes: ['ADC'],
        reasonEs: 'Su R a distancia castiga la falta de movilidad de Jinx en mid game.',
        tipsEs: ['Inicia con R apenas Jinx se adelante para golpear con cohetes.'],
      },
    ],
  },
  Caitlyn: {
    lanes: ['ADC'],
    traits: ['poke', 'crit', 'autoAttacker'],
    counters: [
      {
        id: 'Sivir',
        tier: 'S+',
        lanes: ['ADC'],
        reasonEs: 'Su escudo (E) bloquea las trampas y la Q de Caitlyn, y limpia oleadas igual de rápido.',
        tipsEs: ['Pisa sus trampas a propósito con tu E activa para ganar vida y anularla.'],
      },
      {
        id: 'Samira',
        tier: 'S',
        lanes: ['ADC'],
        reasonEs: 'Su giro de espada (W) destruye la red (E), Q y definitiva de Caitlyn, y la supera en peleas cuerpo a cuerpo.',
        tipsEs: ['Espera al nivel 3/6 y entra con tu soporte de engage.'],
      },
      {
        id: 'Ashe',
        tier: 'S',
        lanes: ['ADC'],
        reasonEs: 'Tiene rango competitivo y puede iniciar peleas con su flecha definitiva (R) cuando Caitlyn presiona bajo torre.',
        tipsEs: ['Ralentiza con W para que no pueda kitar fácil.'],
      },
      {
        id: 'Jhin',
        tier: 'A',
        lanes: ['ADC'],
        reasonEs: 'Iguala intercambios cortos con su 4to disparo y tiene buen seguimiento a distancia.',
        tipsEs: ['Intercambia solo cuando tengas el 3er o 4to tiro listo.'],
      },
    ],
  },
  Vayne: {
    lanes: ['ADC', 'TOP'],
    traits: ['autoAttacker', 'crit', 'mobileDash'],
    counters: [
      {
        id: 'Draven',
        tier: 'S+',
        lanes: ['ADC'],
        reasonEs: 'Tiene mucho más daño temprano y rango efectivo en línea para castigarla.',
        tipsEs: ['Usa tu E para cortar su voltereta (Q) o alejarla.'],
      },
      {
        id: 'Caitlyn',
        tier: 'S+',
        lanes: ['ADC'],
        reasonEs: '650 de rango contra 550; la castiga bajo torre y controla los arbustos con trampas.',
        tipsEs: ['Golpéala cada vez que intente dar un último golpe.'],
      },
      {
        id: 'Malphite',
        tier: 'S',
        lanes: ['TOP'],
        reasonEs: 'Su E reduce la velocidad de ataque de Vayne y su R la borra si va AP/tanque.',
        tipsEs: ['Maximiza Q si quieres desgastarla en línea y espera al nivel 6.'],
      },
      {
        id: 'Teemo',
        tier: 'A',
        lanes: ['TOP'],
        reasonEs: 'Su ceguera (Q) anula por completo los básicos y las cargas de W de Vayne.',
        tipsEs: ['Guarda tu Q para cuando ella active su R y quiera pelear.'],
      },
    ],
  },
  LeeSin: {
    lanes: ['JUNGLE'],
    traits: ['mobileDash', 'burstAD'],
    counters: [
      {
        id: 'Poppy',
        tier: 'S+',
        lanes: ['JUNGLE', 'TOP'],
        reasonEs: 'Su W bloquea el segundo cast de la Q y el salto con W de Lee Sin.',
        tipsEs: ['Activa tu W (Presencia Inquebrantable) apenas veas que Lee Sin intenta volar hacia ti tras golpearte su Q.'],
      },
      {
        id: 'Warwick',
        tier: 'S',
        lanes: ['JUNGLE'],
        reasonEs: 'Gana los duelos 1v1 en el río y es muy difícil de burstear por su curación y E.',
        tipsEs: ['Usa tu E para reducir su daño y tu Q para seguir su salto.'],
      },
      {
        id: 'Elise',
        tier: 'S',
        lanes: ['JUNGLE'],
        reasonEs: 'Iguala su presión temprana y su Rappel en forma araña esquiva la patada (R) o el segundo salto de la Q de Lee Sin.',
        tipsEs: ['Lanza tu Capullo (E) cuando vuele en línea recta hacia ti con su Q.'],
      },
      {
        id: 'Udyr',
        tier: 'A',
        lanes: ['JUNGLE'],
        reasonEs: 'Limpia más rápido y le gana duelos directos en niveles tempranos.',
        tipsEs: ['Contrajunglea cuando lo veas en el lado opuesto del mapa.'],
      },
    ],
  },
  Kayn: {
    lanes: ['JUNGLE'],
    traits: ['mobileDash', 'heavyHeal', 'burstAD'],
    counters: [
      {
        id: 'Poppy',
        tier: 'S+',
        lanes: ['JUNGLE'],
        reasonEs: 'Detiene su Q con W y lo estampa contra las paredes por donde intenta salir.',
        tipsEs: ['Espera cerca de los muros para usar tu E cuando salga con su E.'],
      },
      {
        id: 'Kindred',
        tier: 'S',
        lanes: ['JUNGLE'],
        reasonEs: 'Lo invade temprano antes de que consiga transformación y su R salva al objetivo de Kayn.',
        tipsEs: ['Invade su jungla en niveles 2-3 para retrasar su forma.'],
      },
      {
        id: 'Graves',
        tier: 'S',
        lanes: ['JUNGLE'],
        reasonEs: 'Demasiado resistente en 1v1 temprano gracias a la armadura de su E.',
        tipsEs: ['Pelea por los escurridizos; Kayn base es débil antes de transformarse.'],
      },
      {
        id: 'MasterYi',
        tier: 'A',
        lanes: ['JUNGLE'],
        reasonEs: 'Esquiva la W de Kayn con su Q y lo supera en daño sostenido.',
        tipsEs: ['Guarda tu Q para esquivar su derribo aéreo (W).'],
      },
    ],
  },
  Thresh: {
    lanes: ['SUPPORT'],
    traits: ['ccHeavy', 'tanky'],
    counters: [
      {
        id: 'Morgana',
        tier: 'S+',
        lanes: ['SUPPORT'],
        reasonEs: 'El Escudo Negro (E) anula tanto su gancho (Q) como su despellejar (E).',
        tipsEs: ['Reacciona rápido con E sobre tu ADC cuando veas la animación de su gancho.'],
      },
      {
        id: 'Zyra',
        tier: 'S',
        lanes: ['SUPPORT'],
        reasonEs: 'Sus plantas bloquean el gancho de Thresh y lo desgastan sin parar.',
        tipsEs: ['Pon una semilla + Q/E delante de ti si va a tirar Q.'],
      },
      {
        id: 'Heimerdinger',
        tier: 'S',
        lanes: ['SUPPORT'],
        reasonEs: 'Las torretas bloquean los ganchos y castigan cada paso adelante.',
        tipsEs: ['Mantén torretas entre Thresh y tu tirador.'],
      },
      {
        id: 'Blitzcrank',
        tier: 'A',
        lanes: ['SUPPORT'],
        reasonEs: 'Si Thresh falla un gancho o se acerca, Blitzcrank castiga más duro en línea.',
        tipsEs: ['Busca el gancho sobre el ADC enemigo cuando Thresh gaste su E.'],
      },
    ],
  },
  Soraka: {
    lanes: ['SUPPORT'],
    traits: ['heavyHeal', 'shielding', 'poke'],
    counters: [
      {
        id: 'Blitzcrank',
        tier: 'S+',
        lanes: ['SUPPORT'],
        reasonEs: 'Soraka no tiene movilidad y es frágil; un gancho es muerte casi segura.',
        tipsEs: ['Enfócate en jalar a Soraka antes que al ADC para cortar su curación.'],
      },
      {
        id: 'Nautilus',
        tier: 'S+',
        lanes: ['SUPPORT'],
        reasonEs: 'Demasiado CC encadenado para que pueda curarse o escapar.',
        tipsEs: ['Inicia sobre ella con Q + R en cuanto se acerque a pokeear.'],
      },
      {
        id: 'Pyke',
        tier: 'S',
        lanes: ['SUPPORT'],
        reasonEs: 'Su R ejecuta ignorando escudos/curaciones de último segundo y presiona desde nivel 2.',
        tipsEs: ['Gancha a Soraka y fuerza su Destello temprano.'],
      },
      {
        id: 'Senna',
        tier: 'A',
        lanes: ['SUPPORT'],
        reasonEs: 'Escala gratis en línea y puede armar Cortacuras rápido sin perder presión.',
        tipsEs: ['Aprovecha la línea pasiva para farmear muchas almas.'],
      },
    ],
  },
  Mordekaiser: {
    lanes: ['TOP'],
    traits: ['tanky', 'burstAP', 'heavyHeal', 'shielding'],
    counters: [
      {
        id: 'Fiora',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Esquiva su Q/E, devuelve su E con Riposte y lo derrite con daño verdadero.',
        tipsEs: ['En su Reino de la Muerte, pega tus vitales y usa R para curarte.'],
      },
      {
        id: 'Olaf',
        tier: 'S+',
        lanes: ['TOP', 'JUNGLE'],
        reasonEs: 'Su definitiva (R) cancela por completo el Reino de la Muerte de Mordekaiser.',
        tipsEs: ['Guarda tu R para romper al instante la definitiva de Mordekaiser.'],
      },
      {
        id: 'Vayne',
        tier: 'S',
        lanes: ['TOP'],
        reasonEs: 'Esquiva todas sus habilidades con Q y le gana incluso dentro de su R.',
        tipsEs: ['Usa tu E para alejarlo si te encierra con su R.'],
      },
      {
        id: 'Gangplank',
        tier: 'A',
        lanes: ['TOP'],
        reasonEs: 'Sus naranjas (W) eliminan al instante la definitiva de Mordekaiser.',
        tipsEs: ['Nunca gastes tu W para curarte si Mordekaiser tiene su R lista.'],
      },
    ],
  },
  Illaoi: {
    lanes: ['TOP'],
    traits: ['heavyHeal', 'tanky', 'burstAD'],
    counters: [
      {
        id: 'Mordekaiser',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Cuando Illaoi tira R, Mordekaiser la lleva al Reino de la Muerte dejando atrás todos sus tentáculos.',
        tipsEs: ['Espera a que Illaoi use R primero, y justo después usa tu R sobre ella.'],
      },
      {
        id: 'Yorick',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'Tus espectros bloquean su E (Prueba de Espíritu) y la atrapas con tu W.',
        tipsEs: ['Mantén siempre espectros alrededor para que no pueda conectarte la E.'],
      },
      {
        id: 'Vayne',
        tier: 'S',
        lanes: ['TOP'],
        reasonEs: 'Esquiva su E y sus tentáculos con facilidad gracias a tu Q.',
        tipsEs: ['Si falla la E, castígala agresivamente.'],
      },
      {
        id: 'Kayle',
        tier: 'A',
        lanes: ['TOP'],
        reasonEs: 'Escala con seguridad y limpia tentáculos a distancia desde nivel 6.',
        tipsEs: ['Aléjate siempre que Illaoi tire su R; nunca pelees encima de 3+ tentáculos.'],
      },
    ],
  },
  Sylas: {
    lanes: ['MID', 'JUNGLE', 'TOP'],
    traits: ['heavyHeal', 'mobileDash', 'burstAP'],
    counters: [
      {
        id: 'Cassiopeia',
        tier: 'S+',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Su W (Miasma) impide que Sylas use su E o W para acercarse y lo derrite en peleas largas.',
        tipsEs: ['Lanza Miasma (W) debajo de ti cuando intente lanzarse con las cadenas (E).', 'Robar tu definitiva casi no le sirve a Sylas.'],
      },
      {
        id: 'Vex',
        tier: 'S',
        lanes: ['MID'],
        reasonEs: 'Cada dash de Sylas recarga el miedo de Vex y corta su combo de curación.',
        tipsEs: ['Compra Orbe del Olvido temprano para reducir la curación de su W.'],
      },
      {
        id: 'Pantheon',
        tier: 'S',
        lanes: ['MID', 'TOP'],
        reasonEs: 'Gana los intercambios tempranos y bloquea el estallido de Sylas con E.',
        tipsEs: ['Castiga con W cada vez que intente farmear a melé.'],
      },
    ],
  },
  Akali: {
    lanes: ['MID', 'TOP'],
    traits: ['mobileDash', 'burstAP'],
    counters: [
      {
        id: 'Galio',
        tier: 'S+',
        lanes: ['MID'],
        reasonEs: 'Escudo mágico pasivo y su W revela y provoca a Akali incluso dentro de su Velo.',
        tipsEs: ['Activa tu W en el centro de su humo para forzarla a salir.'],
      },
      {
        id: 'Vex',
        tier: 'S+',
        lanes: ['MID'],
        reasonEs: 'Castiga todos los saltos de Akali (E y ambos tramos de su definitiva) con Miedo y daño instantáneo.',
        tipsEs: ['Guarda tu W con Miedo cargado para cuando Akali vuele hacia ti tras marcarte con su shuriken (E).'],
      },
      {
        id: 'TwistedFate',
        tier: 'S',
        lanes: ['MID'],
        reasonEs: 'Su definitiva (R) revela a Akali dentro del Velo del Crepúsculo en peleas clave.',
        tipsEs: ['Usa Carta Dorada apenas salga de invisibilidad.'],
      },
    ],
  },
  Kaisa: {
    lanes: ['ADC'],
    traits: ['mobileDash', 'autoAttacker', 'burstAP'],
    counters: [
      {
        id: 'Caitlyn',
        tier: 'S+',
        lanes: ['ADC'],
        reasonEs: '125 puntos más de rango para castigarla desde nivel 1 antes de que evolucione su Q.',
        tipsEs: ['Presiona bajo torre y coloca trampas detrás de sus súbditos.'],
      },
      {
        id: 'Draven',
        tier: 'S',
        lanes: ['ADC'],
        reasonEs: 'Supera por mucho su daño en línea y corta su evolución temprana.',
        tipsEs: ['Pelea fuera de la oleada para que su Q no se concentre solo en ti, aunque igual ganas el 1v1.'],
      },
      {
        id: 'MissFortune',
        tier: 'A',
        lanes: ['ADC'],
        reasonEs: 'Rebota Q detrás de los súbditos aprovechando el corto alcance de Kai\'Sa.',
        tipsEs: ['Busca trades cortos con Q + básico y retrocede.'],
      },
    ],
  },
  Ezreal: {
    lanes: ['ADC'],
    traits: ['poke', 'mobileDash'],
    counters: [
      {
        id: 'Sivir',
        tier: 'S+',
        lanes: ['ADC'],
        reasonEs: 'Empuja la oleada mucho más rápido y su E absorbe la Q/W de Ezreal para ganar maná.',
        tipsEs: ['Mantén a Ezreal bajo torre para que pierda súbditos.'],
      },
      {
        id: 'Samira',
        tier: 'S',
        lanes: ['ADC'],
        reasonEs: 'Su W bloquea la Q, W y R de Ezreal, y lo alcanza tras su E.',
        tipsEs: ['Espera a que gaste su salto defensivo (E) antes de lanzarte a matarlo.'],
      },
      {
        id: 'Vayne',
        tier: 'A',
        lanes: ['ADC'],
        reasonEs: 'Esquiva su Q con voltereta y escala mucho mejor hacia late game.',
        tipsEs: ['Pelea detrás de tus súbditos para bloquear su Q.'],
      },
    ],
  },
  Sett: {
    lanes: ['TOP'],
    traits: ['tanky', 'burstAD', 'shielding'],
    counters: [
      {
        id: 'Vayne',
        tier: 'S+',
        lanes: ['TOP'],
        reasonEs: 'No puede acercarse sin Destello y tu Q esquiva fácilmente el centro de su W.',
        tipsEs: ['Empújalo con E cuando intente correr hacia ti con Q.'],
      },
      {
        id: 'Volibear',
        tier: 'S',
        lanes: ['TOP'],
        reasonEs: 'Gana los duelos cuerpo a cuerpo prolongados gracias a su W y escudo de E.',
        tipsEs: ['Esquiva el centro de su W moviéndote lateralmente justo al final del trade.'],
      },
      {
        id: 'Renekton',
        tier: 'S',
        lanes: ['TOP'],
        reasonEs: 'Su W con 50 de furia destruye al instante el enorme escudo de la W de Sett.',
        tipsEs: ['Guarda tu W potenciada para cuando Sett active su W.'],
      },
    ],
  },
  Viego: {
    lanes: ['JUNGLE'],
    traits: ['mobileDash', 'heavyHeal', 'burstAD', 'autoAttacker'],
    counters: [
      {
        id: 'Rammus',
        tier: 'S+',
        lanes: ['JUNGLE'],
        reasonEs: 'Viego depende de ataques básicos rápidos; Rammus refleja todo ese daño y lo provoca.',
        tipsEs: ['Guarda tu E para provocarlo apenas salga de su niebla.'],
      },
      {
        id: 'Poppy',
        tier: 'S',
        lanes: ['JUNGLE'],
        reasonEs: 'Corta su W y R con Presencia Inquebrantable y lo saca de las peleas con tu R.',
        tipsEs: ['Activa W cuando cargue su W hacia tu equipo.'],
      },
      {
        id: 'Jax',
        tier: 'S',
        lanes: ['JUNGLE', 'TOP'],
        reasonEs: 'Su E esquiva la pasiva y los básicos de Viego, ganando el 1v1 en cualquier etapa.',
        tipsEs: ['Usa E en cuanto conecte su W sobre ti.'],
      },
    ],
  },
};
