# Eskon Page Studio

An enterprise-grade Page Studio that supports content ingestion from Contentful, client-side draft editing via Redux, server-side role-based access control (RBAC), and semantic version (SemVer) release management.

---

## 1. Architecture Overview

Eskon Page Studio is built on Next.js (App Router) with a strict separation of concerns between raw content delivery (Contentful), client-side composition state (Redux Toolkit), and version serialization.

```mermaid
graph TD
    Contentful[Contentful API / Delivery & Preview] -->|Fetch Raw Payload| Adapter[Contentful Client Adapter]
    Adapter -->|Standard Page Schema| AppRouter[Next.js App Router]
    AppRouter -->|Hydrate Store| ReduxStore[Redux State Store]
    ReduxStore -->|Active Draft| Renderer[SectionRenderer]
    Renderer -->|Validates Schema| ZodRegistry[Zod sectionRegistry]
    ZodRegistry -->|Render HTML5| UI[WYSIWYG-lite Editor / Preview]
    UI -->|Publish Action| ServerAPI[Server Publish Endpoint]
    ServerAPI -->|SemVer Diff Logic| Snapshot[releases/slug/version.json]
```

---

## 2. Redux Slice Responsibilities

We manage the studio state using Redux Toolkit to provide instant real-time visual updates and reload-safety.

* **`draftPage` Slice (`src/store/draftPageSlice.ts`)**
  * **Responsibilities**: Manages the state of the active page layout, section composition, and properties.
  * **Key Reducers**: `addSection`, `removeSection`, `reorderSections`, `updateSectionProps`.
  * **Persistence**: Synchronizes with `localStorage` on any state update, making editing resilient to page reloads.

* **`ui` Slice (`src/store/uiSlice.ts`)**
  * **Responsibilities**: Manages sidebar toggles, UI messaging logs, and active simulation roles (`viewer`, `editor`, `publisher`).
  * **Persistence**: Setting a new role updates the `eskon_role` cookie, allowing the Next.js server-side middleware to intercept routes and API calls.

* **`publish` Slice (`src/store/publishSlice.ts`)**
  * **Responsibilities**: Tracks publication state (publishing flags, error handling logs) and keeps an inventory of historical releases.

---

## 3. Contentful Model & Adapter Explanation

* **Content Model**: A `Page` entry consists of metadata fields (`pageId`, `slug`, `title`) and an ordered references list `sections[]`. Each section matches a Contentful content type corresponding to `hero`, `featureGrid`, `testimonial`, or `cta`.
* **Adapter (`src/lib/contentful/contentfulClient.ts`)**: Maps the nested structures returned from Contentful queries into flat TypeScript shapes. It strips out API metadata details (`sys`, `fields`) so components remain decoupled from Contentful SDK classes.
* **Mock Fallback**: If `CONTENTFUL_SPACE_ID` or tokens are missing from the environment, the adapter transparently serves pages from a local database (`mockData.ts`), ensuring immediate usability.

---

## 4. Publish & SemVer Logic

The version increment is computed deterministically when a page is published:

| Level | Rule | Trigger Conditions |
| :--- | :--- | :--- |
| **None** | Identical layout and configurations | No new version produced (idempotent) |
| **Patch** | Optional text/prop change | Label adjustments, description shifts |
| **Minor** | Component additions / order modifications | Section additions, section reordering |
| **Major** | Component removals / type modifications | Deleting sections, changing types, dropping required properties |

Snapshots are written to `releases/<slug>/<version>.json` alongside a historical changelog index `history.json`.

---

## 5. Accessibility Approach (WCAG 2.2 AAA)

* **Keyboard Navigation**: Buttons, selectors, and section outlines are fully interactive via keyboard keys. Moving sections up and down is done using accessible buttons that do not require dragging.
* **Screen Reader Notifications**: Status changes are announced to screen readers using an `aria-live` polite zone.
* **Semantic Hierarchy**: Strict usage of standard structural headers (e.g., `h1` for titles, `h2` for cards, `dl` / `dt` for feature definitions).
* **Focus States**: High-contrast, custom borders (`focus-visible:ring-4 focus-visible:ring-indigo-500`) to guarantee focus points are distinct.

---

## 6. How to Run & Verify

### Install Dependencies
Run this in the root folder to install packages:
```bash
npm install
```

### Start Development Server
```bash
npm run dev
```

### Run Unit Tests
```bash
npx jest
```

### Run Playwright E2E & Axe Accessibility Checks
```bash
npx playwright test
```
This generates the `a11y-report.json` auditing logs.
