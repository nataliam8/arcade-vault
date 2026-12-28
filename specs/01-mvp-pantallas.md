# SPEC 01 — MVP: Cinco pantallas de Arcade Vault

> **Status:** Implementado
> **Depends on:** —
> **Date:** 2026-12-28
> **Objective:** Implementar las cinco pantallas del MVP (Biblioteca, Detalle, Reproductor, Auth y Salón de la Fama) como páginas Next.js con App Router, fieles al diseño de las plantillas, sin juegos reales.

---

## Scope

**In:**

- `app/data/games.ts` — datos mock: `GAMES`, `CATS`, `PLAYERS`, `seededScores`.
- `app/context/auth.tsx` — `AuthContext`, `AuthProvider`, `useAuth` hook; estado en `localStorage` bajo la clave `av_user`.
- `app/components/nav.tsx` — barra de navegación (Client Component).
- Modificación de `app/layout.tsx` — añadir `AuthProvider` y `Nav`; conservar las fuentes existentes.
- `app/page.tsx` — pantalla Biblioteca con búsqueda, chips de categoría y grilla de cards con efecto tilt.
- `app/games/[id]/page.tsx` — pantalla Detalle con cover, stats, tabla de mejores puntuaciones y botón "JUGAR AHORA".
- `app/games/[id]/play/page.tsx` — pantalla Reproductor con HUD, CRT animado, simulación falsa de puntuación y modal de fin de juego.
- `app/auth/page.tsx` — formulario con tabs "INICIAR SESIÓN" / "CREAR CUENTA", login simulado, opción de invitado.
- `app/hall-of-fame/page.tsx` — Salón de la Fama con podio y tabla de puntuaciones por juego (tabs).
- Guardado de puntuaciones en `localStorage` bajo la clave `av_scores` al finalizar una partida en el Reproductor.
- Menú hamburger mobile en el Nav.

**Out of scope (para specs futuros):**

- Implementación de ningún juego real (Bloque Buster, Caída, Serpentina, etc.).
- Backend de autenticación real (Google, GitHub, base de datos).
- Persistencia de puntuaciones en servidor.
- Sistema de créditos funcional (el contador "CRÉDITOS · 03" es decorativo).
- Validación de formularios de Auth más allá del submit.
- Pruebas automatizadas (unit, integration, e2e).
- Optimización de Server Components o caching (flags experimentales de `next.config.ts` quedan pendientes).

---

## Modelo de datos

```typescript
// app/data/games.ts

export interface Game {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: string;
  cover: string;    // clase CSS: "cover-bricks" | "cover-tetro" | "cover-snake" | …
  color: string;    // "cyan" | "magenta" | "yellow" | "green"
  best: number;
  plays: string;
}

export interface ScoreRow {
  rank: number;
  name: string;
  score: number;
  date: string;    // formato "DD/MM/YYYY"
}

export interface User {
  name: string;    // máximo 10 caracteres, mayúsculas
}

// Persistencia en localStorage
// av_user   → User | null   (sesión activa)
// av_scores → Array<{ game: string; score: number; name: string; at: number }>
```

Los arrays `GAMES` (8 juegos), `CATS` y `PLAYERS` y la función `seededScores(seed, count?)` se trasladan literalmente desde `references/templates/data.jsx` a `app/data/games.ts`, añadiendo tipos TypeScript.

---

## Plan de implementación

1. **Crear `app/data/games.ts`.**
   Exportar `GAMES`, `CATS`, `PLAYERS` (tipados) y `seededScores`. Verificación manual: importar en la consola del servidor o en un `console.log` temporal.

2. **Crear `app/context/auth.tsx`** (`'use client'`).
   - `AuthContext` con shape `{ user: User | null; login: (u: User) => void; logout: () => void }`.
   - `AuthProvider` inicializa estado desde `localStorage.getItem('av_user')`.
   - `login` guarda en `localStorage`; `logout` elimina la clave.
   - Exportar `useAuth` hook.

3. **Crear `app/components/nav.tsx`** (`'use client'`).
   - Lee `user` de `useAuth()`.
   - Navega con `useRouter` de `next/navigation`.
   - Resalta el enlace activo con `usePathname`.
   - Incluye menú hamburger (estado local `open`).
   - Rutas: `/` → Biblioteca, `/hall-of-fame` → Salón, `/auth` → Auth.

