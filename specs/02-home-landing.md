# SPEC 02 — Home Landing Page

> **Status:** Implementado
> **Depends on:** SPEC 01
> **Date:** 2026-12-28
> **Objective:** Implementar la landing page en `/`, mover la Biblioteca a `/games` y actualizar la navegación global para reflejar la nueva estructura de rutas.

---

## Scope

**In:**

- `app/games/page.tsx` — nueva página; recibe el contenido actual de `app/page.tsx` (Biblioteca) sin cambios funcionales.
- `app/page.tsx` — reescribir como Home landing page fiel al template `references/templates/home-about/home.jsx`.
- `app/globals.css` — añadir las clases CSS nuevas requeridas por Home (ver sección de estilos más abajo).
- `app/components/nav.tsx` — añadir enlace "Inicio" → `/`; actualizar enlace "Biblioteca" → `/games`.

**Out of scope:**

- Página About/Contacto (`about.jsx`) — spec posterior.
- Enlace "Acerca de" en el Nav — se añade cuando About tenga su propia ruta.
- Backend real de actividad en vivo; los datos de "ÚLTIMAS PUNTUACIONES" y "TOP JUGADORES · HOY" son arrays hardcodeados en el componente, igual que en el template.
- Juegos reales.
- Cambios en `/games/[id]` ni `/games/[id]/play`.

---

## Modelo de datos

No se introducen estructuras nuevas. La sección "JUEGOS DISPONIBLES AHORA" consume el array `GAMES` existente en `app/data/games.ts`, mostrando los primeros 6 elementos. La actividad en vivo son constantes literales dentro del componente.

---

## Plan de implementación

1. **Mover la Biblioteca de `app/page.tsx` a `app/games/page.tsx`.**
   Crear el archivo `app/games/page.tsx` copiando el contenido actual de `app/page.tsx` sin modificaciones funcionales. Verificar que `/games` carga correctamente y que las cards navegan a `/games/[id]`.

2. **Reescribir `app/page.tsx` como Home landing page** (`'use client'`).
   Trasladar la lógica del template `references/templates/home-about/home.jsx` a sintaxis Next.js / React 19:
   - Hook `useReveal`: `IntersectionObserver` sobre elementos `.reveal`; definirlo en el mismo archivo.
   - Componente `FloatingSilhouettes`: SVGs decorativos inline; definirlo en el mismo archivo.
   - Componente `MiniCard`: muestra cover y título de un juego; definirlo en el mismo archivo.
   - Componente `FeatureIcon`: íconos SVG pixel; definirlo en el mismo archivo.
   - Sustituir las llamadas `navigate({ name: "biblioteca" })` por `useRouter().push("/games")` y `navigate({ name: "auth" })` por `router.push("/auth")`.
   - Sustituir `navigate({ name: "detalle", id: g.id })` en `MiniCard` por `router.push("/games/" + g.id)`.
   - Sustituir `navigate({ name: "salon" })` por `router.push("/hall-of-fame")`.

3. **Añadir clases CSS en `app/globals.css`.**
   Copiar desde `references/templates/home-about/styles.css` únicamente los bloques que corresponden a la Home page (no duplicar lo que ya existe en `globals.css`). Clases mínimas requeridas:
   `.home-silos`, `.silo` y animaciones de flotación, `.home-hero`, `.home-hero-inner`, `.hero-eyebrow`, `.home-title`, `.home-sub`, `.home-ctas`, `.hero-scroll`, `.home-section`, `.section-head`, `.kicker`, `.section-title`, `.section-rule`, `.feature-grid`, `.feature-card`, `.ft-icon`, `.ft-title`, `.ft-desc`, `.mini-rail`, `.mini-card`, `.mini-cover`, `.mini-meta`, `.mini-title`, `.mini-cat`, `.home-stats`, `.stats-inner`, `.stat-block`, `.stat-n`, `.stat-u`, `.stat-s`, `.activity-grid`, `.activity-card`, `.ac-head`, `.ac-title`, `.ticker`, `.tick-row`, `.top-list`, `.top-row`, `.pricing-grid`, `.price-card`, `.pc-label`, `.pc-name`, `.pc-amount`, `.pc-tag`, `.pc-list`, `.pc-foot`, `.pc-stamp`, `.pricing-faq`, `.faq-item`, `.faq-q`, `.faq-a`, `.home-final`, `.final-title`, `.final-cta`, `.final-tag`, `.reveal` y `.reveal.in`.

