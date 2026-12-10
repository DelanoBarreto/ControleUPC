# ContasGov360 Access and Delivery Plan

> **For agentic workers:** Execute inline in this session as requested by Delano. Track each deliverable in `docs/checklist-execucao-controle-upc.md`. Do not commit or push unless Delano asks.

**Goal:** Secure the ContasGov360 data flows and deliver the municipal context, Modelo 01, SIM import, attachments, exports, and operational dashboard in a reviewable sequence.

**Architecture:** Supabase Auth stores user sessions in HTTP cookies through `@supabase/ssr`. A product membership table in `controle_upc` grants each active user access to one or more municipalities; all UPCs under those municipalities inherit access. Route Handlers must verify identity and membership themselves, and Postgres RLS must independently enforce the same scope. The service key is reserved for explicit internal operations and never substitutes for authorization.

**Tech Stack:** Next.js 16 App Router, React, TypeScript, Supabase Auth/Postgres/Storage, `@supabase/ssr`, Zod, FastAPI worker, SQL migrations.

## Global Constraints

- Follow `/srv/projetos/ContasGov360/AGENTS.md` when present; no root `AGENTS.md` or `CLAUDE.md` was found on 30/11/2026.
- The current branch is `main`; preserve the pre-existing untracked `.agents/`, `.claude/`, and `docs/HANDOFF-VPS-2026-11-25.md` files.
- A municipality membership grants access to all its UPCs; a user may have multiple active municipality memberships.
- Never accept user metadata as authorization. Resolve membership from a database row keyed by verified `auth.uid()`.
- Keep official IN text non-editable on both client and server.
- The IN 01/2025 defines the product; SIM CSVs are supporting data only.
- Do not change the remote Supabase database, production services, DNS, Coolify, or deploy anything in this plan without an explicit approval step, impact summary, and rollback plan.
- Do not commit or push unless explicitly requested.
- Do not add or run tests unless Delano asks. Record manual/static verification separately from tests.

---

## Project File Map

- `apps/web/src/lib/supabase/browser.ts`: browser session client.
- `apps/web/src/lib/supabase/server.ts`: cookie-based server client; separate server-only admin client.
- `apps/web/src/proxy.ts`: refresh Supabase session on Next.js 16 requests.
- `apps/web/src/app/login/page.tsx` and a focused client component beside it: login form and sign-in/out feedback.
- `apps/web/src/lib/auth/access.ts`: verified-user and municipality/prestation authorization helpers.
- `apps/web/src/app/api/**/route.ts`: API handlers; each protected handler calls the authorization helper before data access.
- `supabase/migrations/`: membership table, indexes, RLS, and policies for private application data and storage.
- `apps/web/src/app/modelos/modelo-01/page.tsx`: load saved template values into the editor.
- `apps/web/src/components/modelos/TemplateEditorClient.tsx`: reusable controlled-table renderer, save state, field provenance, and attachment links.
- `apps/worker/app/processing.py`, `apps/worker/app/services.py`, `apps/worker/app/schemas.py`: CSV validation, staging, and structured extraction.
- `docs/checklist-execucao-controle-upc.md`: one project-wide progress checklist.

## Access Model

The documented role names are `admin`, `operador`, `analista`, `visualizador`, and `suporte`. Use these conservative defaults unless a later product decision changes them:

| Perfil | Escopo padrão |
|---|---|
| `admin` | Read/write all application records in explicitly linked municipalities; manage municipality memberships. |
| `operador` | Read/write context, imports, model values, and attachments in linked municipalities. Cannot manage users. |
| `analista` | Read all records and edit review status/observations; cannot manage users or replace source imports. |
| `visualizador` | Read-only access in linked municipalities. |
| `suporte` | Read-only access only in municipalities with an explicit active membership; no global bypass. |

Implementation must use `controle_upc.municipio`, not create another municipality table. A prestation resolves its municipality through `prestacao_contas.upc_id` → `upc.municipio_id`. A membership row is `user_id`, `municipio_id`, `perfil`, and `ativo`. Public self-registration stays disabled; the first administrator and later invitations require a documented controlled bootstrap.

---

## Work Sequence

### Workstream 1 — Authentication and session foundation

**Files:**

- Modify `apps/web/src/lib/supabase/browser.ts` to use `createBrowserClient` from `@supabase/ssr` with only public environment variables.
- Modify `apps/web/src/lib/supabase/server.ts` to expose `createSupabaseServerClient()` using `createServerClient`, `cookies()` and public credentials; expose `createSupabaseAdminClient()` separately and keep it out of browser-importable modules.
- Create `apps/web/src/lib/supabase/proxy.ts` and `apps/web/src/proxy.ts` to refresh cookies with `auth.getClaims()` and return the response carrying refreshed cookies/cache headers.
- Create `apps/web/src/app/login/page.tsx` and `apps/web/src/app/login/LoginForm.tsx` for email/password login and clear success/error states.
- Add a protected application layout or server helper that redirects unauthenticated page requests to `/login`; API routes remain independently guarded.

**Acceptance:** The login form uses the browser session client; page protection verifies claims; server code never trusts `getSession()` as identity; sign-out clears the session; no secret key is imported into client code.

### Workstream 2 — Membership schema and row security

**Files:**

