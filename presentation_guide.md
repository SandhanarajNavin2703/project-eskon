# Eshkon Page Studio - Project Write-Up & Presentation Guide

This document serves as the project report (Part 3) and the presentation guide/script for the screen recording (Part 4).

---

## Part 1: Project Write-up (Report)

### 1. Problem Framing
Modern content teams need the speed of a WYSIWYG landing page editor but must preserve schema validity and deployment governance. The **Eshkon Page Studio** addresses this by bridging schema validation, state hydration, and publication safety. We enforce:
* **Strict Schema Compliance**: Every component layout is structurally validated before it is rendered or versions are incremented.
* **Granular Role Enforcement**: Permissions boundaries are enforced natively at the edge to keep draft editors isolated from unauthorized roles.
* **Deterministic Versions**: Releases are incremented dynamically using semantic differences (SemVer) calculated purely on page layout structures.

### 2. Architecture Overview
The application is built on Next.js 16 (App Router) and structured with decoupled layers to enforce separation of concerns:
```mermaid
graph TD
  A[Next.js App / Pages] --> B[Redux State Manager]
  B --> C[Section Registry]
  C --> D[Zod Validation Layer]
  A --> E[Next.js Proxy Router]
  E --> F[Contentful Adapter]
  E --> G[SemVer Bump & Diff Engine]
  G --> H[File Snapshot Store]
```
* **Routing & Authentication**: Next.js `proxy.ts` performs Edge-based authorization checks using the user's `eshkon_role` cookie.
* **Components Registry**: The components registry maps raw JSON structures into typed presentation cards.
* **Data Flow**: Pages are hydrated from Contentful (or mock fallbacks) and edited locally using Redux, saving drafts automatically.

### 3. Key Decisions & Trade-offs
* **Cookie-Based Sandboxing vs. Full Auth Server**: We chose simulated cookie roles (`eshkon_role`) set via an interactive login/toggle system. This removes authentication network overhead and lets reviewers test all profiles (Viewer, Editor, Publisher) instantly.
* **JSON File Snapshots vs. SQL Database**: Snapshots are saved as physical JSON version files (`releases/<slug>/<version>.json`). This aligns perfectly with static site generation (SSG) targets, enabling instant Rollbacks and Git-friendly state logs without DB setups.
* **Tailwind + Sass Modules**: Presentational modules use Sass Modules (`.module.scss`) to encapsulate structural CSS, keeping layout styling modular and isolated, while Tailwind styles the workspace frames.

### 4. Redux Slice Responsibilities
* **`draftPageSlice`**: Manages the local workspace draft. Listens to section additions, removals, reordering, and prop modifications. Synchronizes state to `localStorage` for crash durability.
* **`uiSlice`**: Manages the visual state of the workspace, including role permissions, alerts, error indicators, and active highlighted sections.
* **`publishSlice`**: Coordinates async publish requests. Tracks loading states, error responses, pending differences, and version histories.

### 5. Contentful Model and Adapter
* **Entry Schema**: The Contentful model defines page slugs, titles, and reference blocks.
* **Ingestion Adapter**: `mapEntryToPage.ts` converts the nested JSON payload into a flat structure matching `PageDefinition`. If keys are missing or invalid, it validates properties against the Zod schema, resolving omissions cleanly or outputting boundaries gracefully.

### 6. Publish and SemVer Logic
* **`diffPages()` (Pure Diffing)**: Compares layout states:
  * **Major Bump**: Section removals, section type updates, or removing a required property.
  * **Minor Bump**: Section additions or section reordering.
  * **Patch Bump**: Non-breaking updates to section properties.
* **`bumpVersion()`**: Takes the current version string and applies the highest change type determined by the diff engine to bump SemVer dynamically (e.g. `1.2.3` -> `2.0.0` for Major).

### 7. Accessibility (A11y) Approach
* **Keyboard Navigation**: Interactive elements have high-contrast focus rings (`focus-visible`).
* **Semantic HTML**: Pages use `<main>`, `<section>`, and `<figure>` tags with descriptive ARIA roles.
* **Verification**: Integrated Playwright E2E testing with `@axe-core/playwright` to run accessibility assertions automatically in our CI pipeline.

