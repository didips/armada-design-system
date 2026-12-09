# Decisions

## 2026-12-09 — Scaffold

Package name is `@armada/design-system`. Repo folder and GitHub repo are `armada-design-system`, created on the personal account `didips` (not `ship-armada`). No `prepare` script. `files` is `["dist"]`. `exports` is an empty placeholder until generated files exist.

Review of `armada-homepage`, `armada-interface`, and `armada-poc` (read only) before this scaffold:

1. **One `tokens.css` is not a drop-in for both live products.** The website (`src/styles/tokens.css`) and crowdfund `@armada/ui` put every variable under `[data-theme="dark"]` and `[data-theme="light"]`. The app (`src/design/styles/tokens.css`) puts stable primitives on `:root` and renames the theme-changing ones: `--primitives-color-white-*`, `--primitives-color-neutral-*`, and `--primitives-color-gray-*` became `--semantic-color-ink-*`, `--semantic-color-neutral-*`, and `--semantic-color-gray-*`. Resolved colors still match. Website components still use the old primitive names. The generator should emit both names so neither product's component CSS has to change.

2. **`theme-overrides.css` and `global.css` stay in each product.** Overrides already differ in about 10 declarations (frost pigment, segment, raised hover/pressed). Website `global.css` paints the body with token variables and loads first. App `global.css` hardcodes `#0e0d0f`, `#ffffff`, and Geist, and loads last, after Tailwind.

3. **Install the way `@armada/sdk` is installed, without a `prepare` build.** `armada-interface` pins `github:ship-armada/armada-sdk#c135af53cecbf8f4218f1f6c5dbb913a20916253`. The lockfile resolves that to `git+ssh://git@github.com/ship-armada/armada-sdk.git#c135af53…`. The SDK points `main`, `exports`, and `files` at `dist/`, gitignores `dist/`, and `prepare` runs `npm run build`. This package commits generated CSS and JS instead, and does not run `prepare`.

4. **Token load order to preserve when products swap files.** Website entries (`src/main-*.tsx`): `global.css` (imports `fonts.css`), `tokens.css`, `typography.css`, `theme-overrides.css`. `main-systemdocs.tsx` inserts `mobileLayout.css` between tokens and typography. `index.html` sets `data-theme="light"` before stylesheets. App (`src/main.tsx` → `src/index.css`): Tailwind, `src/design/styles/tokens.css`, `typography.css`, `theme-overrides.css`, `global.css`. The Tailwind `@theme` block that maps utilities to `--semantic-color-*` stays in the app. `index.html` sets `data-theme="light"` and a script restores the saved theme. Crowdfund `@armada/ui` `tokens.css` matches the website shape and ends with `@import "./typography.css"`.

5. **Do not reuse the name `@armada/ui`.** That is the private workspace package in `armada-poc/packages/ui`, and the app's vendored components in `src/design` are still described as that package. `@armada/design-system` is unused. A `github:` dependency uses the `package.json` name as the import path, so the scope works without publishing to npm.

6. **Install risks for the later product PRs.** Pin a full commit SHA, not a branch. The `github:` shorthand writes a `git+ssh://` URL into the lockfile; website CI is a plain `npm ci` and Vercel has no SSH setup, so pin the public repo with `git+https://github.com/<owner>/armada-design-system.git#<sha>`. Transfer to `ship-armada` before those PRs, because the owner is part of the URL. Add an `exports` map for the CSS files before products import them; Vite will not import a file that `exports` hides.

7. **The JSON is not the color source today.** Only typography is generated. Website `npm run tokens:typography` reads `src/tokens/armada-tokens.json` and writes `typography.css` plus `src/typography/variants.ts`. `tokens.css` is hand-edited. The app has no JSON and no generator. `variants.ts` differs: the website union includes `title`, `body`, and `detail`, and the app's does not. `Text` imports it in both. The generator has to keep those website variants, and this package has to ship a `variants` module or each app keeps its own file.

## 2026-12-09 — Generator

`npm run build` is a custom Node script, `scripts/build.mjs`, with no dependencies. Style Dictionary and `@tokens-studio/sd-transforms` are not used. The live output is not a standard token build: stable primitives sit on `:root`, theme values sit on `[data-theme]`, legacy names are `var()` aliases of the app names, and `typography.css` is the website `build-typography.mjs` output (composite classes, `calc(var(--primitives-fontSize-*) * 1px)`, the site stack, and the hardcoded 0.5 and 1.6 spacing ratios). Matching that file matters more than the tool. `dist/typography.css` is byte-identical to the website's `src/styles/typography.css`.

There is still no `prepare` script. `dist/` is committed. `exports` points at `dist/tokens.css`, `dist/typography.css`, `dist/variants.js` (types in `dist/variants.d.ts`), and `dist/tokens.js`.

When a token stores both an app reference and a website reference, the generator emits the app reference. The website reference is also emitted as a legacy alias, so the resolved value is the same. `tokens/armada-tokens.json` is not edited to satisfy the parity check.

`tokens.css` keeps font-size primitives as unitless numbers. `tokens.js` follows every `var()` per theme and rewrites `calc(<number> * 1px)` to `<number>px`. Other resolved values stay as authored after substitution.

`npm run check:parity` rebuilds, then resolves `tokens.css` plus `typography.css` for dark and light against the website and the app. Comparison normalizes whitespace and hex case only. Extra variables in `dist` are counted and are not failures.

`theme-overrides.css` stays out of the parity check on purpose: the package replaces only `tokens.css` and `typography.css`, and each product keeps loading its own overrides after them.
