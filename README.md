# LoL Counter

Aplicación responsive para consultar counters de campeones y obtener una build adaptada al matchup.

## Funcionalidades

- Datos oficiales de campeones e ítems desde Riot Data Dragon.
- Caché local por parche para reducir llamadas y carga rápida.
- Filtros por línea para recomendaciones pre-partida.
- Botas, contra-ítems, core y objetos situacionales.
- Detección opcional mediante el Live Client Data API.
- Búsqueda accesible por teclado y navegación móvil.

## Desarrollo

```bash
npm install
npm run dev
```

## Validación

```bash
npm run build
npm run lint
npm test
```

## Detección local

La detección intenta leer `https://127.0.0.1:2999/liveclientdata/allgamedata`. Puede ser necesario confiar en el certificado local de Riot y el cliente de League debe tener una partida activa.

## Nota

Las recomendaciones curadas provienen de perfiles manuales. Los campeones sin perfil específico usan heurísticas basadas en atributos, roles y estadísticas oficiales. No sustituyen análisis estadístico por parche ni garantizan una victoria.

## Base de conocimiento de LoL

La memoria de fuentes, matchups, builds, rutas y preguntas pendientes vive en [docs/lol-knowledge](docs/lol-knowledge/INDEX.md). Actualízala cuando una investigación o corrección aporte conocimiento reutilizable.
