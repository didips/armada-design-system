# Parity report

`npm run check:parity` rebuilds `dist/`, then resolves every custom property in `tokens.css` and `typography.css` (that load order) to its final value for `dark` and `light`. `var()` chains are followed. Whitespace is collapsed and hex is lowercased. Nothing else is rewritten. `theme-overrides.css` is not included.

A missing variable is one the product defines for that theme and `dist` does not. A difference is a shared name whose resolved value does not match. Extra names exist only in `dist`. They are allowed.

`dist/typography.css` matches `armada-homepage/src/styles/typography.css` byte for byte. `tokens/armada-tokens.json` was not changed.

## Results

| Product | Theme | Missing | Different | Extra | Live variables | Dist variables |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Website (`armada-homepage`) | dark | 0 | 0 | 26 | 375 | 401 |
| Website (`armada-homepage`) | light | 0 | 0 | 26 | 375 | 401 |
| App (`armada-interface`) | dark | 0 | 0 | 28 | 373 | 401 |
| App (`armada-interface`) | light | 0 | 0 | 28 | 373 | 401 |

No missing names. No differing values.

## Extra variables

These are names the other product uses. Final values for the names both products define still match.

Website, both themes (26). The app's renamed theme colors, plus three app-only surfaces:

- `--semantic-color-gray-50`, `--semantic-color-gray-100`, `--semantic-color-gray-200`, `--semantic-color-gray-300`, `--semantic-color-gray-400`, `--semantic-color-gray-500`, `--semantic-color-gray-600`, `--semantic-color-gray-700`, `--semantic-color-gray-800`
- `--semantic-color-ink-low`, `--semantic-color-ink-mid`, `--semantic-color-ink-high`, `--semantic-color-ink-70`, `--semantic-color-ink-full`
- `--semantic-color-neutral-0`, `--semantic-color-neutral-50`, `--semantic-color-neutral-100`, `--semantic-color-neutral-300`, `--semantic-color-neutral-400`, `--semantic-color-neutral-500`, `--semantic-color-neutral-600`, `--semantic-color-neutral-700`, `--semantic-color-neutral-800`
- `--semantic-color-surface-paper`, `--semantic-color-surface-table-body`, `--semantic-color-surface-table-emphasized`

App, both themes (28). The website legacy aliases, plus the website-only weight:

- `--primitives-color-neutral-0`, `--primitives-color-neutral-50`, `--primitives-color-neutral-100`, `--primitives-color-neutral-300`, `--primitives-color-neutral-400`, `--primitives-color-neutral-500`, `--primitives-color-neutral-600`, `--primitives-color-neutral-700`, `--primitives-color-neutral-800`
- `--primitives-color-gray-50`, `--primitives-color-gray-100`, `--primitives-color-gray-200`, `--primitives-color-gray-300`, `--primitives-color-gray-400`, `--primitives-color-gray-500`, `--primitives-color-gray-600`, `--primitives-color-gray-700`, `--primitives-color-gray-800`
- `--primitives-color-white-low`, `--primitives-color-white-mid`, `--primitives-color-white-high`, `--primitives-color-white-70`, `--primitives-color-white-full`
- `--primitives-color-status-success`, `--primitives-color-status-warning`, `--primitives-color-status-error`, `--primitives-color-status-info`
- `--primitives-fontWeight-bold`