- Create a migration with `supabase migration new contasgov360_acesso_municipal` after checking the installed Supabase CLI version/help.
- The migration creates `controle_upc.usuario_municipio` with UUID primary key, `user_id` FK to `auth.users`, `municipio_id` FK to `controle_upc.municipio`, constrained `perfil`, `ativo`, timestamps, and a unique active/user/municipality constraint.
- Enable RLS on the membership and all user-facing business tables. Policies use `auth.uid()` plus active municipality membership; policies for membership rows let a user read their own active links and let an `admin` manage links in municipalities where they are an active admin.
- Apply the same municipality boundary to prestations, imports, values, audit rows, and attachments. Normative templates remain read-only to authenticated users. Job queue internals remain inaccessible to browser roles.
- Add Storage policies that check the attachment/import row and membership before read or write; never rely on a path prefix supplied by the browser alone.

**Acceptance:** All protected records are isolated by municipality using a normal authenticated session; cross-municipality rows are denied by Postgres; no policy grants `anon` access to private data.

### Workstream 3 — Request authorization and validation

**Files:**

- Create `apps/web/src/lib/auth/access.ts` with `requireAuthenticatedUser()` and `requirePrestacaoAccess(prestacaoContasId, permittedProfiles)`; both use the cookie-based server client and return verified identity plus municipality membership or a typed denial.
- Update `contextos/abrir`, `contextos/recentes`, both template-value routes, both attachment routes, `modelos/templates/[codigo]`, and both import routes to authorize every request before reading/writing data.
- Use the session client for user-owned reads/writes; keep any admin client operation behind a named server-only function that first verifies user and membership.
- Add Zod schemas for JSON/form fields, enums, dates, CPF, year, IDs, and client-supplied arrays. Handle malformed JSON/form data with `400` responses.
- Enforce file count/size/type after checking representative SIM file sizes; confirm uploaded field/template/prestation relationships before storage and metadata writes.
- Return generic client errors and keep database details out of responses.

**Acceptance:** Unauthenticated API calls return `401`; authenticated users cannot read or mutate a prestation outside their municipality; roles that lack write permission receive `403`; malformed or oversized requests return `400`/`413` without a server exception.

### Workstream 4 — Context screen and persisted Modelo 01

**Files:**

- Update context selectors and `apps/web/src/app/api/contextos/recentes/route.ts` to show only memberships available to the signed-in user and only authorized prestations.
- Update `apps/web/src/app/modelos/modelo-01/page.tsx` to load saved values for the selected prestation rather than passing `valores={[]}`.
- Keep the approved visual direction and 1440px application shell. Remove demo metrics from the landing/context screen and calculate progress from persisted records.
- Do not start another main screen until the current screen has been presented in the browser and Delano approves it.

**Acceptance:** A signed-in user can select only an authorized municipality/UPC/prestation; reopening a prestation shows its saved Model 01 values; demo counts are absent.

### Workstream 5 — Modelo 01 controlled table

**Files:**

- Refactor `apps/web/src/components/modelos/TemplateEditorClient.tsx` into a template-driven table; do not hardcode Modelo 01 fields or titles.
- Render columns for item/field, origin, value, status, attachment, and observation; keep official text visibly locked.
- Use the versioned template and existing field-value API contract; save review/origin/observation data only where the role permits.
- Link each row to its valid field attachments; preserve the original document and use signed URLs only after authorization.

**Acceptance:** Model 01 data is editable only according to its template and role; origin/status/observation are visible; every save is associated with the active authorized prestation; Delano approves the screen before Importação SIM UI work continues.

### Workstream 6 — SIM import and data mapping

**Files:**

- Extend `apps/worker/app/schemas.py` with validated layouts and normalized fields for the SIM files required by Modelo 01.
- Implement parsing/staging in `apps/worker/app/processing.py`; preserve each original row in raw JSON and report file/line/field errors.
- Make import idempotent by municipality, year, competence, layout, and source record key; permit safe reprocessing without replacing reviewed values.
- Map table 101 to the head provider and table 109 to spending authorizers; map 503/504 and 951/952/953 only to their documented functions.
- Persist provenance as `sim_auto`/`sim_parcial`; require human review for uncertain matches.

**Acceptance:** A representative test batch can be analyzed, stored, processed, reported, and safely reprocessed without duplicate rows or silent overwrite of reviewed values.

### Workstream 7 — Attachments and export package

**Files:**

- Extend attachment metadata/UI so model, section, field, and responsible-person scopes are validated and displayed.
- Add PDF preview and conversion service for Word/Excel/images; keep both original and converted files with access checks.
- Create export modules for the official Model 01 PDF and formatted Excel; build a final package with ordered attachment index.

**Acceptance:** Each artifact is scoped to the authorized prestation; export contents match its fields and approved official template; original attachments remain available.

### Workstream 8 — Dashboard and assisted extraction

**Files:**

- Replace demo metrics with queries scoped to accessible municipalities and prestations.
- Calculate completion, missing attachments, import errors, and deadlines from actual data.
- Add OCR/LLM only after the main import, model, attachment, and export flow is operational; store suggestions separately and write confirmed values only after human approval.

**Acceptance:** Dashboard totals match persisted records visible to the signed-in user; extraction suggestions never overwrite official text or unreviewed user data.

## Current Execution Gate

1. The project-wide checklist is the progress source of truth.
2. Start with Workstream 1 and keep all database changes local as migration files until a separate reviewed approval covers remote application.
3. Confirm Supabase Auth email/password configuration and create the first admin membership only through a controlled, approved bootstrap; no credentials are written to source or chat.
4. Because `pnpm` and the Supabase CLI are not installed in the current shell, verify available project commands before any package install or migration generation. Do not install globally or modify remote state as a workaround.
