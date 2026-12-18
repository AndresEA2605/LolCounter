# LoL Counter

Aplicación responsive para consultar counters de campeones y obtener una build adaptada al matchup.

## Funcionalidades

- Datos de campeones e ítems desde Riot Data Dragon.
- Estadísticas de counters, builds y ranking de OP.GG cuando el proxy está disponible; fallback local identificado como heurístico.
- Caché local por parche y modo offline con datos previamente descargados.
- Filtros por línea, builds por posición y composición enemiga.
- Guías de jungla con rutas y conocimiento limitados al parche que tiene evidencia.
- Interfaz en español/inglés, temas claro/oscuro y navegación responsive.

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

## Nota

Las recomendaciones curadas provienen de perfiles manuales. Los campeones sin perfil específico usan heurísticas basadas en atributos, roles y estadísticas oficiales. No sustituyen análisis estadístico por parche ni garantizan una victoria.

## Base de conocimiento de LoL

La memoria de fuentes, matchups, builds, rutas y preguntas pendientes vive en [docs/lol-knowledge](docs/lol-knowledge/INDEX.md). Actualízala cuando una investigación o corrección aporte conocimiento reutilizable.
