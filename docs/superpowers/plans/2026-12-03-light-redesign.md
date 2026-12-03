# Light Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the dark amber terminal look with an original light, airy design (big display headline with one accent word, floating pill nav, tilted photo card, numbered work cards, faint drifting dots), keeping all real content and features.

**Architecture:** Same React/Vite app and `portfolioData`. The look changes through design tokens in `index.css` plus restyled components. The bento panel grid goes away; sections stack full-width, each with its own internal layout. Terminal, command palette and toast stay dark by re-declaring the old tokens inside a `.dark-surface` scope.

**Tech Stack:** React, Vite, framer-motion, Vitest. Fonts: Bricolage Grotesque (display), Source Sans 3 (body), JetBrains Mono (labels, terminal).

**Spec:** Approved in chat on 2026-12-03 (no separate file). Reference site is another person's work with no license: take the style direction only, write all code and copy fresh, use none of its text, photos, projects, logo or palette values.

## Global Constraints

- Work on branch `light-redesign`. Never merge to `main` or push without the owner's approval after seeing screenshots.
- No horizontal overflow at 320px, 390px and 1440px widths (`document.documentElement.scrollWidth <= viewport width`).
- Grid minimums use `minmax(min(Npx, 100%), 1fr)` so nothing overflows at 320px.
- Real content only: one project (Build Sound Plugin), two roles, three skill tiers, learning lists, Formspree form. No invented projects, links or social accounts. Social links: GitHub `https://github.com/kabilan-srk` and mailto `kabilansrkk@gmail.com` only.
- Tokens (light): `--bg-primary #f6f8f7`, `--bg-secondary #ffffff`, `--bg-tertiary #e9efed`, `--text-primary #0d1412`, `--text-muted #4a5754`, `--text-faint #8a9693`, `--accent #096b66`, `--accent-2 #d9552b`, `--border #d9e2df`, `--status-live #16a34a`, `--status-plan #b45309`. New: `--font-display`, `--font-body`. `--font-mono` stays.
- Contrast >= 4.5 for `text-primary`, `text-muted`, `accent` on both `bg-primary` and `bg-secondary`.
- Motion: one orchestrated hero reveal only. `prefers-reduced-motion` respected: dots static, hero text visible (`.hero-line-1/2/3` stay in the reduced-motion block).
- Visible `:focus-visible` outline on every interactive element.
- Keep: terminal, Ctrl+K palette, live status strip, issue status badge, Formspree handler in `App.jsx`, section ids `home experience projects skills learning contact`, `lib/sections.js` aliases.
- The boot screen is no longer rendered. Do not delete `Boot.jsx` or `lib/bootGate.js`; ask the owner at the end.

## Review Focus

- Phone widths overflow horizontally (320px, 390px). Task 6 measures `scrollWidth` in both.
- Terminal, palette or toast unreadable on the light page. Task 1 applies `.dark-surface`; Task 6 screenshots the terminal open.
- Accent text low-contrast on the tinted featured work card. Task 1 tests accent on `bg-secondary` and `bg-tertiary`.
- Mobile menu can't be closed or traps keyboard focus. Task 2 closes on Escape, on link click and on outside click; checked in Task 6.
- Empty `projects` array crashes the work section. Task 4 renders nothing instead.

---

### Task 1: Tokens, fonts and dark scope

**Files:**
- Modify: `portfolio/src/index.css` (`:root` tokens, base styles, remove glow hover, add `.dark-surface`, `:focus-visible`)
- Modify: `portfolio/index.html` (font links)
- Modify: `portfolio/src/components/Terminal.jsx`, `CommandPalette.jsx` (root element gets `className="dark-surface"`), `portfolio/src/App.jsx` (toast gets the same class)
- Test: `portfolio/src/lib/__tests__/tokens.test.js`

**Interfaces:**
- Produces: CSS custom properties listed in Global Constraints; class `.dark-surface` that redeclares `--bg-primary #15171a`, `--bg-secondary #1a1c20`, `--bg-tertiary #22252a`, `--text-primary #f2ecde`, `--text-muted #8f8b80`, `--text-faint #4a4a46`, `--accent #ffb000`, `--border #2a2d33`, `--border-accent rgba(255,176,0,0.3)` and sets `background`/`color` from them.

