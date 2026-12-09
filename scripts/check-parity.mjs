/**
 * Compare dist/tokens.css and dist/typography.css with each product's copies.
 *
 * theme-overrides.css is excluded on purpose. This package replaces only
 * tokens.css and typography.css. Each product keeps loading its own
 * theme-overrides.css after those two files, so overrides are outside this check.
 *
 * Rules inside @media are compared on their own, per media query and per theme.
 * A value that still contains var() after resolution is a failure, even when
 * both sides show the same text. A fallback with nested parentheses is part of
 * that resolution.
 */
import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
import { normalize } from "./css-vars.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")

function selectorApplies(selector, theme) {
  return selector.split(",").some((part) => {
    const piece = part.trim()
    return piece === ":root" || piece === `[data-theme="${theme}"]` || piece === `[data-theme='${theme}']`
  })
}

function parseDecls(body) {
  const decls = []
  for (const decl of body.matchAll(/(--[A-Za-z0-9_-]+)\s*:\s*([^;]+);/g)) {
    decls.push([decl[1], decl[2].trim()])
  }
  return decls
}

function matchingClose(css, openIndex) {
  let depth = 0
  for (let i = openIndex; i < css.length; i++) {
    if (css[i] === "{") depth++
    else if (css[i] === "}") {
      depth--
      if (depth === 0) return i
    }
  }
  throw new Error("Unbalanced braces in CSS")
}

