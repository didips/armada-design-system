# Token source report

Merged file: `tokens/armada-tokens.json`. Colors come from the live `tokens.css` files. Typography composites come from the website JSON. `theme-overrides.css` and `global.css` are not included.

The app's names are the stored names. The website has no `:root` block; it repeats every token, including stable primitives, inside both `[data-theme]` blocks. Where those repeated values match the app's `:root` value, they are stored once on `:root`.

## Counts

| Set | Count |
| --- | ---: |
| Unique names in the app `tokens.css` | 258 |
| Unique names in the website `tokens.css` | 260 |
| Same name in both | 232 |
| App only | 26 |
| Website only | 28 |
| Canonical tokens stored | 259 |
| Legacy aliases | 27 |
| Names represented (canonical + aliases) | 286 |

The 259 canonical tokens are the 258 app names plus the one website-only token that is not an alias, `--primitives-fontWeight-bold`. Of those 259, 232 are in both products, 26 are app-only, and 1 is website-only.

Layers: 75 tokens on `:root`, 184 in `[data-theme="dark"]`, 184 in `[data-theme="light"]`. Each theme layer is the app's 183 theme tokens plus `--primitives-fontWeight-bold`.

Of the 232 shared names, 210 match exactly. The other 22 are listed below. No shared name has two different raw color literals.

App-only names (26): `--semantic-color-surface-paper` (`#ffffff`, on `:root`), `--semantic-color-surface-table-body`, `--semantic-color-surface-table-emphasized`, and the 23 theme color names that the website still spells with the old primitive names (the alias targets below).

## Same name, different values

These are reference strings. Both values are stored (`values.app` and `values.website`). Neither was chosen.

For the 21 tokens below, dark and light use the same pair of strings. Each website `var()` points at a legacy alias of the app `var()`, and those two aliases hold the same value in that theme.

| Token | App | Website |
| --- | --- | --- |
| `--semantic-color-surface-bg` | `var(--semantic-color-neutral-0)` | `var(--primitives-color-neutral-0)` |
| `--semantic-color-surface-default` | `var(--semantic-color-neutral-50)` | `var(--primitives-color-neutral-50)` |
| `--semantic-color-surface-raised` | `var(--semantic-color-neutral-100)` | `var(--primitives-color-neutral-100)` |
| `--semantic-color-surface-hover` | `var(--semantic-color-neutral-100)` | `var(--primitives-color-neutral-100)` |
| `--semantic-color-text-primary` | `var(--semantic-color-ink-full)` | `var(--primitives-color-white-full)` |
| `--semantic-color-text-secondary` | `var(--semantic-color-ink-70)` | `var(--primitives-color-white-70)` |
| `--semantic-color-text-muted` | `var(--semantic-color-ink-mid)` | `var(--primitives-color-white-mid)` |
| `--semantic-color-text-dim` | `var(--semantic-color-ink-low)` | `var(--primitives-color-white-low)` |
| `--semantic-component-button-primary-bg-disabled` | `var(--semantic-color-neutral-100)` | `var(--primitives-color-neutral-100)` |
| `--semantic-component-button-primary-text-disabled` | `var(--semantic-color-neutral-400)` | `var(--primitives-color-neutral-400)` |
| `--semantic-component-button-secondary-bg-hover` | `var(--semantic-color-neutral-100)` | `var(--primitives-color-neutral-100)` |
| `--semantic-component-button-secondary-text` | `var(--semantic-color-ink-full)` | `var(--primitives-color-white-full)` |
| `--semantic-component-button-secondary-text-disabled` | `var(--semantic-color-neutral-400)` | `var(--primitives-color-neutral-400)` |
| `--semantic-component-button-ghost-bg-hover` | `var(--semantic-color-neutral-100)` | `var(--primitives-color-neutral-100)` |
| `--semantic-component-button-gradient-text-disabled` | `var(--semantic-color-neutral-400)` | `var(--primitives-color-neutral-400)` |
| `--semantic-component-button-ink-bg-disabled` | `var(--semantic-color-neutral-100)` | `var(--primitives-color-neutral-100)` |
| `--semantic-component-button-ink-text-disabled` | `var(--semantic-color-neutral-400)` | `var(--primitives-color-neutral-400)` |
| `--semantic-component-navbar-bg` | `var(--semantic-color-neutral-50)` | `var(--primitives-color-neutral-50)` |
| `--semantic-component-navitem-default-text` | `var(--semantic-color-ink-mid)` | `var(--primitives-color-white-mid)` |
| `--semantic-component-navitem-default-text-hover` | `var(--semantic-color-ink-full)` | `var(--primitives-color-white-full)` |
| `--semantic-component-navitem-active-text` | `var(--semantic-color-ink-full)` | `var(--primitives-color-white-full)` |

`--semantic-component-tag-label` is the 22nd, and it differs by theme:

