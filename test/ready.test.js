import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const BIN = fileURLToPath(new URL('../bin/dsh-ready.js', import.meta.url))

function fixture({ client = false, bundle = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'dsh-ready-'))
  const pkg = {
    name: 'demo-ready',
    version: '0.1.0',
    description: 'fixture',
    license: 'Apache-2.0',
    type: 'module',
    main: './index.js',
    exports: { '.': './index.js' },
    engines: { node: '>=20', dsh: '>=0.2.2-alpha.2 <0.3.0' },
    dsh: { manifestVersion: 1 },
  }
  if (bundle) pkg.dsh.bundle = { patch: './cordis.patch.yml' }
  if (client) {
    pkg.exports['./client'] = './client.js'
    pkg.dsh.client = { platform: 'web' }
    pkg.files = ['index.js', 'client.js', 'cordis.patch.yml']
  }
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2))
  fs.writeFileSync(path.join(dir, 'index.js'), 'export default {}\n')
  if (bundle) fs.writeFileSync(path.join(dir, 'cordis.patch.yml'), '- insert:\n    - id: demo\n      name: ./index.js\n')
  if (client) fs.writeFileSync(path.join(dir, 'client.js'), 'export default {}\\n')
  fs.writeFileSync(path.join(dir, 'README.md'), '# demo\n')
  fs.writeFileSync(path.join(dir, 'LICENSE'), 'Apache-2.0\n')
  return dir
}

test('passes a good static package', () => {
  const dir = fixture()
  const out = spawnSync(process.execPath, [BIN, dir, '--json'], { encoding: 'utf8' })
  assert.equal(out.status, 0, out.stderr)
  const json = JSON.parse(out.stdout)
  assert.equal(json.static.failed, 0)
  assert.equal(json.host.status, 'not-run')
})

test('fails a package without dsh.bundle', () => {
  const dir = fixture({ bundle: false })
  const out = spawnSync(process.execPath, [BIN, dir, '--json'], { encoding: 'utf8' })
  assert.equal(out.status, 2)
  const json = JSON.parse(out.stdout)
  assert.ok(json.static.checks.some(c => c.id === 'R7' && c.status === 'fail'))
})

test('fails a client declaration without ./client export', () => {
  const dir = fixture()
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  pkg.dsh.client = { platform: 'web' }
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2))
  const out = spawnSync(process.execPath, [BIN, dir, '--json'], { encoding: 'utf8' })
  assert.equal(out.status, 2)
  const json = JSON.parse(out.stdout)
  assert.ok(json.static.checks.some(c => c.id === 'R9' && c.status === 'fail'))
})

test('engines.dsh is the install-time carrier', () => {
  const dir = fixture()
  const out = spawnSync(process.execPath, [BIN, dir, '--json'], { encoding: 'utf8' })
  assert.equal(out.status, 0, out.stderr)
  const json = JSON.parse(out.stdout)
  assert.equal(json.static.checks.find(c => c.id === 'R18').status, 'pass')
})

test('--strict turns a warning into exit 2', () => {
  const dir = fixture()
  fs.rmSync(path.join(dir, 'README.md'))
  const out = spawnSync(process.execPath, [BIN, dir, '--strict'], { encoding: 'utf8' })
  assert.equal(out.status, 2)
})

test('R19 fails when postinstall lifecycle script is present', () => {
  const dir = fixture()
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  pkg.scripts = { postinstall: 'node setup.js' }
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2))
  const out = spawnSync(process.execPath, [BIN, dir, '--json'], { encoding: 'utf8' })
  assert.equal(out.status, 2)
  const json = JSON.parse(out.stdout)
  assert.ok(json.static.checks.some(c => c.id === 'R19' && c.status === 'fail'))
})

test('R20-R23 warn on dual lockfile, README drift, missing skills in files, and legacy pnpm config', () => {
  const dir = fixture()
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  pkg.engines.dsh = '>=0.3.0-rc.4 <0.5.0-0 || >=0.4.0-alpha.1 <0.5.0-0'
  pkg.dsh.demo = { prompt: '请用内置样例跑一次核查并输出差异表' }
  pkg.files = ['index.js', 'cordis.patch.yml']
  pkg.pnpm = { onlyBuiltDependencies: ['esbuild'] }
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2))
  fs.writeFileSync(path.join(dir, 'package-lock.json'), '{}\n')
  fs.writeFileSync(path.join(dir, 'pnpm-lock.yaml'), 'lockfileVersion: 9.0\n')
  fs.mkdirSync(path.join(dir, 'skills', 'demo'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'skills', 'demo', 'SKILL.md'), '# demo\n')
  fs.writeFileSync(path.join(dir, 'README.md'), '# demo\n\nRequires DSH 0.2.2.\n')

  const out = spawnSync(process.execPath, [BIN, dir, '--json'], { encoding: 'utf8' })
  assert.equal(out.status, 0, out.stderr)
  const json = JSON.parse(out.stdout)
  for (const id of ['R20', 'R21', 'R22', 'R23']) {
    assert.equal(json.static.checks.find(c => c.id === id)?.status, 'warn', `expected ${id} warn`)
  }
})

test('R24-R25 warn on incomplete dshWorkshop manifest and missing .gitattributes LF pinning for examples/', () => {
  const dir = fixture()
  const pkg = JSON.parse(fs.readFileSync(path.join(dir, 'package.json'), 'utf8'))
  pkg.dshWorkshop = { schemaVersion: 2, members: [] }
  fs.writeFileSync(path.join(dir, 'package.json'), JSON.stringify(pkg, null, 2))
  fs.mkdirSync(path.join(dir, 'examples'), { recursive: true })
  fs.writeFileSync(path.join(dir, 'examples', 'sample.csv'), 'a,b\n1,2\n')

  const out = spawnSync(process.execPath, [BIN, dir, '--json'], { encoding: 'utf8' })
  assert.equal(out.status, 0, out.stderr)
  const json = JSON.parse(out.stdout)
  assert.equal(json.static.checks.find(c => c.id === 'R24')?.status, 'warn')
  assert.equal(json.static.checks.find(c => c.id === 'R25')?.status, 'warn')
})

test('R26 warns on DSH 0.4.0-rc.1 breaking-API regressions', () => {
  const dir = fixture()
  fs.mkdirSync(path.join(dir, 'src'), { recursive: true })
  fs.writeFileSync(
    path.join(dir, 'src', 'index.ts'),
    "declare module '@deepseek-ai/dsh-llm' { interface MessageSourceMap { demo: {} } }\nexport const run = () => AgentLoop.create({})\n",
  )

  const out = spawnSync(process.execPath, [BIN, dir, '--json'], { encoding: 'utf8' })
  assert.equal(out.status, 0, out.stderr)
  const json = JSON.parse(out.stdout)
  const r26 = json.static.checks.find(c => c.id === 'R26')
  assert.equal(r26?.status, 'warn')
  assert.match(r26?.detail ?? '', /@deepseek-ai\/dsh-llm\/types/)
  assert.match(r26?.detail ?? '', /ctx\.agents\.create/)
})
