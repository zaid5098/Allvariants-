# P22 — Functional UI foundations (DESIGN_SYSTEM)

**Checkpoint 09 | 2026-12-22 | Draft, deliberately unbranded**

Decision D042: founder wants dedicated visual design discussions after the core functional build. This document establishes replaceable UI contracts, not a final design system. P23–P26 own screen workflows; P11/P18/P27/P28 own evidence, API, security and verification. No logo, color palette, typeface selection, landing-page design, illustration, visual reference, animation direction or marketing copy approved here.

## 1. Goals and constraints

- Enable the smallest useful end-to-end slice: local prospect creation, permitted fixture audit, review, approved snapshot and issue packet. Do not make a sophisticated design system a dependency of the engine.
- Keep internal screens usable for repeated operations, client screens understandable without developer knowledge, and demo screens clear enough to communicate real evidence. The prospect does not need a login to an operator console.
- Use semantic native HTML and accessible reusable primitives. React/Vite, Tailwind and shadcn/ui remain architecture candidates from P16/P19; use only needed components and do not copy an entire library. Use system fonts, neutral provisional surfaces, no externally fetched assets or animation dependency. No claims of compliance until tested.
- A later visual redesign must change presentational tokens and components, not domain schemas, endpoints, authorization or evidence semantics. Do not make styling a separate product or create speculative packages.

## 2. Layer boundaries

| Layer | Owns | Must not own |
|---|---|---|
| Domain | statuses, rules, entitlements, evidence and permissions | colors, labels embedded in persistence, responsive behavior |
| API/client query | scoped DTOs, transport, fetch/cache invalidation, structured errors | client-side authority or fake results |
| View adapter | map DTOs to view models, labels, formatting and capabilities | recompute authoritative severity, usage, confidence or access |
| Feature UI | forms, workflow actions, state handling, navigation | direct runner/provider or database calls |
| Primitives and tokens | semantics, layout, visual states, focus and spacing | network calls, secrets, tenant selection rules |

Use existing P19 package boundaries, e.g. shared UI primitives only once two real screens need them. Keep component props typed and narrow. No dependency from domain/runner to UI. Server determines capability and state transitions; UI disabled/hidden state is convenience, not authorization. Reject missing API fields with safe error states rather than inventing defaults. Render stored content as text, never arbitrary HTML. Maintain a single provisional message/label mapping per enum and formatting helpers for dates/counts. Later copy review can change strings without changing enum keys. Keep error codes available in operator detail, not customer-facing raw errors.

## 3. Replaceable tokens and responsive behavior

Token slots, without fixed brand values: surface, surface-muted, text, text-muted, border, focus-ring, action, action-text, semantic success/warning/error/info, spacing, radius, type scale, line height, elevation, motion-duration and motion-easing. Use CSS variables or equivalent adapter at application boundary. Semantic statuses always have readable text and optional icon, never color alone. Theme mode is not a requirement now. Temporary defaults should pass contrast and focus tests; eventual redesign must repeat them. No hard-coded arbitrary colors in feature logic; avoid a proliferation of token variants.

Content-driven layout: internal shell can use a side navigation on wide screens and accessible collapsible navigation on narrow screens. Forms and detail screens reflow to single column; table row detail links provide a readable mobile alternative, horizontal scrolling only for intrinsically tabular comparison with clear labels. Demo and portal are independently usable on a small phone. No critical action hidden behind hover. Long identifiers wrap or truncate with accessible full value; avoid hidden timezones or ambiguous dates. Evidence preserves aspect ratio, includes alt/caption, never crops the relevant region out of the only available view. For side-by-side images provide stacked mobile fallback. Reserve image dimensions to reduce layout shifts.

Proposed test widths: 360, 768 and 1280 CSS px plus 200% zoom and 320 CSS px reflow checks. These are fixture inputs, not finalized breakpoints. Avoid fixed height on evidence and forms. Browser smoke tests on Chromium first, additional engines only as supported and tested. No final visual mockup required before local slice.

## 4. Component behavior registry