4. **Actualizar `app/layout.tsx`.**
   - Importar `AuthProvider` y `Nav`.
   - Envolver `{children}` con `<AuthProvider>`, renderizar `<Nav />` antes del `<main>`.
   - Añadir `<div className="av-bg"></div>` y `<div className="av-noise"></div>` si no están ya.
   - Añadir `<footer>` con el texto `© 2026 ARCADE VAULT · HECHO CON PIXELES Y NEÓN · v2.6.0`.

5. **Crear `app/page.tsx`** — Biblioteca (`'use client'`).
   - Estado: `q` (búsqueda), `cat` (categoría activa).
   - Componente `GameCard` en el mismo archivo o en `app/components/game-card.tsx`.
   - Efecto tilt en `onMouseMove` / `onMouseLeave` usando `useRef`.
   - Al hacer clic en la card o en "JUGAR", navegar a `/games/${game.id}`.
   - Sección hero con `<h1 className="flicker">ARCADE VAULT</h1>`.

6. **Crear `app/games/[id]/page.tsx`** — Detalle (`'use client'`).
   - Leer `params.id` para encontrar el juego en `GAMES`.
   - Mostrar cover, tags, descripción larga, `stat-strip` (partidas, mejor global, dificultad).
   - Tabla de mejores puntuaciones con `seededScores(id.length * 17 + 3, 10)`.
   - Botón "JUGAR AHORA" navega a `/games/${id}/play`; botón "VOLVER AL VAULT" navega a `/`.
   - Si el juego no existe, redirigir a `/` con `notFound()`.

7. **Crear `app/games/[id]/play/page.tsx`** — Reproductor (`'use client'`).
   - Estado: `score`, `lives` (3), `level` (1), `paused`, `over`, `name`, `saved`.
   - `useEffect` con `setInterval(220ms)` que incrementa `score` mientras `!over && !paused`.
   - `useEffect` que sube `level` cuando `score % 2500 < 100`.
   - HUD con jugador, puntuación, vidas y nivel.
   - CRT con `.game-arena`, `.grid-floor`, `.enemy e1/e2/e3`, `.player-ship`.
   - Overlay de pausa.
   - Modal de fin de juego: input de nombre (máx 10 chars, uppercase), botón "GUARDAR PUNTUACIÓN" que llama a `localStorage.setItem('av_scores', ...)`.
   - Botones: PAUSA/REANUDAR, FIN, SALIR (→ `/games/${id}`), JUGAR DE NUEVO, VOLVER AL VAULT (→ `/`).

8. **Crear `app/auth/page.tsx`** — Auth (`'use client'`).
   - Estado: `tab` ("in" | "up"), `user`, `pass`, `email`.
   - `submit` llama a `login({ name: user.toUpperCase().slice(0, 10) })` y navega a `/`.
   - "JUGAR COMO INVITADO" llama a `login(null)` y navega a `/`.
   - Botones sociales Google y GitHub solo decorativos (sin handler).

9. **Crear `app/hall-of-fame/page.tsx`** — Salón de la Fama (`'use client'`).
   - Estado: `tab` (id del juego activo, inicia en `GAMES[0].id`).
   - Chips con todos los juegos para seleccionar tab.
   - Podio (plata, oro, bronce) con `rows[0]`, `rows[1]`, `rows[2]`.
   - Tabla con `rows.map(...)`.
   - Si hay usuario logueado, añadir filas "TU MEJOR MARCA" usando `youRank` y `youScore` calculados igual que en la plantilla.
   - Botón "VOLVER A LA BIBLIOTECA" navega a `/`.

10. **Smoke test manual.**
    Recorrer todas las rutas, verificar que el Nav muestra el estado correcto (login/logout), guardar una puntuación y comprobar que aparece en `localStorage`, probar el menú hamburger en viewport estrecho.

---

## Criterios de aceptación

