# GauchoWind - Especificación del Producto

## Contexto

Aplicación web mobile-first para windsurfistas que necesitan monitorear condiciones de viento y marea en tiempo real. El primer spot es **Pilote Norden** (Río de la Plata). Producto: **GauchoWind**.

---

## 1. Usuarios y Objetivo

- **Usuarios**: Windsurfistas del Río de la Plata (grupo reducido inicialmente)
- **Objetivo**: Consultar rápidamente desde el celular si las condiciones son buenas para navegar
- **Pregunta que responde**: "¿Hay viento? ¿De dónde viene? ¿Está subiendo o bajando? ¿Cómo está la marea?"

---

## 2. Plataforma

- **Mobile web** como prioridad (diseño mobile-first)
- **PWA instalable** desde el browser (manifest + service worker)
- Funciona en desktop pero el diseño prioriza mobile
- **Sin login**, acceso directo sin fricción

---

## 3. Datos a Mostrar

### 3.1 Viento (Prioridad 1)

| Dato | Unidad | Fuente |
|------|--------|--------|
| Velocidad sostenida | Nudos (kts) | Pilote Norden |
| Racha (gust) | Nudos (kts) | Pilote Norden |
| Dirección | Grados + cardinal (ej: 353° NNW) | Pilote Norden |
| Histórico 12h | Gráfico temporal | Pilote Norden |

**Fuente**: `https://meteo.comisionriodelaplata.org/ecsCommand.php?c=telemetry/updateTelemetry`
- Datos se actualizan cada ~5 minutos en la estación
- Extracción via scraping (requiere cookies + TLS especial)

### 3.2 Marea (Prioridad 2)

| Dato | Unidad | Fuente |
|------|--------|--------|
| Horarios de pleamares | HH:MM | tablademareas.com |
| Horarios de bajamares | HH:MM | tablademareas.com |
| Alturas de pleas/bajas | Metros | tablademareas.com |
| Gráfico de marea del día | Curva continua | tablademareas.com |

**Fuente**: `https://tablademareas.com/ar/buenos-aires/la-plata`

---

## 4. Pantalla Principal (Dashboard)

Todo en una sola pantalla con scroll vertical en mobile:

### Sección A: Estado Actual del Viento (hero, parte superior)
- **Velocidad sostenida** en número grande (nudos)
- **Racha** junto al sostenido, diferenciada visualmente
- **Dirección** con compás/flecha + texto cardinal + grados
- **Indicador de tendencia**: flecha arriba/abajo comparando con la última hora
- Escala Beaufort como referencia visual (barra de colores)

### Sección B: Gráfico Histórico de Viento (últimas 12 horas)
- Dos series: viento sostenido (línea/área oscura) y racha (línea/área clara)
- Eje X: tiempo en horas
- Eje Y: nudos
- Estilo similar a referencia "Wind/Gust last 24 hours"

### Sección C: Dirección del Viento
- Compás con flecha indicando dirección actual
- Mostrar grados y cardinal
- Estilo inspirado en las referencias compartidas

### Sección D: Marea del Día
- **Gráfico continuo** de altura de marea (curva tipo la referencia "Tide last 24 hours")
- **Lista de pleas/bajas** con horario y altura
- Indicador de si la marea está subiendo o bajando actualmente

---

## 5. Funcionalidades MVP

1. Dashboard en tiempo real con datos de viento de Pilote Norden
2. Gráfico histórico de viento (12 horas)
3. Dirección del viento con visualización tipo compás
4. Gráfico de marea + tabla de pleas/bajas del día
5. PWA instalable (manifest + service worker básico)
6. Refresh on-demand: al entrar, si pasaron más de 5 min desde última actualización, refrescar datos
7. Diseño dark mode (buena legibilidad outdoor, contraste alto)
8. Caché de últimos datos para mostrar algo si no hay conexión

---

## 6. Consideraciones de UX

- **Números grandes**: el windsurfista mira desde lejos o con sol
- **Dark mode**: mejor contraste outdoor, consistente con referencias
- **Una mano**: toda la interacción accesible con una mano
- **Carga rápida**: mostrar datos cacheados inmediatamente, actualizar en background
- **Sin login**: cero fricción
- **Offline básico**: mostrar últimos datos con timestamp de cuándo se obtuvieron

---

## 7. Estrategia de Datos (Refresh)

- **No hay polling continuo** del backend al origen
- Cuando un usuario accede, el backend verifica si los datos tienen más de 5 minutos
- Si están frescos: los sirve del caché
- Si están viejos: hace scraping, actualiza caché, devuelve datos nuevos
- Esto es suficiente para la escala inicial (pocos usuarios)

---

## 8. Branding

- **Nombre**: GauchoWind
- **Paleta**: A definir - dark mode, colores inspirados en viento/agua
- **Logo**: A crear
- **Tono**: Directo, práctico, sin adornos innecesarios

---

## 9. Arquitectura (a definir en diseño técnico)

**Decisiones tomadas:**
- Backend que hace scraping de ambas fuentes (viento + marea)
- Frontend mobile-first como PWA
- Deploy flexible: Docker para AWS, o Netlify/Render

**Decisiones pendientes (para fase de diseño técnico):**
- Lenguaje del backend (Python vs Node.js)
- Framework frontend (o vanilla)
- Base de datos para histórico (o solo caché en memoria)
- Estructura del proyecto

---

## 10. Futuro (no implementar, solo tener en cuenta)

- Múltiples spots
- Notificaciones push ("hay viento > 15 kts")
- Pronóstico (datos predictivos)
- Rosa de vientos con distribución estadística
- Selector de unidades (kts/km/h)

---

## Próximos Pasos

1. **Diseño de interfaz** - Wireframes/mockups del dashboard mobile
2. **Diseño técnico** - Stack, arquitectura, estructura del proyecto
3. **Implementación** - Comenzar a construir

---

## Referencia: Script existente de extracción

Existe un script Node.js (`pilote.js`) en `/Users/chily/desa/workspace/BACKUPS/wind-api/pilote.js` que ya resuelve la extracción de datos del Pilote Norden:
- Obtiene cookies del sitio
- Llama a la API con cookies + agente HTTPS especial (TLS legacy)
- Parsea la respuesta HTML embebida en JSON
- Extrae: date, speed, gust, direction (grados), direction cardinal