- [ ] **Step 1: Update `tokens.test.js` to fail.** Replace the amber test with `uses the light palette` asserting the Global Constraints hex values for `bg-primary`, `bg-secondary`, `accent`. Change the contrast `it.each` to check `text-primary`, `text-muted`, `accent` against both `bg-primary` and `bg-secondary`. Add `accent has contrast >= 4.5 on bg-tertiary`. Add `defines a dark-surface scope` asserting `index.css` matches `/\.dark-surface\s*{[^}]*--bg-primary:\s*#15171a/`. Keep the no-hardcoded-red test.
- [ ] **Step 2: Run** `npx vitest run src/lib/__tests__/tokens.test.js` from `portfolio/`. Expected: FAIL.
- [ ] **Step 3: Implement** the token change, font links (`Bricolage Grotesque` 500 and 700, `Source Sans 3` 400, 600, 700 from Google Fonts), body font `var(--font-body)`, headings `var(--font-display)`, `.dark-surface`, and a 2px accent `:focus-visible` outline. Remove the amber `--accent-glow` hover lift from `.experience-card, .project-card, .skill-card`; replace with a border-color change only.
- [ ] **Step 4: Run** `npx vitest run`. Expected: all PASS. Run `npm run build`. Expected: succeeds.
- [ ] **Step 5: Commit** on branch `light-redesign`: `Switch to light design tokens`.

### Task 2: Single-column shell, floating nav, footer, status strip

**Files:**
- Modify: `portfolio/src/components/Dashboard.jsx`, `Navigation.jsx`, `Footer.jsx`, `StatusStrip.jsx`, `portfolio/src/App.jsx` (stop rendering `<Boot>`), `portfolio/src/index.css` (remove `.bento*`, `.panel`, `.span-*`, `.row-2` and their media rules; add `.page` container)

**Interfaces:**
- Consumes: tokens and `.dark-surface` (Task 1); `SECTIONS` from `lib/sections.js`.
- Produces: `Dashboard({ data, contactProps, onOpenTerminal })` renders, in order, `<Home/> <StatusStrip/> <Projects/> <Experience/> <Skills/> <LearningJourney/> <Contact/>` each inside `<div className="page">` (`max-width: 1120px; margin: 0 auto; padding: 0 1.25rem`). Sections no longer sit in panels.

- [ ] **Step 1: Implement** `Dashboard` as above and delete the bento CSS.
- [ ] **Step 2: Implement `Navigation`**: fixed top bar with two white pills with soft border and shadow, a logo pill left (wordmark `kabilan.srk`) and a links pill right (the six sections plus a terminal button). Active link comes from the existing `activeSection` prop. Keep `data-nav-item`. At <= 768px the links pill collapses to a menu button opening a dropdown pill; it closes on Escape, on link click and on outside click.
- [ ] **Step 3: Restyle `Footer` and `StatusStrip`** to the light tokens (rounded white strip, soft border). Content and links unchanged.
- [ ] **Step 4: Verify** `npx vitest run` passes and `npm run build` succeeds. `lib/__tests__/sections.test.js` must pass unchanged.
- [ ] **Step 5: Commit**: `Stack sections in a single column with floating nav`.

### Task 3: Hero and dot field

**Files:**
- Create: `portfolio/src/lib/dots.js`, `portfolio/src/components/DotField.jsx`
- Modify: `portfolio/src/components/Home.jsx`
- Test: `portfolio/src/lib/__tests__/dots.test.js`

**Interfaces:**
- Produces in `lib/dots.js`:
  - `createDots(count: number, width: number, height: number, random?: () => number): Dot[]` where `Dot = { x, y, vx, vy, r }`.
  - `stepDots(dots: Dot[], width: number, height: number): void` mutates positions; dots bounce inside `[0,width] x [0,height]`.
  - `linkPairs(dots: Dot[], maxDist: number): Array<[number, number]>` index pairs closer than `maxDist`.
- Produces `DotField({ reducedMotion?: boolean })`: absolutely positioned canvas, `aria-hidden`, `pointer-events: none`, ~28 dots, accent colour at low opacity, draws one static frame when `reducedMotion` is true, stops its animation frame loop on unmount.

- [ ] **Step 1: Write failing tests** in `dots.test.js`:
  - `createDots returns the requested count inside bounds` with a seeded `random`.
  - `stepDots keeps every dot inside bounds after 1000 steps`.
  - `linkPairs returns only pairs within maxDist` using three hand-placed dots, asserting `[[0,1]]`.
  - `linkPairs returns nothing for zero or one dot`.
- [ ] **Step 2: Run** `npx vitest run src/lib/__tests__/dots.test.js`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** `lib/dots.js`, then `DotField.jsx` using canvas and `requestAnimationFrame`.
- [ ] **Step 4: Rebuild `Home`**: left column has the mono label `Associate Site Reliability Engineer`, a huge display headline `Kabilan` over `SRK.` (second line in accent; both lines keep classes `hero-line-1` and `hero-line-2`), the intro line from `personal.intro`, `personal.subIntro` as a muted line, and buttons Resume (filled), Contact (outline), Terminal (text). Right column has a white photo card tilted `-2deg` with a mono label, the headshot, and a caption `Associate SRE at Kissflow`. `DotField` sits behind. One staggered fade-up on the hero lines only. Drop the scroll indicator and the old terminal-prompt header.
- [ ] **Step 5: Run** `npx vitest run` (all PASS, including `css.test.js`) and `npm run build`.
- [ ] **Step 6: Commit**: `Add light hero with drifting dot field`.

