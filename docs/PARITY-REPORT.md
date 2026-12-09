# Parity report

`npm run check:parity` rebuilds `dist/`, then resolves every custom property in `tokens.css` and `typography.css` (that load order) for `dark` and `light`. `var()` chains are followed, including fallbacks with nested parentheses. Whitespace is collapsed and hex is lowercased. Nothing else is rewritten.

`theme-overrides.css` is excluded on purpose. The package replaces only `tokens.css` and `typography.css`. Each product keeps loading its own `theme-overrides.css` after those files.

Rules inside `@media` are compared separately, per media query and per theme. Neither product's `tokens.css` or `typography.css` contains an `@media` rule, and neither does `dist`, so each theme has only the base context (`media-queries=0`).

A value that still contains `var()` after resolution is a failure, even when both sides show the same text. That did not happen here.

A missing variable is one the product defines for that theme and `dist` does not. A difference is a shared name whose resolved value does not match. Extra names exist only in `dist`. They are allowed.

`dist/typography.css` matches `armada-homepage/src/styles/typography.css` byte for byte. `tokens/armada-tokens.json` was not changed.

## Results

| Product | Theme | Context | Missing | Different | Unresolved | Extra | Live variables | Dist variables |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Website (`armada-homepage`) | dark | base | 0 | 0 | 0 | 26 | 375 | 401 |
| Website (`armada-homepage`) | light | base | 0 | 0 | 0 | 26 | 375 | 401 |
| App (`armada-interface`) | dark | base | 0 | 0 | 0 | 28 | 373 | 401 |
| App (`armada-interface`) | light | base | 0 | 0 | 0 | 28 | 373 | 401 |

No missing names. No differing values. No unresolved `var()`. No media-query contexts.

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
