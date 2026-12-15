# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Proyecto

Arcade Vault: plataforma para jugar online y competir por la mayor cantidad de puntos. El proyecto es un esqueleto recién generado con Create Next App (el código actual es solo `app/layout.tsx`, `app/page.tsx` y `app/globals.css`). El README indica que se sigue Spec Driven Design (`/spec` y `/spec-impl`) con las skills de `Klerith/fernando-skills`.

## Next.js no es el que conoces

Next 16.4.6 + React 19.3 con cambios incompatibles respecto a versiones anteriores. Antes de escribir código, lee la guía relevante en `node_modules/next/dist/docs/` (`01-app`, `02-pages`, `03-architecture`, `04-community`) y respeta los avisos de deprecación. `AGENTS.md` lo regenera `next dev`.

## Skills
Usa siempre /frontend-design para diseñar la interfaz de usuario.

## Arquitectura / configuración clave

- App Router únicamente (directorio `app/`), alias de imports `@/*` → raíz del repo.
- `next.config.ts` activa flags experimentales que cambian el modelo de renderizado: `cacheComponents: true`, `partialPrefetching: true` y `experimental.agentFeedback`. Revisa la documentación de Cache Components antes de hacer fetching de datos o usar APIs dinámicas.
- Tailwind CSS v4 se procesa con el loader `@tailwindcss/turbopack` configurado en `turbopack.rules` (no hay `postcss.config`). El tema global está en `app/globals.css`, copiado de `references/templates/styles.css`: tokens en `:root` y `@theme inline`, clases en `@layer components`, siempre oscuro y sin preflight de Tailwind.
- Los tipos `LayoutProps<"/">` (usados en `app/layout.tsx`) son globales y se generan en `.next/types`; ejecuta `next dev` o `next build` para regenerarlos si el type-check falla.
- Las fuentes Press Start 2P (`--pixel`), JetBrains Mono y Courier Prime (`--mono`) se cargan con `next/font/google` en el layout raíz.