/** @returns {Map<string, {selector: string, decls: [string, string][]}[]>} media query ("" = base) → rules */
export function parseStylesheet(css) {
  const src = css.replace(/\/\*[\s\S]*?\*\//g, "")
  const contexts = new Map()

  function add(media, rule) {
    const key = media ?? ""
    if (!contexts.has(key)) contexts.set(key, [])
    contexts.get(key).push(rule)
  }

  function walk(from, to, media) {
    let i = from
    while (i < to) {
      while (i < to && /\s/.test(src[i])) i++
      if (i >= to) break

      if (src.startsWith("@media", i) && (i + 6 >= src.length || /[\s(]/.test(src[i + 6] ?? " "))) {
        const open = src.indexOf("{", i)
        if (open === -1 || open >= to) break
        const prelude = src.slice(i, open).replace(/\s+/g, " ").trim()
        const close = matchingClose(src, open)
        walk(open + 1, close, prelude)
        i = close + 1
        continue
      }

      if (src[i] === "@") {
        const open = src.indexOf("{", i)
        const semi = src.indexOf(";", i)
        if (open !== -1 && open < to && (semi === -1 || open < semi)) {
          i = matchingClose(src, open) + 1
        } else if (semi !== -1 && semi < to) {
          i = semi + 1
        } else {
          break
        }
        continue
      }

      const open = src.indexOf("{", i)
      if (open === -1 || open >= to) break
      const selector = src.slice(i, open).replace(/\s+/g, " ").trim()
      const close = matchingClose(src, open)
      const body = src.slice(open + 1, close)
      if (body.includes("{")) walk(open + 1, close, media)
      else if (selector) {
        const decls = parseDecls(body)
        if (decls.length) add(media, { selector, decls })
      }
      i = close + 1
    }
  }

  walk(0, src.length, null)
  return contexts
}

function mergeContexts(cssList) {
  const merged = new Map()
  for (const css of cssList) {
    for (const [media, rules] of parseStylesheet(css)) {
      if (!merged.has(media)) merged.set(media, [])
      merged.get(media).push(...rules)
    }
  }
  return merged
}

function applicable(rules, theme) {
  const vars = new Map()
  for (const rule of rules) {
    if (!selectorApplies(rule.selector, theme)) continue
    for (const [name, value] of rule.decls) vars.set(name, value)
  }
  return vars
}

/** Read one var() call starting at `start`, including a fallback with nested parentheses. */
export function readVar(value, start) {
  if (!value.startsWith("var(", start)) return null
  let i = start + 4
  while (i < value.length && /\s/.test(value[i])) i++
  if (!value.startsWith("--", i)) return null
  const nameStart = i
  i += 2
  while (i < value.length && /[A-Za-z0-9_-]/.test(value[i])) i++
  const name = value.slice(nameStart, i)
  while (i < value.length && /\s/.test(value[i])) i++

  let fallback = null
  if (value[i] === ",") {
    i++
    const fallbackStart = i
    let depth = 1
    while (i < value.length && depth > 0) {
      if (value[i] === "(") depth++
      else if (value[i] === ")") {
        depth--
        if (depth === 0) break
      }
      i++
    }
    if (depth !== 0) return null
    fallback = value.slice(fallbackStart, i).trim()
  } else if (value[i] !== ")") {
    return null
  }

  return { name, fallback, end: i + 1 }
}

export function resolveValue(value, vars, stack = new Set()) {
  let result = ""
  let i = 0
  while (i < value.length) {
    if (value.startsWith("var(", i)) {
      const call = readVar(value, i)
      if (!call) {
        result += value[i]
        i++
        continue
      }
      if (stack.has(call.name)) {
        result += value.slice(i, call.end)
      } else if (vars.has(call.name)) {
        const next = new Set(stack)
        next.add(call.name)
        result += resolveValue(vars.get(call.name), vars, next)
      } else if (call.fallback != null) {
        result += resolveValue(call.fallback, vars, stack)
      } else {
        result += value.slice(i, call.end)
      }
      i = call.end
      continue
    }
    result += value[i]
    i++
  }
  return result
}

function stillHasVar(value) {
  return /var\s*\(/.test(value)
}

function resolvedMap(rules, theme) {
  const vars = applicable(rules, theme)
  const resolved = new Map()
  for (const [name, value] of vars) resolved.set(name, normalize(resolveValue(value, vars)))
  return resolved
}

function compare(live, dist) {
  const missing = []
  const different = []
  const unresolved = []

  for (const [name, liveValue] of live) {
    const liveBad = stillHasVar(liveValue)
    if (!dist.has(name)) {
      missing.push(name)
      if (liveBad) unresolved.push({ name, side: "live", live: liveValue })
      continue
    }
    const distValue = dist.get(name)
    const distBad = stillHasVar(distValue)
    if (liveBad || distBad) {
      unresolved.push({ name, live: liveValue, dist: distValue })
      if (liveValue !== distValue) different.push({ name, live: liveValue, dist: distValue })
      continue
    }
    if (liveValue !== distValue) different.push({ name, live: liveValue, dist: distValue })
  }

  for (const [name, distValue] of dist) {
    if (!live.has(name) && stillHasVar(distValue)) unresolved.push({ name, side: "dist", dist: distValue })
  }

  const extra = [...dist.keys()].filter((name) => !live.has(name)).sort()
  return { missing, different, unresolved, extra, liveCount: live.size, distCount: dist.size }
}

function main() {
  const build = spawnSync(process.execPath, [join(root, "scripts/build.mjs")], { cwd: root, stdio: "inherit" })
  if (build.status !== 0) process.exit(build.status ?? 1)

  const products = {
    website: {
      label: "Website (armada-homepage)",
      files: [
        join(root, "../armada-homepage/src/styles/tokens.css"),
        join(root, "../armada-homepage/src/styles/typography.css"),
      ],
    },
    app: {
      label: "App (armada-interface)",
      files: [
        join(root, "../armada-interface/src/design/styles/tokens.css"),
        join(root, "../armada-interface/src/design/styles/typography.css"),
      ],
    },
  }

  const distFiles = [join(root, "dist/tokens.css"), join(root, "dist/typography.css")].map((path) =>
    readFileSync(path, "utf8"),
  )
  const distContexts = mergeContexts(distFiles)
  let failed = false

  for (const product of Object.values(products)) {
    const cssList = product.files.map((path) => readFileSync(path, "utf8"))
    const liveContexts = mergeContexts(cssList)
    const mediaKeys = [...new Set([...liveContexts.keys(), ...distContexts.keys()])]
      .filter((key) => key !== "")
      .sort()

    for (const theme of ["dark", "light"]) {
      const contexts = ["", ...mediaKeys]
      for (const media of contexts) {
        const label = media === "" ? "base" : media
        const result = compare(
          resolvedMap(liveContexts.get(media) ?? [], theme),
          resolvedMap(distContexts.get(media) ?? [], theme),
        )
        if (result.missing.length || result.different.length || result.unresolved.length) failed = true
        console.log(
          `${product.label} ${theme} [${label}]: missing=${result.missing.length} different=${result.different.length} unresolved=${result.unresolved.length} extra=${result.extra.length} live=${result.liveCount} dist=${result.distCount}`,
        )
        for (const name of result.missing) console.log(`  missing ${name}`)
        for (const row of result.different) console.log(`  diff ${row.name}\n    live ${row.live}\n    dist ${row.dist}`)
        for (const row of result.unresolved) {
          console.log(`  unresolved ${row.name}\n    live ${row.live ?? ""}\n    dist ${row.dist ?? ""}`)
        }
        for (const name of result.extra) console.log(`  extra ${name}`)
      }
      if (mediaKeys.length === 0) console.log(`${product.label} ${theme}: media-queries=0`)
    }
  }

  process.exit(failed ? 1 : 0)
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main()
