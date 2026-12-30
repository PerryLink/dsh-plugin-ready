import fs from 'node:fs'
import path from 'node:path'
import { spawnSync } from 'node:child_process'

const VERSION = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version
const SEMVER = /^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/

export function usage() {
  return `dsh-ready ${VERSION} — static preflight for a DSH plugin package

Usage:
  dsh-ready [<dir>] [--json] [--out <file>] [--strict] [--host]

Options:
  --json        machine-readable report
  --out <file>  write the JSON report to a file
  --strict      treat warnings as failures
  --host        also run dsh-clinic X (host contract; not C3)
  -h, --help    show this help
  -v, --version show the version

This checks the static ENTRY surface only. It does not install the plugin,
start a host, measure performance, audit security, or certify anything.
C3 host evidence must come from a real host install (for example test-drive)
and be fed to entry-validate --host-evidence.
`
}

export function parse(argv) {
  const out = { dir: null, json: false, out: null, strict: false, host: false, help: false, version: false }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--json') out.json = true
    else if (arg === '--out') out.out = argv[++i]
    else if (arg === '--strict') out.strict = true
    else if (arg === '--host') out.host = true
    else if (arg === '--help' || arg === '-h') out.help = true
    else if (arg === '--version' || arg === '-v') out.version = true
    else if (arg.startsWith('-')) throw new Error(`unknown option: ${arg}`)
    else if (!out.dir) out.dir = arg
    else throw new Error(`unexpected argument: ${arg}`)
  }
  return out
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

function add(checks, id, status, detail) {
  checks.push({ id, status, detail })
}

