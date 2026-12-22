import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const workflow = readFileSync(new URL('../.github/workflows/deploy.yml', import.meta.url), 'utf8').replaceAll(
  '\r\n',
  '\n',
)
const [prefix, build, deploy] = workflow.split(/^  (?:build|deploy):\n/m)
const onMain = /^    if: github\.ref == 'refs\/heads\/main'$/m

test('Pages runs only on manual dispatch for main', () => {
  const events = prefix.match(/^on:\n((?: +[^\n]*\n)+)/m)
  assert.equal(events?.[1].trim(), 'workflow_dispatch:')
  assert.match(build, onMain)
  assert.match(deploy, onMain)
  assert.match(deploy, /^    needs: build$/m)
  assert.match(deploy, /^      name: github-pages$/m)
})

test('Only deployment receives Pages and OIDC write permissions', () => {
  assert.match(prefix, /^permissions: \{\}$/m)
  assert.match(build, /    permissions:\n      contents: read\n    steps:/)
  assert.match(build, /persist-credentials: false/)
  assert.match(deploy, /    permissions:\n      pages: write\n      id-token: write\n    environment:/)
  assert.doesNotMatch(deploy, /\brun:|actions\/checkout/)
  assert.doesNotMatch(workflow, /\bsecrets\b|write-all|continue-on-error/)
})

test('Pinned action revisions package only dist after the local checks', () => {
  const uses = [...workflow.matchAll(/\buses: (\S+)@(\S+)/g)]
  assert.deepEqual(
    uses.map((m) => m[1]),
    ['actions/checkout', 'actions/setup-node', 'actions/upload-pages-artifact', 'actions/deploy-pages'],
  )
  for (const [, , sha] of uses) assert.match(sha, /^[0-9a-f]{40}$/)
  assert.match(build, /node-version: '24'/)
  assert.deepEqual(
    [...build.matchAll(/- run: (.+)/g)].map((m) => m[1]),
    ['npm ci', 'npm test', 'npm run build', 'npm run test:dist'],
  )
  assert.ok(build.indexOf('npm run test:dist') < build.indexOf('actions/upload-pages-artifact'))
  assert.match(build, /^          path: \.\/dist$/m)
  assert.match(build, /^          retention-days: 1$/m)
})