### 8. Assumptions & Limitations
* **Local Workspace**: JSON snapshot releases are saved locally on the server filesystem.
* **Static Assets**: We assume images are served from static paths or remote CDN URLs.

---

## Part 2: Screen Recording Guide (5–10 Minutes Script)

### Step 1: Approach Overview (1 Minute)
* **What to say**: *"Welcome to the Eshkon Page Studio demo. Today, I'll walk you through our landing page builder built on Next.js 16, Redux Toolkit, Sass Modules, and server-side RBAC guards. Our core focus was building an editor that is highly accessible, schema-safe, and publishes releases using automated SemVer calculations."*
* **What to show**: Open the Home Page `http://localhost:3000/`. Highlight the clean design of the role selection screen.

### Step 2: Role-Based Access Control (2 Minutes)
* **What to say**: *"Let's test our security policies. The app uses Next.js proxy rules to block unauthorized roles. I'll sign in under the Viewer Profile."*
* **What to show**:
  1. Select **Viewer Profile** and click **Authenticate & Enter**.
  2. The page routes to `/preview/home?rbac_denied=true` and displays the red warning banner.
  3. Click **Enter Studio Editor** at the top right. Show how the proxy immediately redirects you back with the Access Denied message.
  4. Click **Switch Profile** on the red banner to return home.

### Step 3: Studio Editor & Redux State (3 Minutes)
* **What to say**: *"Now, let's sign in as an Editor to access the workspace."*
* **What to show**:
  1. Select **Editor Profile** and click **Authenticate & Enter**.
  2. Explain the workspace layout: the sidebar controls on the left, and the live preview iframe on the right.
  3. **Edit a section**: Click on the Hero section in the preview. Edit the title text in the sidebar. Show how it updates the live preview instantly.
  4. **Reorder sections**: Drag and drop features in the list, or use the move buttons.
  5. **Auto-save**: Refresh the browser page to demonstrate that your changes are preserved in `localStorage`.
  6. **Publish Block**: Click the **Publish** button. Show that editors are blocked from publishing, displaying an authorization alert.

### Step 4: Publish Flow and SemVer Logic (3 Minutes)
* **What to say**: *"Finally, let's log in as a Publisher to approve and version our release."*
  * **Publish Flow**:
    1. Change the role toggle in the header to **Publisher**.
    2. Click **Publish Page**.
    3. Point out the **Pending Changes Diff Dialog**: It displays a color-coded changelog identifying the updates (e.g. *"Section [sec-hero-1] prop 'title' changed"*).
    4. Point out the version bump: it calculates that a **Patch** change occurred, bumping the version from `0.0.0` to `0.0.1`.
    5. Click **Confirm & Publish**. Show the success message and version update.
    6. Show the release history logs at the bottom of the sidebar.

### Step 5: Code Walkthrough (2 Minutes)
* **What to say**: *"Let's take a quick look at the codebase under the hood to see how these layers are integrated."*
* **What to show**:
  1. **Zod Schema (`src/lib/schema/pageSchema.ts`)**: Show the discriminated union schema that validates incoming JSON structures for all section types.
  2. **Central Registry (`src/lib/registry/sectionRegistry.ts`)**: Show the single source of truth mapping component keys to React presentation components, and where our `Section` and `PageDefinition` interfaces are declared.
  3. **Sass Modules**: Show how we migrated layout styling from Tailwind utility classes to `.module.scss` files for CSS modularity.
  4. **SemVer Diff & Bump Logic (`src/lib/semver/`)**: Highlight `diff.ts` and `bump.ts`. Emphasize that these are pure, framework-agnostic functions, making them robust and highly testable.
  5. **Next.js Proxy (`src/proxy.ts`)**: Show the Edge-based authentication proxy that acts as a gatekeeper, verifying the `eshkon_role` cookie before serving routes or publish endpoints.
