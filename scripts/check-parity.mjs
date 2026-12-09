import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { fileURLToPath } from "node:url"
import { collectApplicable, normalize, resolveValue } from "./css-vars.mjs"

const root = join(dirname(fileURLToPath(import.meta.url)), "..")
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

const distFiles = [join(root, "dist/tokens.css"), join(root, "dist/typography.css")].map((path) => readFileSync(path, "utf8"))

function resolvedMap(cssList, theme) {
  const vars = collectApplicable(cssList, theme)
  const resolved = new Map()
  for (const [name, value] of vars) resolved.set(name, normalize(resolveValue(value, vars)))
  return resolved
}

let failed = false

for (const [id, product] of Object.entries(products)) {
  const cssList = product.files.map((path) => readFileSync(path, "utf8"))
  for (const theme of ["dark", "light"]) {
    const live = resolvedMap(cssList, theme)
    const dist = resolvedMap(distFiles, theme)
    const missing = []
    const different = []
    for (const [name, value] of live) {
      if (!dist.has(name)) missing.push(name)
      else if (dist.get(name) !== value) different.push({ name, live: value, dist: dist.get(name) })
    }
    const extra = [...dist.keys()].filter((name) => !live.has(name)).sort()
    if (missing.length || different.length) failed = true
    console.log(
      `${product.label} ${theme}: missing=${missing.length} different=${different.length} extra=${extra.length} live=${live.size} dist=${dist.size}`,
    )
    for (const name of missing) console.log(`  missing ${name}`)
    for (const row of different) console.log(`  diff ${row.name}\n    live ${row.live}\n    dist ${row.dist}`)
    for (const name of extra) console.log(`  extra ${name}`)
  }
}

process.exit(failed ? 1 : 0)
