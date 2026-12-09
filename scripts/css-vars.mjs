/** Parse custom properties and resolve var() chains. Whitespace and hex case are normalized only at compare time. */

export function parseRules(css) {
  const stripped = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const rules = []
  const re = /([^{]+)\{([^}]*)\}/g
  let match
  while ((match = re.exec(stripped))) {
    const selector = match[1].replace(/\s+/g, " ").trim()
    if (!selector || selector.startsWith("@")) continue
    const decls = []
    for (const decl of match[2].matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;]+);/g)) {
      decls.push([decl[1], decl[2].trim()])
    }
    if (decls.length) rules.push({ selector, decls })
  }
  return rules
}

export function selectorApplies(selector, theme) {
  return selector.split(",").some((part) => {
    const piece = part.trim()
    return piece === ":root" || piece === `[data-theme="${theme}"]` || piece === `[data-theme='${theme}']`
  })
}

/** Later declarations win, across files in the order given. */
export function collectApplicable(cssList, theme) {
  const vars = new Map()
  for (const css of cssList) {
    for (const rule of parseRules(css)) {
      if (!selectorApplies(rule.selector, theme)) continue
      for (const [name, value] of rule.decls) vars.set(name, value)
    }
  }
  return vars
}

export function resolveValue(value, vars, stack = new Set()) {
  return value.replace(/var\(\s*(--[A-Za-z0-9_-]+)\s*(?:,\s*([^)]*))?\)/g, (match, name, fallback) => {
    if (stack.has(name)) return match
    if (!vars.has(name)) {
      if (fallback === undefined) return match
      return resolveValue(fallback.trim(), vars, stack)
    }
    const next = new Set(stack)
    next.add(name)
    return resolveValue(vars.get(name), vars, next)
  })
}

export function normalize(value) {
  return value
    .replace(/#([0-9a-fA-F]+)/g, (_, hex) => `#${hex.toLowerCase()}`)
    .replace(/\s+/g, " ")
    .trim()
}