### Task 4: Work and experience

**Files:**
- Modify: `portfolio/src/components/Projects.jsx`, `Experience.jsx`

**Interfaces:**
- Consumes: `projects[]` fields `name, description, technologies, badge, liveLabel, liveUrl, githubUrl, statusSource`, and the existing `IssueMeta` and `StatusBadge` helpers inside `Projects.jsx`.

- [ ] **Step 1: Restyle `Projects`**: section heading `Selected work`. Each project is a numbered card (`01` in a small outlined square, category line `Open source · Jenkins plugin`), the first card tinted with `--accent-dim`, then title, description (max 65ch), tech chips, `IssueMeta`, and two buttons (live link, code link). Render the thumbnail only when `project.thumbnail` exists; otherwise no image block. Return `null` when `projects` is empty.
- [ ] **Step 2: Restyle `Experience`**: heading `Experience`. Vertical timeline with a dot per role, white cards, ACTIVE badge in normal flow above the role label (never absolutely positioned), bullets as before.
- [ ] **Step 3: Verify** `npx vitest run` and `npm run build` pass.
- [ ] **Step 4: Commit**: `Restyle work and experience`.

### Task 5: Skills, learning and contact

**Files:**
- Modify: `portfolio/src/components/Skills.jsx`, `LearningJourney.jsx`, `Contact.jsx`

- [ ] **Step 1: Restyle `Skills`**: heading `What I use`. Three groups from `skills.tiers`, each with a label and rounded pill chips; Daily pills filled with `--accent-dim` and accent border. Skip tiers with no items.
- [ ] **Step 2: Restyle `LearningJourney`**: two columns (`Learning now`, `Next`) using `minmax(min(260px, 100%), 1fr)`. Cards in a column do not stretch to leave gaps (`align-items: start`).
- [ ] **Step 3: Restyle `Contact`**: heading `Contact`. Form fields keep names, validation and status messages exactly; inputs become underline fields on white. Add a row with the GitHub and email links from Global Constraints. The submit handler in `App.jsx` is untouched.
- [ ] **Step 4: Verify** `npx vitest run` and `npm run build` pass.
- [ ] **Step 5: Commit**: `Restyle skills, learning and contact`.

### Task 6: Verification at three widths

**Files:** none changed unless a defect is found; fixes go in the owning component with a ledger note.

- [ ] **Step 1: Build and serve** with `npm run build` then `npx vite preview --port 4179`. Put an `m.html` iframe page in `dist/` (ignored by git) so each width is a true viewport: headless Chrome enforces a ~500px minimum window, so render the app inside iframes of width 320, 390 and 1440 and read `contentDocument.documentElement.scrollWidth` into `document.title`, then `--dump-dom`. Expected: each `scrollWidth <= iframe width`.
- [ ] **Step 2: Screenshot** the page at 1440, 390 and 320 (full height) and read them. Expected: no clipped text, no overlap, no large empty bands, accent text legible.
- [ ] **Step 3: Screenshot the terminal open** (`>_` button) and the Ctrl+K palette. Expected: both readable on the dark scope.
- [ ] **Step 4: Check the mobile menu** opens, closes on Escape and link click, at 390px.
- [ ] **Step 5: Run** `npx vitest run` and `npm run build`. Expected: PASS. Report screenshot paths and stop. Do not merge or push; ask the owner to approve, and ask whether to delete `Boot.jsx` and `lib/bootGate.js`.

---

## Self-review

- Spec coverage: tokens and fonts (T1), single-column shell, floating pill nav, footer, status strip (T2), hero with big headline, tilted photo card, dots (T3), numbered work cards and experience (T4), skills pills, learning, contact with real links (T5), width checks, terminal and palette legibility, branch-only (T6, Global Constraints). Shell, social accounts and copied content are explicitly excluded.
- Review Focus mapping: overflow (T6 step 1), dark surfaces (T1, T6 step 3), accent contrast on tints (T1 tests), mobile menu (T2 step 2, T6 step 4), empty projects (T4 step 1).
- Names consistent: `createDots`, `stepDots`, `linkPairs`, `DotField`, `.dark-surface`, `Dashboard({ data, contactProps, onOpenTerminal })`.
- Known gap: T2 to T5 have no unit tests for visual output; they are checked by build plus T6 measurements and screenshots.