| Theme | App | Website |
| --- | --- | --- |
| dark | `var(--semantic-color-ink-full)` | `var(--primitives-color-white-full)` |
| light | `#ffffff` | `#ffffff` |

Light matches, so only the dark value is stored as a pair. Dark `ink-full` and `white-full` are both `#ffffff`. Light `ink-full` / `white-full` is `#2e2323`, and both products still set the light tag label to the literal `#ffffff`. That literal was kept.

## Legacy aliases

27 website names. Each one was checked against its app target in both themes, and the values are equal. `--primitives-color-neutral-200` is not an alias: both products keep that name (`#2a2830` dark, `#e8e3e3` light).

| Website name | App name |
| --- | --- |
| `--primitives-color-neutral-0` | `--semantic-color-neutral-0` |
| `--primitives-color-neutral-50` | `--semantic-color-neutral-50` |
| `--primitives-color-neutral-100` | `--semantic-color-neutral-100` |
| `--primitives-color-neutral-300` | `--semantic-color-neutral-300` |
| `--primitives-color-neutral-400` | `--semantic-color-neutral-400` |
| `--primitives-color-neutral-500` | `--semantic-color-neutral-500` |
| `--primitives-color-neutral-600` | `--semantic-color-neutral-600` |
| `--primitives-color-neutral-700` | `--semantic-color-neutral-700` |
| `--primitives-color-neutral-800` | `--semantic-color-neutral-800` |
| `--primitives-color-gray-50` | `--semantic-color-gray-50` |
| `--primitives-color-gray-100` | `--semantic-color-gray-100` |
| `--primitives-color-gray-200` | `--semantic-color-gray-200` |
| `--primitives-color-gray-300` | `--semantic-color-gray-300` |
| `--primitives-color-gray-400` | `--semantic-color-gray-400` |
| `--primitives-color-gray-500` | `--semantic-color-gray-500` |
| `--primitives-color-gray-600` | `--semantic-color-gray-600` |
| `--primitives-color-gray-700` | `--semantic-color-gray-700` |
| `--primitives-color-gray-800` | `--semantic-color-gray-800` |
| `--primitives-color-white-low` | `--semantic-color-ink-low` |
| `--primitives-color-white-mid` | `--semantic-color-ink-mid` |
| `--primitives-color-white-high` | `--semantic-color-ink-high` |
| `--primitives-color-white-70` | `--semantic-color-ink-70` |
| `--primitives-color-white-full` | `--semantic-color-ink-full` |
| `--primitives-color-status-success` | `--semantic-color-status-success` |
| `--primitives-color-status-warning` | `--semantic-color-status-warning` |
| `--primitives-color-status-error` | `--semantic-color-status-error` |
| `--primitives-color-status-info` | `--semantic-color-status-info` |

The status targets already exist under those semantic names in both products. The neutral, gray, and ink targets exist only in the app.

## Typography

Copied from `armada-homepage/src/tokens/armada-tokens.json`: font primitives (`fontSize`, `fontWeight`, `fontFamily`, `lineHeight`, `letterSpacing`) and `semantic.typography`.

23 text variants. That is the website set, including `title`, `body`, and `detail`.

The app's `variants.ts` is missing `title`, `body`, and `detail` (20 variants). Its `typography.css` is not missing them. Both products' `typography.css` files contain the same 117 custom properties, with no value differences.

## Not sure

- `--semantic-component-tag-label` in light is the literal `#ffffff` in both products, while the light ink/white "full" token is `#2e2323`. Left as `#ffffff`.
- The website JSON's primitive colors match the dark CSS values only. Light values for neutral, gray, white, and status exist only in the CSS. `--primitives-color-white-70` is in the CSS and absent from the JSON. Color tokens in this file come from the CSS.
- JSON font families are `Charis SIL` and `Geist Mono`. The CSS values are `"Charis SIL"` and `"Geist Mono"`, quotes included. Both forms are kept, in the typography section and the CSS section respectively.
- JSON `fontWeight` stops at semibold (`600`). The website CSS also has `--primitives-fontWeight-bold: 700` in both themes. The app does not. It is stored from the CSS, in both theme layers, and was not added to the typography primitives. It was not moved onto `:root`.
- The JSON spacing scale has no step `11`. Both `tokens.css` files have `--primitives-spacing-11: 44px`. Stored from the CSS.
- `--semantic-spacing-site-title-to-body` (`* 0.5`) and `--semantic-spacing-site-body-to-cta` (`* 1.6`) are in both `typography.css` files and are not in the JSON. They are copied under `typography.inTypographyCssButNotInJson`.
- `semantic.typography.ui.label-tag` has `textCase: "UPPER"`. The website typography build script skips `textCase`, and neither `typography.css` emits it. It stays on the composite.
- `ui.heading-sm` line height in the JSON is `{spacing.6}`, not a line-height primitive. Copied as-is. The live CSS writes `var(--primitives-spacing-6)`.