4. **Actualizar `app/components/nav.tsx`.**
   - Añadir enlace "Inicio" que apunta a `/` antes del enlace "Biblioteca".
   - Cambiar la ruta del enlace "Biblioteca" de `/` a `/games`.
   - Actualizar la lógica `isActive`: la ruta `/games/[id]` y `/games/[id]/play` siguen marcando "Biblioteca" como activa (usar `usePathname().startsWith("/games")`).
   - Actualizar el menú hamburger con los mismos cambios.
   - No añadir "Acerca de" (la ruta no existe aún).

5. **Smoke test manual.**
   - Verificar que `/` carga la landing con hero, sección Why, rail de juegos, stats, actividad y precios.
   - Verificar que "EXPLORAR JUEGOS" navega a `/games` y muestra las 8 cards.
   - Verificar que "CREAR CUENTA" / "EMPEZAR GRATIS" navegan a `/auth`.
   - Verificar que "VER TODOS LOS JUEGOS →" navega a `/games`.
   - Verificar que las mini-cards navegan a `/games/[id]`.
   - Verificar que "VER SALÓN →" navega a `/hall-of-fame`.
   - Verificar que el Nav muestra "Inicio" y "Biblioteca" con el estado activo correcto en cada ruta.
   - Verificar que las animaciones `.reveal` se activan al hacer scroll.

---

## Criterios de aceptación

- [ ] La ruta `/` muestra la landing (hero con título "EL ARCADE CLÁSICO ESTÁ DE VUELTA", no la grilla de juegos).
- [ ] La ruta `/games` muestra la Biblioteca con las 8 cards, búsqueda y filtros de categoría funcionales.
- [ ] El botón "EXPLORAR JUEGOS" en la landing navega a `/games`.
- [ ] El botón "CREAR CUENTA" y "EMPEZAR GRATIS" navegan a `/auth`.
- [ ] La sección "JUEGOS DISPONIBLES AHORA" muestra exactamente 6 mini-cards (los primeros 6 de `GAMES`).
- [ ] Cada mini-card navega al detalle del juego correspondiente (`/games/[id]`).
- [ ] "VER TODOS LOS JUEGOS →" navega a `/games`.
- [ ] "VER SALÓN →" en "TOP JUGADORES · HOY" navega a `/hall-of-fame`.
- [ ] "INSERTAR MONEDA →" al final navega a `/games`.
- [ ] El Nav muestra el enlace "Inicio" antes de "Biblioteca".
- [ ] El enlace "Inicio" queda activo al estar en `/`.
- [ ] El enlace "Biblioteca" queda activo al estar en `/games`, `/games/[id]` o `/games/[id]/play`.
- [ ] Los elementos `.reveal` aparecen con animación al entrar en el viewport.
- [ ] Las siluetas flotantes (`.home-silos`) se muestran en la sección hero.
- [ ] No hay errores en consola en ninguna de las rutas existentes (`/`, `/games`, `/games/[id]`, `/games/[id]/play`, `/auth`, `/hall-of-fame`).

---

## Decisiones tomadas y descartadas

- **Sí: `/` → Home, `/games` → Biblioteca.** Razón: el template usa `navigate({name:"biblioteca"})` como destino de los CTAs de la landing, confirmando que son páginas distintas. Las URLs son más semánticas.
- **No: `/library` como slug de Biblioteca.** Razón: `/games` es más corto y coherente con la ruta existente `/games/[id]`.
- **Sí: estilos en `app/globals.css`.** Razón: sigue la convención del SPEC 01; mantiene un único archivo de estilos globales, igual que la plantilla original.
- **No: archivo CSS separado para Home.** Razón: introduciría un patrón nuevo no establecido en el proyecto.
- **No: About en este spec.** Razón: la usuaria lo difirió; evita añadir un enlace de Nav a una ruta inexistente.
- **No: añadir enlace "Acerca de" al Nav.** Razón: la ruta `/about` no existe aún; un enlace roto sería peor que la ausencia del enlace.
- **Sí: datos de actividad hardcodeados.** Razón: no hay backend; los datos mock del template son suficientes para el MVP visual.

---

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Duplicación de clases CSS ya existentes en `globals.css` | Comparar el template con el archivo actual antes del paso 3; añadir solo las clases ausentes |
| `usePathname` en el Nav devuelve `/games/bloque-buster`; la lógica isActive debe usar `startsWith` | Reemplazar comparación exacta por `pathname.startsWith("/games")` en el paso 4 |
| `app/games/page.tsx` convive con `app/games/[id]/page.tsx`; Next.js App Router los trata como rutas distintas sin conflicto | Sin mitigación especial; es comportamiento estándar de App Router |
