# SPEC 03 — About Page y envío de correo de contacto

> **Status:** Implementado
> **Depends on:** SPEC 02
> **Date:** 2026-12-31
> **Objective:** Implementar la página `/about` fiel al template `references/templates/home-about/about.jsx`, conectar el formulario de contacto a Resend vía API Route, y añadir el enlace "Acerca de" al Nav global.

---

## Scope

**In:**

- `app/about/page.tsx` — nueva página con el contenido de `about.jsx` adaptado a Next.js / React 19.
- `app/api/contact/route.ts` — API Route que recibe el POST del formulario, valida los campos y envía el correo con Resend.
- `app/globals.css` — añadir las clases CSS específicas de About que no estén ya en el archivo.
- `app/components/nav.tsx` — añadir enlace "Acerca de" → `/about` (quedó fuera del SPEC 02 porque la ruta no existía).
- `.env.local` — variables `RESEND_API_KEY` y `CONTACT_EMAIL`.
- `package.json` — dependencia `resend`.

**Out of scope:**

- Autenticación del remitente (el formulario no requiere que el usuario tenga cuenta).
- Guardado de mensajes en base de datos.
- Panel de administración para leer mensajes recibidos.
- Rate limiting en la API Route (diferido a un spec de seguridad).
- Respuesta automática al remitente (solo se notifica al equipo de Arcade Vault).

---

## Modelo de datos

No se introducen estructuras persistentes. El formulario maneja estado local (`name`, `email`, `msg`). La API Route recibe y envía; no almacena nada.

**Variables de entorno requeridas:**

| Variable | Descripción |
|---|---|
| `RESEND_API_KEY` | API key de Resend obtenida en resend.com/api-keys |
| `CONTACT_EMAIL` | Dirección de destino del correo (ej. `hola@arcadevault.gg`) |

**Payload del POST a `/api/contact`:**

```json
{ "name": "string", "email": "string", "msg": "string" }
```

**Respuesta en caso de éxito:** `{ "ok": true }`
**Respuesta en caso de error:** `{ "ok": false, "error": "descripción" }` con status HTTP 500.

---

## Plan de implementación

1. **Instalar `resend`.**
   Ejecutar `npm install resend`. Verificar que aparece en `package.json`.

2. **Configurar variables de entorno.**
   Añadir en `.env.local`:
   ```
   RESEND_API_KEY=re_xxxxxxxxxxxx
   CONTACT_EMAIL=hola@arcadevault.gg
   ```
   Si `.env.local` no existe, crearlo. Añadir ambas variables a `.env.example` (sin valores reales) si ese archivo existe.

3. **Crear la API Route `app/api/contact/route.ts`.**
   - Solo expone el método `POST`; cualquier otro método responde 405.
   - Valida que `name`, `email` y `msg` sean strings no vacíos; si falta alguno responde 400.
   - Llama a `resend.emails.send()` con:
     - `from`: `"Arcade Vault <noreply@arcadevault.gg>"` (o el dominio verificado en Resend; usar un `FROM_EMAIL` env var opcional o hardcodeado si Resend aún no tiene dominio propio).
     - `to`: `process.env.CONTACT_EMAIL`.
     - `subject`: `"[Arcade Vault] Nuevo mensaje de contacto"`.
     - `html`: plantilla mínima con nombre, email y mensaje del remitente.
   - En éxito devuelve `{ ok: true }`.
   - En error de Resend captura la excepción y devuelve `{ ok: false, error: message }` con status 500.

4. **Crear `app/about/page.tsx`** (`'use client'`).
   Trasladar la lógica del template `references/templates/home-about/about.jsx` a sintaxis Next.js / React 19:
   - Hook `useReveal` con `IntersectionObserver` sobre `.reveal`; definirlo en el mismo archivo.
   - Componente `HighlightIcon` con los tres SVGs pixel (`HEART`, `BROWSER`, `PLANT`); definirlo en el mismo archivo.
   - El `onSubmit` real hace `fetch("/api/contact", { method:"POST", … })`:
     - Antes de llamar a `fetch`, activa el estado `sending = true` (bloquea el botón).
     - Si la respuesta es `{ ok: true }`: activa `sent` con el nombre del remitente (muestra el terminal de éxito).
     - Si la respuesta es `{ ok: false }` o hay error de red: activa `error` con un mensaje; `sending` vuelve a `false`.
   - Estado adicional: `sending: boolean` y `error: string | null`.
   - El botón muestra `▶  ENVIANDO…` y queda `disabled` mientras `sending === true`.
   - Si `error !== null`, mostrar un bloque de error estilo terminal antes del formulario con un botón "REINTENTAR" que limpia `error`.
   - El terminal de éxito y el botón "ENVIAR OTRO MENSAJE" se mantienen exactamente igual al template.
   - No usar `navigate`; no hay navegación programática necesaria en esta página.

