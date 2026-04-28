# GauchoWind

App web mobile-first (PWA) para windsurfistas del Rio de la Plata. Muestra viento en tiempo real (Pilote Norden) y marea del dia (tablademareas.com). Instalable en iOS/Android, sin login, sin base de datos.

## Requisitos

- Python 3.11+
- Node 20+
- Docker + Docker Buildx (para deploy)
- AWS CLI configurado con acceso a ECR (para deploy)

---

## Desarrollo local

```bash
# 1. Instalar dependencias (Python venv + pip + npm)
make setup

# 2. Levantar backend + frontend en paralelo
make dev
```

- Backend API: http://localhost:8000
- Frontend dev: http://localhost:5173 (proxea `/api` al backend automáticamente)

```bash
make backend    # solo backend en :8000
make frontend   # solo frontend en :5173
```

**Nota:** en dev el frontend usa Vite dev server con HMR. El Service Worker de la PWA solo se activa en el build de produccion.

---

## Build y Deploy a AWS

> **Regla clave:** el frontend NUNCA se compila manualmente antes de deployar.
> El `Dockerfile` ejecuta `npm run build` dentro del build de Docker (Stage 1).
> Cualquier cambio en `frontend/src/` queda incluido automaticamente al hacer deploy.

### Flujo completo (un solo comando)

```bash
make deploy ECR_URL="XXXXXXXX.dkr.ecr.us-east-1.amazonaws.com/gauchowin" REGION="us-east-1"
```

O con variables de entorno:

```bash
export ECR_URL="XXXXXXXX.dkr.ecr.us-east-1.amazonaws.com/gauchowin"
export REGION="us-east-1"
make deploy
```

Internamente:

1. Hace login a AWS ECR con las credenciales del AWS CLI configurado
2. Crea (o reutiliza) un builder `buildx` para cross-compilation
3. Buildea la imagen `linux/amd64` via Dockerfile multi-stage:
   - **Stage 1 (Node 20):** `npm install` + `npm run build` → genera `frontend/dist/`
   - **Stage 2 (Python 3.11):** instala dependencias Python + copia el `dist/` compilado
4. Pushea la imagen a ECR con el tag `:latest`

Reemplazar `XXXXXXXX` con tu AWS Account ID de la cuenta donde esta el ECR.

### Prerequisitos de deploy

```bash
# Verificar que AWS CLI esta autenticado
aws sts get-caller-identity

# Verificar que docker buildx esta disponible
docker buildx version
```

Si es la primera vez o cambiaste de maquina:

```bash
# Crear el builder multiarch (solo una vez por maquina)
docker buildx create --name multiarch-builder --use
docker buildx inspect --bootstrap
```

### Setup inicial (una sola vez)

```bash
# 1. Crear .env desde el template
make env-setup

# 2. Editar .env con tu AWS Account ID y región
nano .env
```

Resultado en `.env`:
```
ECR_URL=123456789012.dkr.ecr.us-east-1.amazonaws.com/gauchowind
REGION=us-east-1
```

Reemplazar `123456789012` con tu AWS Account ID real.

### Flujo completo (un solo comando)

Una vez configurado `.env`:

```bash
make deploy
```

Lee `ECR_URL` y `REGION` desde `.env`, y ejecuta `deploy.sh`.

### Verificar el deploy

Despues de pushear, forzar un nuevo deployment en el servicio (App Runner u otro):

```bash
# Ejemplo con App Runner via CLI
aws apprunner start-deployment --service-arn <SERVICE_ARN>
```

---

## PWA en iOS — actualizacion de la UI

Cuando se hacen cambios de UI y se deploya, el PWA instalado en iOS puede mostrar la version vieja por el cache del Service Worker. El servidor ya esta configurado para evitar esto (`Cache-Control: no-cache` en `sw.js`, `manifest.webmanifest` e `index.html`), pero iOS igual puede demorar un ciclo:

1. Abrir el PWA desde la pantalla de inicio
2. Esperar 3-5 segundos (el SW nuevo se descarga en background)
3. Cerrar y volver a abrir → la UI nueva aparece

Si persiste, desde Safari: **Configuracion → Safari → Avanzado → Datos de sitios web** → eliminar el sitio.

---

## API

| Endpoint | Descripcion |
|----------|-------------|
| `GET /api/wind` | Viento actual + historico 12h |
| `GET /api/wind?force=true` | Fuerza refresh del cache |
| `GET /api/tide` | Marea del dia (eventos + curva) |
| `GET /api/tide?force=true` | Fuerza refresh del cache |
| `GET /api/health` | Health check |

Cache en memoria: viento 5 min, marea 1 hora.

---

## Estructura

```
backend/
  main.py           # FastAPI: endpoints API + static file serving (con cache headers)
  cache.py          # Cache en memoria con TTL y locks
  models.py         # Pydantic models (WindResponse, TideResponse)
  scrapers/
    pilote.py       # Scraper viento — Pilote Norden (SSL custom)
    tide.py         # Scraper marea — tablademareas.com
frontend/
  src/
    components/     # Dashboard, WindHero, WindChart, TideSection
    hooks/          # useWindData, useTideData
  vite.config.ts    # Config Vite + VitePWA (manifest, SW, theme)
Dockerfile          # Multi-stage: Node build + Python runtime
deploy.sh           # Build linux/amd64 + push a ECR
Makefile            # Shortcuts: setup, dev, build, deploy
```