| Primitive or pattern | Functional contract |
|---|---|
| AppShell / navigation | scoped nav, active page, account/project context, skip link, page title |
| DataTable / list | server filters/pagination, stable keys, empty vs no-match states, accessible headers, row links |
| StatusLabel | typed value + text + optional icon; unknown renders unknown, no generic green |
| Metric / CoverageSummary | explicit denominator, time range, units and scope; no sample data by default |
| EvidenceViewer | authorized image/metadata, caption, safe zoom, missing/expired state; no third-party embed |
| FilterBar | URL or local state for non-sensitive filters; reset; no sensitive values in URL |
| FormField | label, hint, error association, required state, validation message, keyboard behavior |
| ActionConfirm | consequence, target, authority, scope/budget where relevant; focus trap and return |
| AsyncAction | pending, success only on authoritative response, retry via same idempotency key, failure detail |
| ErrorState | safe summary and next action; correlation ID where allowed; no stack/secret |
| Timeline | ordered authoritative events, times and state transitions; no inferred history |
| ExportControl | format, approved revision, access/expiry warning, generated artifact or explicit failure |
| Pagination | cursor-based where API provides it; preserve filter; never fabricate total count |
| PlanUsage | effective period, units and authorized quota; distinct scheduled, requested and retry metrics |
| Notice / banner | scoped status (fixture, partial, paused, expired); persist while condition applies |

No drag-and-drop, rich text editor, charting library, custom motion or command palette required for initial slice. Prefer HTML summary/table to chart unless the chart answers an actual user question and accessible equivalent exists.

## 5. Interaction state matrix

Every data surface distinguishes initial/loading, populated, genuine empty, filtered no-match, partial/stale, permission denied, not available/expired, network/API error, and unsupported/deferred capability. Avoid showing a zero count before data arrives. On refresh retain last valid view only with stale label; never reuse cached tenant data after switch or logout. On mutation, disable duplicate submissions for UX while server enforces idempotency; show pending until confirmed. Conflict (stale revision) requires reload/review, no blind overwrite. Job acceptance is queued, not completed. No optimistic publish, revoke, authorization, quota, evidence approval or incident resolution. A failed export is not a downloaded file.

Use accessible status announcements for meaningful transitions, not every polling tick. Respect reduced-motion preferences, no autoplay or essential animation. Provide keyboard-accessible dialogs with focus restoration; never rely on toast alone for critical errors. Destructive action must identify affected record and consequences; revoke/stop should remain reachable promptly. Avoid confirmation fatigue for safe reversible filters.

## 6. Accessibility and security verification

Aim for WCAG 2.2 AA as a design target, not certification. Keyboard tab order, focus visibility, logical headings, programmatic names, contrast, zoom/reflow, error association, reduced motion, meaningful alternative text, table semantics and live regions tested on core journeys. Manual keyboard and screen-reader smoke checks complement automated tests; P28 controls actual gate. No required pointer-only gesture. For screenshot evidence provide written observed/expected and environment, not image-only facts.

Render allowlisted DTOs. No secret or internal fields hidden via CSS; they must be absent from payload. No raw website markup, source traces, private contact data, arbitrary URL or remote asset rendering. Artifact requests authorized independently; no sensitive data in persistent browser storage. Clear caches on auth/tenant change. Protect copy/export with the same policy. No client service keys or direct provider credentials. All status and errors tested with long strings, malicious markup, missing data, expiry and denied access.

## 7. Release split and design handoff

R1: temporary UI only where useful, fixture-safe with clear label. R2: verified public audit + demo preview/publish workflow, minimum customer-facing clarity, tested private grants and truthful offer before outreach. R3/R4: authorized pilot/recurring portal and report usability. Full aesthetic design, brand clearance, public landing page, premium motion and storytelling are dedicated founder-reviewed phase; can overlap once a working slice exists, do not block core coding. Before first external share, perform a focused usability and trust review even if full brand remains unfinished. Do not represent an unfinished fixture screen as production service.

Design handoff inputs to gather from actual implementation: route inventory, component inventory, screenshots of successful and failure states (sanitized fixture data), usability findings, typography/content density challenges and actual responsive behavior. Later decisions recorded in a separate visual/brand spec and token revision, not by overwriting domain behavior. Acceptance: change token set without API/domain edits; all keyboard and security tests still pass; fixture labels remain; founder explicitly reviews aesthetic choices. No design assets produced here.