5. **Añadir clases CSS de About en `app/globals.css`.**
   Copiar desde `references/templates/home-about/styles.css` únicamente los bloques que corresponden a la página About y que no estén ya en `globals.css`. Clases mínimas requeridas:
   `.about`, `.about-hero`, `.about-title`, `.about-mission`, `.highlight-row`, `.highlight`, `.hl-icon`, `.hl-text`, `.about-divider`, `.div-bar`, `.div-pixels`, `.about-contact`, `.contact-grid`, `.contact-intro`, `.contact-title`, `.contact-sub`, `.contact-tips`, `.tip`, `.tip-led`, `.contact-form`, `.field`, `.terminal-success`, `.term-bar`, `.dot`, `.term-title`, `.term-body`, `.line`, `.prompt`, `.dim`, `.success`, `.caret`, `.shake` y la animación `@keyframes shake`.

6. **Actualizar `app/components/nav.tsx`.**
   - Añadir enlace "Acerca de" apuntando a `/about` al final de los enlaces de escritorio y del menú hamburger.
   - La lógica `isActive` para "Acerca de": `pathname === "/about"`.

7. **Smoke test manual.**
   - Verificar que `/about` carga con hero, highlights, divisor animado y formulario de contacto.
   - Completar el formulario con datos válidos y enviar; verificar que el botón muestra "ENVIANDO…" y luego aparece el terminal de éxito.
   - Verificar que el correo llega a `CONTACT_EMAIL`.
   - Deshabilitar temporalmente `RESEND_API_KEY` y enviar; verificar que aparece el bloque de error con opción de reintentar.
   - Enviar el formulario con campos vacíos; verificar que el formulario tiembla (animación `shake`) sin llamar a la API.
   - Verificar que el Nav muestra "Acerca de" activo al estar en `/about`.
   - Verificar ausencia de errores en consola en todas las rutas existentes.

---

## Criterios de aceptación

- [ ] La ruta `/about` carga correctamente la página con hero, highlights, divisor y sección de contacto.
- [ ] El formulario de contacto muestra los tres campos: Nombre, Correo Electrónico y Mensaje.
- [ ] Al enviar con campos vacíos, el formulario aplica la animación `shake` y no llama a la API.
- [ ] Al enviar con datos válidos, el botón se deshabilita y muestra el texto "ENVIANDO…".
- [ ] Tras un envío exitoso, el formulario es reemplazado por el terminal de éxito con el nombre del remitente en mayúsculas.
- [ ] El botón "ENVIAR OTRO MENSAJE" limpia el formulario y vuelve al estado inicial.
- [ ] Si la API Route devuelve error, se muestra un bloque de error estilo terminal; el formulario sigue visible para reintentar.
- [ ] El correo llega a la dirección configurada en `CONTACT_EMAIL`.
- [ ] El Nav global muestra el enlace "Acerca de" apuntando a `/about`.
- [ ] El enlace "Acerca de" queda activo al estar en `/about`.
- [ ] Los elementos `.reveal` aparecen con animación al entrar en el viewport.
- [ ] No hay errores en consola en ninguna ruta existente.

---

## Decisiones tomadas y descartadas

- **Sí: `CONTACT_EMAIL` como variable de entorno.** Razón: permite cambiar el destino sin tocar el código.
- **Sí: botón "ENVIANDO…" deshabilitado durante el fetch.** Razón: previene doble submit y da feedback visual inmediato.
- **Sí: error visible con opción de reintentar.** Razón: transparencia; no mostrar terminal de éxito cuando el correo no llegó.
- **Sí: añadir "Acerca de" al Nav.** Razón: el SPEC 02 lo dejó explícitamente diferido hasta que existiera la ruta.
- **No: guardado de mensajes en base de datos.** Razón: overkill para MVP; Resend conserva historial de envíos en su dashboard.
- **No: rate limiting en esta API Route.** Razón: diferido a un spec de seguridad; fuera del alcance del MVP.
- **No: respuesta automática al remitente.** Razón: requiere dominio verificado en Resend y complejidad adicional; fuera del MVP.

---

## Riesgos

| Riesgo | Mitigación |
|---|---|
| Dominio del `from` no verificado en Resend → el correo cae en spam | Usar `onboarding@resend.dev` como `from` en desarrollo; verificar el dominio propio antes de producción |
| `CONTACT_EMAIL` no configurado en `.env.local` → la API Route lanza excepción | Validar `process.env.CONTACT_EMAIL` al inicio del handler y responder 500 con mensaje descriptivo si está ausente |
| Las clases CSS de About ya existen parcialmente en `globals.css` (clases compartidas con Home) | Comparar el template con `globals.css` antes del paso 5; añadir solo las clases ausentes |