export function check(dir) {
  const target = path.resolve(dir || '.')
  const checks = []
  const pkgFile = path.join(target, 'package.json')
  if (!fs.existsSync(pkgFile)) {
    add(checks, 'R1', 'fail', 'package.json is missing')
    return report(target, checks, null)
  }
  let pkg
  try {
    pkg = readJson(pkgFile)
  } catch (error) {
    add(checks, 'R1', 'fail', `package.json is not valid JSON: ${error.message}`)
    return report(target, checks, null)
  }

  add(checks, 'R1', 'pass', 'package.json exists and is valid JSON')
  if (typeof pkg.name === 'string' && pkg.name.length > 0) add(checks, 'R2', 'pass', `name: ${pkg.name}`)
  else add(checks, 'R2', 'fail', 'name is missing')
  if (typeof pkg.version === 'string' && SEMVER.test(pkg.version)) add(checks, 'R3', 'pass', `version: ${pkg.version}`)
  else add(checks, 'R3', 'fail', 'version is missing or not semver')
  if (typeof pkg.description === 'string' && pkg.description.trim()) add(checks, 'R4', 'pass', 'description is present')
  else add(checks, 'R4', 'warn', 'description is missing')
  if (typeof pkg.license === 'string' && pkg.license.length > 0) add(checks, 'R5', 'pass', `license: ${pkg.license}`)
  else add(checks, 'R5', 'warn', 'license is missing (legal/market profile, not an entry hard fail)')

  const entry = pkg.exports?.['.'] || (typeof pkg.exports === 'string' ? pkg.exports : null) || pkg.main
  if (typeof entry === 'string' && entry.length > 0) add(checks, 'R6', 'pass', `entry: ${entry}`)
  else add(checks, 'R6', 'fail', 'main/exports["."] is missing')

  const bundle = pkg.dsh?.bundle
  if (!bundle || typeof bundle !== 'object') {
    add(checks, 'R7', 'fail', 'dsh.bundle is missing; a client-only package is not installable')
  } else {
    add(checks, 'R7', 'pass', 'dsh.bundle is present')
    const patches = Array.isArray(bundle.patch) ? bundle.patch : [bundle.patch]
    if (patches.length === 0 || patches.some(p => typeof p !== 'string' || !p)) {
      add(checks, 'R8', 'fail', 'dsh.bundle.patch is empty or not a string/list of strings')
    } else {
      for (const patch of patches) {
        const file = path.resolve(target, patch)
        if (!fs.existsSync(file)) {
          add(checks, 'R8', 'fail', `patch file is missing: ${patch}`)
          continue
        }
        const text = fs.readFileSync(file, 'utf8').trim()
        if (!text) add(checks, 'R8', 'warn', `patch file is empty: ${patch}`)
        else if (/^-?\s*insert:\s*\[\s*\]\s*$/m.test(text) || text === '- insert: []') add(checks, 'R8', 'warn', `patch inserts nothing: ${patch}`)
        else add(checks, 'R8', 'pass', `patch file: ${patch}`)
      }
    }
  }

  if (pkg.dsh?.client) {
    const clientExport = pkg.exports?.['./client']
    if (typeof clientExport !== 'string') add(checks, 'R9', 'fail', 'dsh.client is declared but exports["./client"] is missing')
    else {
      const clientFile = path.resolve(target, clientExport)
      if (!fs.existsSync(clientFile)) add(checks, 'R9', 'fail', `client export target is missing: ${clientExport}`)
      else add(checks, 'R9', 'pass', `client export: ${clientExport}`)
    }
    if (!pkg.dsh.client.platform) add(checks, 'R9', 'warn', 'dsh.client.platform is missing')
  } else {
    add(checks, 'R9', 'pass', 'no dsh.client declared')
  }

  if (typeof pkg.engines?.dsh === 'string' && pkg.engines.dsh.trim()) add(checks, 'R10', 'pass', `engines.dsh: ${pkg.engines.dsh}`)
  else add(checks, 'R10', 'warn', 'engines.dsh is missing (compatibility profile)')
  if (typeof pkg.engines?.node === 'string' && pkg.engines.node.trim()) add(checks, 'R11', 'pass', `engines.node: ${pkg.engines.node}`)
  else add(checks, 'R11', 'warn', 'engines.node is missing')

  if (pkg.dsh?.manifestVersion === 1) add(checks, 'R12', 'pass', 'dsh.manifestVersion: 1')
  else add(checks, 'R12', 'warn', 'dsh.manifestVersion is missing or not 1')

  const engineRange = pkg.engines?.dsh
  const peerRange = pkg.peerDependencies?.['@deepseek-ai/dsh']
  if (engineRange && peerRange && engineRange !== peerRange) add(checks, 'R18', 'warn', 'engines.dsh wins over a different peer range; the host ignores peer when engines is present')
  else if (engineRange) add(checks, 'R18', 'pass', 'engines.dsh is the install-time carrier')
  else if (peerRange) add(checks, 'R18', 'pass', 'peerDependencies["@deepseek-ai/dsh"] is the fallback carrier')
  else add(checks, 'R18', 'warn', 'no engines.dsh or @deepseek-ai/dsh peer range')

  if (pkg.repository) add(checks, 'R13', 'pass', 'repository is present')
  else add(checks, 'R13', 'warn', 'repository is missing')

  for (const [id, file, label] of [['R14', 'README.md', 'README.md'], ['R15', 'LICENSE', 'LICENSE']]) {
    if (fs.existsSync(path.join(target, file))) add(checks, id, 'pass', `${label} is present`)
    else add(checks, id, 'warn', `${label} is missing`)
  }

  const forbidden = ['grade', 'score', 'rank', 'level'].filter(k => pkg.dsh?.[k] !== undefined)
  if (forbidden.length > 0) add(checks, 'R16', 'fail', `dsh.${forbidden.join('/dsh.')} must not be a grade/rank field`)
  else add(checks, 'R16', 'pass', 'no dsh grade/score/rank/level field')

  if (pkg.dsh?.standards?.entry?.status && pkg.dsh.standards.entry.status !== 'not-run') {
    add(checks, 'R17', 'warn', 'dsh.standards claims a status; dsh-ready does not verify it')
  }

  // R19: Zero-friction install redline — no preinstall/install/postinstall scripts
  const lifecycleScripts = ['preinstall', 'install', 'postinstall'].filter(k => typeof pkg.scripts?.[k] === 'string' && pkg.scripts[k].trim())
  if (lifecycleScripts.length > 0) {
    add(checks, 'R19', 'fail', `install lifecycle script(s) present (${lifecycleScripts.join(', ')}); plugins must not download deps or run hooks at install time`)
  } else {
    add(checks, 'R19', 'pass', 'no preinstall/install/postinstall lifecycle scripts')
  }

  // R20: Dual lockfile hygiene (package-lock.json + pnpm-lock.yaml)
  const hasNpmLock = fs.existsSync(path.join(target, 'package-lock.json'))
  const hasPnpmLock = fs.existsSync(path.join(target, 'pnpm-lock.yaml'))
  if (hasNpmLock && hasPnpmLock) {
    add(checks, 'R20', 'warn', 'both package-lock.json and pnpm-lock.yaml exist; keep a single lockfile to avoid resolver drift')
  } else {
    add(checks, 'R20', 'pass', 'no dual lockfile conflict')
  }

  // R21: README first-run prompt visibility & DSH compat band drift
  const readmePath = path.join(target, 'README.md')
  const readmeText = fs.existsSync(readmePath) ? fs.readFileSync(readmePath, 'utf8') : ''
  const readmeTop80 = readmeText.split(/\r?\n/u).slice(0, 80).join('\n')
  const r21Notes = []
  const demoPrompt = pkg.dsh?.demo?.prompt
  if (typeof demoPrompt === 'string' && demoPrompt.trim().length > 0 && readmeText) {
    const snippet = demoPrompt.trim().slice(0, 14)
    if (!readmeTop80.includes(snippet) && !/装完后第一句|Try this first|30 秒上手|First-run|首跑对话示例|在 DSH 会话中调用/u.test(readmeTop80)) {
      r21Notes.push('dsh.demo.prompt is declared but README top 80 lines omit a copy-paste first-run prompt')
    }
  }
  if (typeof engineRange === 'string' && /0\.4\./.test(engineRange) && readmeText) {
    if (/\b0\.[12]\.\d+/.test(readmeTop80) && !/\b0\.[34]\./.test(readmeTop80)) {
      r21Notes.push(`engines.dsh (${engineRange}) supports 0.4.x but README top 80 lines only cite 0.1.x/0.2.x`)
    }
  }
  if (r21Notes.length > 0) add(checks, 'R21', 'warn', r21Notes.join('; '))
  else add(checks, 'R21', 'pass', 'README top fold aligns with demo prompt and engines.dsh')

  // R22: package.json#files coverage for skills/ and declared bundle patches
  if (Array.isArray(pkg.files)) {
    const missingFromFiles = []
    if (fs.existsSync(path.join(target, 'skills'))) {
      const hasSkills = pkg.files.some(f => typeof f === 'string' && (f === 'skills' || f === 'skills/' || f.startsWith('skills/')))
      if (!hasSkills) missingFromFiles.push('skills/')
    }
    const rawPatch = pkg.dsh?.bundle?.patch
    const patchList = Array.isArray(rawPatch) ? rawPatch : (typeof rawPatch === 'string' && rawPatch ? [rawPatch] : [])
    for (const p of patchList) {
      const norm = String(p).replace(/^\.\//, '')
      const covered = pkg.files.some(f => typeof f === 'string' && (f.replace(/^\.\//, '') === norm || norm.startsWith(f.replace(/^\.\//, '').replace(/\/?$/, '/'))))
      if (!covered) missingFromFiles.push(norm)
    }
    if (missingFromFiles.length > 0) {
      add(checks, 'R22', 'warn', `package.json#files does not cover: ${missingFromFiles.join(', ')}`)
    } else {
      add(checks, 'R22', 'pass', 'package.json#files covers skills/ and bundle patches')
    }
  } else {
    add(checks, 'R22', 'pass', 'package.json#files not restricted (all non-ignored files packaged)')
  }

  // R23: pnpm 11.x workspace config hygiene (onlyBuiltDependencies / minimumReleaseAge)
  const hasPnpmWs = fs.existsSync(path.join(target, 'pnpm-workspace.yaml'))
  const npmrcPath = path.join(target, '.npmrc')
  const npmrcText = fs.existsSync(npmrcPath) ? fs.readFileSync(npmrcPath, 'utf8') : ''
  const r23Notes = []
  if (pkg.pnpm?.onlyBuiltDependencies && !hasPnpmWs) {
    r23Notes.push('package.json#pnpm.onlyBuiltDependencies should be migrated to pnpm-workspace.yaml for pnpm 11.x')
  }
  if (/^\s*minimum-release-age\s*=/m.test(npmrcText) && !hasPnpmWs) {
    r23Notes.push('.npmrc minimum-release-age should be migrated to minimumReleaseAge in pnpm-workspace.yaml for pnpm 11.x')
  }
  if (r23Notes.length > 0) add(checks, 'R23', 'warn', r23Notes.join('; '))
  else add(checks, 'R23', 'pass', 'pnpm workspace config placement is clean')

  // R24: dshWorkshop transactional suite manifest consistency (when declared)
  if (pkg.dshWorkshop !== undefined) {
    const ws = pkg.dshWorkshop
    const wsProblems = []
    if (!ws || typeof ws !== 'object') {
      wsProblems.push('dshWorkshop must be an object')
    } else {
      if (ws.schemaVersion !== 1) wsProblems.push('schemaVersion should be 1')
      if (ws.installMode !== 'transactional') wsProblems.push('installMode should be "transactional"')
      if (ws.rollbackOnFailure !== true) wsProblems.push('rollbackOnFailure should be true')
      if (!Array.isArray(ws.members) || ws.members.length === 0) wsProblems.push('members must be a non-empty array')
    }
    if (wsProblems.length > 0) add(checks, 'R24', 'warn', `dshWorkshop manifest incomplete: ${wsProblems.join('; ')}`)
    else add(checks, 'R24', 'pass', `dshWorkshop v1 transactional manifest (${ws.members.length} members)`)
  } else {
    add(checks, 'R24', 'pass', 'dshWorkshop not declared (single plugin)')
  }

  // R25: .gitattributes LF line-ending hygiene for repos shipping sample/fixture data
  const dataDirs = ['examples', 'fixtures', 'samples'].filter(d => fs.existsSync(path.join(target, d)))
  if (dataDirs.length > 0) {
    const gitattrPath = path.join(target, '.gitattributes')
    const gitattrText = fs.existsSync(gitattrPath) ? fs.readFileSync(gitattrPath, 'utf8') : ''
    if (!/eol=lf/i.test(gitattrText)) {
      add(checks, 'R25', 'warn', `Repo ships ${dataDirs.join('/')} without .gitattributes eol=lf pinning (Windows CRLF gold-hash drift risk)`)
    } else {
      add(checks, 'R25', 'pass', '.gitattributes pins eol=lf for shipped fixtures/samples')
    }
  } else {
    add(checks, 'R25', 'pass', 'no examples/fixtures/samples directories requiring .gitattributes LF pinning')
  }

  // R26: DSH 0.4.0-rc.1 breaking-change hygiene (MessageSourceMap subpath & AgentLoop.create)
  const r26Notes = []
  const scanQueue = []
  for (const rootEntry of ['index.js', 'index.mjs', 'index.ts']) {
    const p = path.join(target, rootEntry)
    if (fs.existsSync(p) && fs.statSync(p).isFile()) scanQueue.push(p)
  }
  const walkSrc = (dirPath, depth = 0) => {
    if (depth > 4 || !fs.existsSync(dirPath)) return
    for (const ent of fs.readdirSync(dirPath, { withFileTypes: true })) {
      if (ent.name === 'node_modules' || ent.name === '.git' || ent.name === 'dist' || ent.name === 'lib') continue
      const full = path.join(dirPath, ent.name)
      if (ent.isDirectory()) walkSrc(full, depth + 1)
      else if (/\.(?:ts|mts|js|mjs)$/u.test(ent.name)) scanQueue.push(full)
    }
  }
  walkSrc(path.join(target, 'src'))
  let legacyMsgSource = false
  let legacyAgentLoopCreate = false
  let legacySessionPage = false
  let legacyChatSnapshot = false
  for (const file of scanQueue) {
    let text = ''
    try { text = fs.readFileSync(file, 'utf8') } catch { continue }
    if (/declare\s+module\s+['"]@deepseek-ai\/dsh-llm['"]/u.test(text)
      && /\bMessageSourceMap\b/u.test(text)
      && !/declare\s+module\s+['"]@deepseek-ai\/dsh-llm\/types['"]/u.test(text)) {
      legacyMsgSource = true
    }
    if (/\bAgentLoop\.create\s*\(/u.test(text)) {
      legacyAgentLoopCreate = true
    }
    if (/['"]session\/page['"]/u.test(text)) {
      legacySessionPage = true
    }
    if (/\b(?:ChatSnapshot\.legacy|ChatSnapshotLegacy)\b/u.test(text)) {
      legacyChatSnapshot = true
    }
    if (/\b(?:CordisError|INACTIVE_EFFECT)\b/u.test(text)) {
      r26Notes.push('0.4.1-alpha.1 preview: CordisError/INACTIVE_EFFECT renamed to FiberError / NOT_LIVE / DISPOSED')
    }
    if (/\bisBailed\b/u.test(text)) {
      r26Notes.push('0.4.1-alpha.1 preview: isBailed removed from @deepseek-ai/cordis (use !isNullable from @deepseek-ai/cosmokit)')
    }
    if (/(?<!clipboard)\.(?:writeText|writeBytes)\s*\([^,\n]+,[^,\n]+(?:\)|,\s*(?!\s*\{)[^,\n)]+)/u.test(text)) {
      r26Notes.push('0.4.1-alpha.1 preview: writeText/writeBytes require 3rd arg FsWriteOptions { createMode }')
    }
    if (/presets\/cordis\.patch\.yml/u.test(text)) {
      r26Notes.push('0.4.1-alpha.1 preview: presets/cordis.patch.yml removed (use presets/ptc.patch.yml)')
    }
    if (/\.assertActive\s*\(/u.test(text)) {
      r26Notes.push('0.4.1-alpha.1 preview: ctx.assertActive() renamed to ctx.assertLive() in Cordis 4.3.0')
    }
    if (/\bAbortSignal\.any\s*\(\s*\[[^\]]*(?:fiber|exec\.signal|timeoutSignal)/u.test(text)) {
      r26Notes.push('0.4.1-alpha.1 hygiene: AbortSignal.any() on long-lived fiber/caller signals leaks listeners under PTC loops; use a scoped AbortController with finally cleanup')
    }
    if (/\bisConcurrencySafe\s*:\s*async\b/u.test(text)) {
      r26Notes.push('0.4.1-alpha.1 PTC: isConcurrencySafe must be a synchronous pure function returning boolean (async degrades to exclusive)')
    }
    if (/\bdefaultModel\s*:\s*['"](?:automatic|auxiliary)['"]/u.test(text)) {
      r26Notes.push('0.4.1-alpha.1 safety (#16784): AuxiliaryModel.bindSlot defaultModel should be "primary" to avoid silent deepseek-flash routing')
    }
  }
  const allDeps = { ...(pkg.dependencies || {}), ...(pkg.peerDependencies || {}), ...(pkg.devDependencies || {}) }
  if (Object.prototype.hasOwnProperty.call(allDeps, 'cordis')) {
    r26Notes.push('public npm "cordis" dependency detected (stops at 4.0.0-rc.16 and lacks ctx.reflect.provide); use vendored "@deepseek-ai/cordis" (4.3.0 in DSH 0.4.0-rc.1)')
  }
  if (legacyMsgSource) {
    r26Notes.push("MessageSourceMap augments '@deepseek-ai/dsh-llm' without '@deepseek-ai/dsh-llm/types' (moved in DSH 0.4.0-rc.1)")
  }
  if (legacyAgentLoopCreate) {
    r26Notes.push('AgentLoop.create() was removed in DSH 0.4.0-alpha.2+; migrate to ctx.agents.create()')
  }
  if (legacySessionPage) {
    r26Notes.push('session/page RPC was removed in DSH 0.4.0; migrate to sessionSearch or current session APIs')
  }
  if (legacyChatSnapshot) {
    r26Notes.push('ChatSnapshot.legacy was removed in DSH 0.4.0; migrate to current ChatSnapshot')
  }
  const dedupR26 = [...new Set(r26Notes)]
  if (dedupR26.length > 0) add(checks, 'R26', 'warn', dedupR26.join('; '))
  else add(checks, 'R26', 'pass', 'no DSH 0.4.0-rc.1 / 0.4.1-alpha.1 breaking-API regressions detected')

  // R27: DSH 0.4.1-alpha.1 manifest & security floor (closed <0.4.1-0, Node 24.22.3+, pnpm release-age hygiene)
  const r27Notes = []
  if (typeof engineRange === 'string' && /<0\.4\.1(?!-0)\b/.test(engineRange)) {
    r27Notes.push(`engines.dsh (${engineRange}) uses unclosed <0.4.1; use <0.4.1-0 so prerelease 0.4.1-alpha.1 is properly gated`)
  }
  if (typeof pkg.engines?.node === 'string' && /(?:>=24\.9\.0|\^22\.|>=22\.|>=20\b|>=18\b)/.test(pkg.engines.node)) {
    r27Notes.push(`engines.node (${pkg.engines.node}) should raise floor to ^24.22.3 || >=26.13.1 for DSH 0.4.1-alpha.1`)
  }
  if (pkg.pnpm?.minimumReleaseAgeExclude !== undefined) {
    r27Notes.push('package.json#pnpm.minimumReleaseAgeExclude must not be set on individual plugins')
  }
  if (r27Notes.length > 0) add(checks, 'R27', 'warn', r27Notes.join('; '))
  else add(checks, 'R27', 'pass', 'DSH 0.4.1-alpha.1 engines and pnpm release-age floor are clean')

  return report(target, checks, pkg)
}

function report(target, checks, pkg) {
  const passed = checks.filter(c => c.status === 'pass').length
  const warnings = checks.filter(c => c.status === 'warn').length
  const failed = checks.filter(c => c.status === 'fail').length
  const status = failed > 0 ? 'fail' : warnings > 0 ? 'pass-with-warnings' : 'pass'
  return {
    schema: 'dsh-plugin-ready/1',
    tool: 'dsh-plugin-ready',
    version: VERSION,
    generatedAt: new Date().toISOString(),
    target,
    package: pkg ? { name: pkg.name, version: pkg.version } : null,
    static: { status, passed, warnings, failed, checks },
    host: { status: 'not-run', reason: 'static preflight only; use test-drive for a real host install' },
    notClaimed: [
      'not a host install',
      'not a security audit',
      'not a performance measurement',
      'not a certification or official endorsement',
    ],
  }
}

export function runHost(dir) {
  const isWin = process.platform === 'win32'
  const which = isWin ? 'where' : 'which'
  const probe = spawnSync(which, ['dsh-clinic'], { encoding: 'utf8', timeout: 3000, windowsHide: true })
  if (probe.status !== 0) {
    return { status: 'blocked', reason: 'dsh-clinic is not installed; npm i -g dsh-clinic', command: null, groups: null }
  }
  const command = ['dsh-clinic', '--repo', dir, '--no-smoke', '--only', 'X', '--json', '-']
  const run = spawnSync(command[0], command.slice(1), { encoding: 'utf8', timeout: 60_000, shell: isWin, windowsHide: true })
  let json = null
  try { json = JSON.parse(run.stdout) } catch {}
  const groups = json?.groups?.X ?? null
  if (!json) return { status: 'blocked', reason: `dsh-clinic produced no JSON (exit ${run.status})`, command: command.join(' '), groups: null }
  if (groups?.fail > 0) return { status: 'fail', reason: 'dsh-clinic X reported fail', command: command.join(' '), groups }
  if (!groups || groups.ran === 0 || groups.skipped > 0) return { status: 'blocked', reason: 'dsh-clinic X did not run all checks', command: command.join(' '), groups }
  return { status: 'pass', reason: 'dsh-clinic X passed', command: command.join(' '), groups }
}

export async function main(argv) {
  let args
  try {
    args = parse(argv)
  } catch (error) {
    console.error(error.message)
    console.error(usage())
    return 1
  }
  if (args.help) {
    console.log(usage())
    return 0
  }
  if (args.version) {
    console.log(VERSION)
    return 0
  }
  const result = check(args.dir || '.')
  if (args.host) result.host = runHost(result.target)
  let exit = result.static.failed > 0 || (args.strict && result.static.warnings > 0) ? 2 : 0
  if (args.host && result.host.status === 'fail') exit = 2
  if (args.host && result.host.status === 'blocked' && exit === 0) exit = 3
  if (args.json) {
    const text = JSON.stringify(result, null, 2) + '\n'
    if (args.out) fs.writeFileSync(path.resolve(args.out), text)
    process.stdout.write(text)
  } else {
    console.log(`dsh-ready ${VERSION}`)
    console.log(`target: ${result.target}`)
    for (const c of result.static.checks) console.log(`${c.id} ${c.status.toUpperCase()} ${c.detail}`)
    console.log(`\nstatic: ${result.static.status} (${result.static.passed} pass, ${result.static.warnings} warn, ${result.static.failed} fail)`)
    console.log(`host: ${result.host.status}${result.host.reason ? ` (${result.host.reason})` : ''}`)
    console.log('host X is a contract check, not C3; use test-drive for a real install')
    console.log('not claimed: host install / security audit / performance / certification')
    if (args.out) fs.writeFileSync(path.resolve(args.out), JSON.stringify(result, null, 2) + '\n')
  }
  return exit
}