- [ ] La ruta `/` carga sin errores en consola y muestra 8 cards de juegos.
- [ ] El campo de búsqueda filtra las cards en tiempo real por nombre.
- [ ] Los chips de categoría filtran por TODOS, ARCADE, PUZZLE, SHOOTER y VERSUS.
- [ ] Si la búsqueda no tiene resultados, se muestra el mensaje "NO HAY RESULTADOS".
- [ ] Clic en una card navega a `/games/[id]` y muestra el juego correcto.
- [ ] La página Detalle muestra la tabla de las 10 mejores puntuaciones del juego.
- [ ] El botón "JUGAR AHORA" navega a `/games/[id]/play`.
- [ ] El Reproductor incrementa la puntuación automáticamente.
- [ ] El botón PAUSA detiene el contador; REANUDAR lo reanuda.
- [ ] El botón FIN muestra el modal con la puntuación final.
- [ ] "GUARDAR PUNTUACIÓN" persiste la entrada en `localStorage` bajo `av_scores` y muestra "▸ PUNTUACIÓN GUARDADA_".
- [ ] La ruta `/auth` muestra los tabs "INICIAR SESIÓN" y "CREAR CUENTA".
- [ ] Submitting el formulario guarda el usuario en `av_user` y redirige a `/`.
- [ ] "JUGAR COMO INVITADO" redirige a `/` sin guardar usuario.
- [ ] El Nav muestra el nombre del usuario cuando está logueado.
- [ ] Clic en el nombre del usuario (logout) elimina `av_user` y el Nav vuelve a mostrar "Iniciar Sesión".
- [ ] La ruta `/hall-of-fame` muestra el podio con los tres primeros para el juego seleccionado.
- [ ] Los chips del Salón cambian la tabla al hacer clic.
- [ ] Si hay usuario logueado, el Salón muestra la fila "TU MEJOR MARCA".
- [ ] El menú hamburger se abre y cierra en viewport estrecho.
- [ ] El Nav se renderiza igual en todas las rutas sin errores en consola.

---

## Decisiones tomadas y descartadas

- **Sí: rutas de archivo de Next.js** en lugar de hash routing del template. Razón: URLs legibles (`/games/bloque-buster`), preparadas para SSR futuro y mejor integración con el router nativo.
- **No: hash routing SPA** del template. Razón: acoplado a la implementación del prototipo, dificulta el SEO y la navegación nativa del browser.
- **Sí: `'use client'` en todas las páginas interactivas.** Razón: todas las pantallas tienen estado local (filtros, auth, game state), lo que las hace incompatibles con Server Components puros.
- **No: optimización prematura con Server Components.** Razón: deferido hasta tener datos reales desde una API; los flags experimentales de `next.config.ts` se aplicarán en un spec posterior.
- **Sí: `AuthContext` + localStorage.** Razón: estado de sesión necesario en Nav y varias pantallas; sin backend en este MVP, localStorage es suficiente.
- **Sí: datos en `app/data/games.ts`.** Razón: elección de la usuaria; fácil de sustituir por una llamada a API en el futuro.
- **Sí: simulación falsa en el Reproductor** (interval, enemigos CSS, modal). Razón: la pantalla se ve viva y completa; sin código de juego real.
- **No: validación real de formularios Auth.** Razón: MVP visual; cualquier texto en "Usuario" es válido.
- **No: botones sociales funcionales** (Google, GitHub). Razón: requieren OAuth, fuera del alcance de este spec.

---

## Riesgos

| Riesgo | Mitigación |
|---|---|
| `localStorage` no disponible en SSR | Leer siempre dentro de `useEffect` o con `typeof window !== 'undefined'` |
| Params de ruta en Next.js 16 son async | Usar `React.use(params)` o pasar `params` como prop según la documentación de `node_modules/next/dist/docs/` |
| Clases CSS de covers (`.cover-bricks`, etc.) no definidas en globals.css | Comparar `globals.css` con `references/templates/styles.css` al inicio del paso 5; añadir las que falten |

---

## Qué **no** está en este spec

- Implementación de ningún juego real.
- Backend de autenticación (OAuth, base de datos, JWT).
- Persistencia de puntuaciones en servidor.
- Sistema de créditos funcional.
- Pruebas automatizadas.
- Optimización con Server Components o caching.

Cada uno de esos, si llega, va en su propio spec.
