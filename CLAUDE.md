# CLAUDE.md

## 1. Contexto del proyecto (leer una sola vez)

App web mobile-first (PWA) para windsurfistas del Rio de la Plata — spot: Baglispot.
Muestra viento en tiempo real (Pilote Norden) y marea del dia (tablademareas.com).

Arquitectura actual (NO cambiar salvo pedido explicito):

* Backend: FastAPI (`backend/`) — scrapers + cache en memoria + API REST
* Frontend: React + Vite + Recharts (`frontend/`) — PWA instalable, dark mode
* Docker: multi-stage build (Node 20 build + Python 3.11 runtime)
* Sin login, sin base de datos, sin auth

IMPORTANTE:

* Los datos de **viento** vienen de Pilote Norden (scraper con SSL custom)
* Los datos de **marea** vienen de tablademareas.com (NO de Pilote — son locaciones distintas)
* El frontend usa terminologia "Wind" / "Gust" (no "sostenido" / "racha")
* La flecha de viento apunta HACIA DONDE va el viento (rotation = degrees + 180)

---

## 2. Objetivo de este documento

Optimizar el trabajo con Claude Code para:

* Minimizar consumo de tokens
* Evitar relectura completa de archivos
* Permitir cambios rapidos y localizados
* Diferenciar cambios simples vs estructurales

---

## 3. Reglas duras (NO romper)

### Fuentes de datos

* NO cambiar la fuente de viento (Pilote Norden)
* NO cambiar la fuente de marea (tablademareas.com)
* NO modificar scrapers sin pedir confirmacion
* NO cambiar el SSL context custom de pilote.py

### Arquitectura

* NO introducir frameworks adicionales (no Tailwind, no Redux, etc.)
* NO agregar base de datos — el cache es en memoria
* NO separar backend en microservicios
* NO agregar autenticacion

### Frontend

* NO cambiar la libreria de charts (Recharts)
* NO cambiar terminologia wind/gust
* NO invertir la logica de la flecha de viento

### Backend

* NO modificar TTLs del cache sin instruccion (viento: 5min, marea: 1hr)
* NO cambiar contrato de API (`/api/wind`, `/api/tide`, `/api/health`)

---

## 4. Principio clave de trabajo

Este proyecto se modifica por **zonas**, no como archivos completos.

Claude DEBE:

* Leer solo lo necesario
* Editar solo la seccion afectada
* NO reescribir archivos completos
* NO refactorizar codigo fuera del alcance del pedido

---

## 5. Zonas logicas del proyecto

Cuando se haga un cambio, identificar SIEMPRE la zona:

### Backend (`backend/`)

1. **SCRAPERS** — `scrapers/pilote.py`, `scrapers/tide.py`
   * Logica de scraping, parsing, SSL
2. **CACHE** — `cache.py`
   * TTL, locks, force refresh
3. **API** — `main.py`
   * Endpoints, CORS, SPA fallback
4. **MODELS** — `models.py`
   * Pydantic models (WindResponse, TideResponse)
5. **UTILS** — `utils.py`
   * deg_to_cardinal, compute_trend

### Frontend (`frontend/src/`)

6. **HERO** — `components/WindHero.tsx`
   * Compass, velocidad, direccion, trend
7. **WIND_CHART** — `components/WindChart.tsx`
   * Grafico 12h de wind + gust
8. **TIDE** — `components/TideSection.tsx`
   * Curva de marea, eventos, trend
9. **DASHBOARD** — `components/Dashboard.tsx`
   * Layout, pull-to-refresh, header
10. **HOOKS** — `hooks/useWindData.ts`, `hooks/useTideData.ts`
    * Fetch, localStorage fallback
11. **STYLES** — `index.css`, `types.ts`
    * Variables CSS, tipos TypeScript

---

## 6. Tipos de cambios y como actuar

### CAMBIO CHICO (default)

Ejemplos: textos, colores, labels, estilos, orden visual

Comportamiento esperado:

* NO explicar el proyecto
* NO listar alternativas
* IMPLEMENTAR directamente
* Tocar solo la zona afectada

---

### CAMBIO MEDIO

Ejemplos: agregar dato al dashboard, modificar chart, cambiar layout

Comportamiento:

1. Explicar impacto en maximo 5 bullets
2. Implementar

---

### CAMBIO GRANDE

Ejemplos: cambiar fuente de datos, agregar endpoint, cambiar modelo de datos

Comportamiento:

1. Proponer maximo 2 alternativas
2. Recomendar una
3. Esperar confirmacion

---

## 7. Que NO hacer (muy importante)

* NO reescribir archivos completos
* NO reorganizar codigo sin necesidad
* NO cambiar nombres de funciones existentes
* NO introducir abstracciones innecesarias
* NO optimizar codigo que ya funciona
* NO agregar comentarios extensos
* NO explicar cosas que no fueron preguntadas

---

## 8. Como responder

Formato obligatorio:

1. Que entendi (1-2 lineas)
2. Que voy a modificar (zona + alcance)
3. Implementacion directa

Para cambios chicos: ir casi directo a codigo.

---

## 9. Estrategia de minimizacion de tokens

Claude DEBE:

* Evitar releer archivos completos
* Asumir que la logica existente es correcta
* No volver a describir funciones existentes
* No repetir contexto del proyecto
* No expandir explicaciones innecesarias

---

## 10. Checklist antes de modificar codigo

Antes de escribir codigo, validar:

* Que zona estoy tocando?
* Necesito tocar otra zona? (si no, NO hacerlo)
* Estoy cambiando logica sin que me lo pidan? (si si, frenar)
* Esto es cambio chico? (si si, implementar directo)

---

## 11. Control de versionado (Git)

Reglas de workflow:

* Claude NO ejecuta comandos git por iniciativa propia
* Claude NO commitea, pushea ni crea branches sin que el usuario lo pida
* Claude NO sugiere git en respuestas de codigo normales

Cuando el usuario pide explicitamente commitear:

1. Crear branch descriptivo: `feature/<nombre>` o `fix/<nombre>`
2. Hacer `git add` solo de los archivos modificados (NO `git add -A`)
3. Commit con mensaje claro en ingles + `Co-Authored-By: Claude`
4. Push con `-u origin <branch>`

El usuario decide cuando commitear, cuando pushear, y el nombre del branch.

---

## 12. Regla final

El objetivo NO es mejorar el codigo.
El objetivo es hacer cambios rapidos con el menor consumo posible de tokens.

Priorizar siempre:

* simplicidad
* foco
* intervencion minima
