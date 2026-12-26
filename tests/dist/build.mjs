import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import test from 'node:test'

const dist = new URL('../../dist/', import.meta.url)
const sites = ['https://cybercertatlas.com/', 'https://www.cybercertatlas.com/', 'https://aiglobalcommunity.github.io/cyber-certification-atlas/'].map(url => new URL(url))
const site = sites[0]
const read = (file) => readFileSync(new URL(file, dist), 'utf8')
const html = read('index.html')
const assets = readdirSync(dist, { recursive: true, withFileTypes: true })
const tags = html.match(/<(?:script|link)\b[^>]*>/gi) ?? []

// Resolve references as a browser would on a project site, including CSS-relative fonts.
function checkAsset(ref, from = site) {
  const relativeFrom = from.href.slice(site.href.length)
  let file
  for (const deployment of sites) {
    const url = new URL(ref, new URL(relativeFrom, deployment))
    assert.ok(url.href.startsWith(deployment.href), `Outside Pages project: ${ref} at ${deployment.href}`)
    const resolved = url.pathname.slice(deployment.pathname.length)
    assert.ok(readFileSync(new URL(resolved, dist)).length > 0, `Empty asset: ${resolved}`)
    if (file !== undefined) assert.equal(resolved, file)
    file = resolved
  }
  return file
}

test('English HTML loads a module and stylesheet under the project base', () => {
  assert.match(html, /<html\b[^>]*\blang=["']en["']/i)
  assert.match(html, /<title>[^<]*Cyber Certification Atlas[^<]*<\/title>/i)
  assert.ok(tags.some((tag) => /^<script\b/i.test(tag) && /type=["']module["']/i.test(tag)))
  assert.ok(tags.some((tag) => /rel=["']stylesheet["']/i.test(tag)))
  for (const tag of tags) {
    const ref = tag.match(/\b(?:src|href)=["']([^"']+)["']/i)?.[1]
    assert.ok(ref, `Expected a static resource: ${tag}`)
    if (ref.startsWith('data:image/') && /rel=["']icon["']/i.test(tag)) continue
    const file = checkAsset(ref)
    if (/^<script\b/i.test(tag)) assert.match(file, /\.js$/)
    if (/rel=["']stylesheet["']/i.test(tag)) assert.match(file, /\.css$/)
  }
})

test('CSS loads bundled Inter fonts and its local resources exist', () => {
  const fonts = []
  for (const tag of tags.filter((tag) => /rel=["']stylesheet["']/i.test(tag))) {
    const stylesheet = checkAsset(tag.match(/\bhref=["']([^"']+)["']/i)[1])
    const css = read(stylesheet)
    assert.doesNotMatch(css, /@import\s+["'](?:https?:)?\/\//i)
    for (const [, ref] of css.matchAll(/url\(\s*["']?([^"')\s]+)["']?\s*\)/gi)) {
      if (/^(?:data:|#)/.test(ref)) continue
      const file = checkAsset(ref, new URL(stylesheet, site))
      if (/\.woff2$/i.test(file)) fonts.push(file)
    }
  }
  assert.ok(
    fonts.some((file) => /inter/i.test(file)),
    'Expected a local Inter WOFF2 font',
  )
})

test('release excludes symlinks, source maps, environment files and recognizable credentials', () => {
  for (const asset of assets) {
    assert.ok(!asset.isSymbolicLink(), asset.name)
    assert.doesNotMatch(asset.name, /^(?:\.env(?:\.|$)|\.git$)|\.(?:map|pem|key)$/i)
    if (!asset.isFile() || !/\.(?:html|css|m?js|json|svg)$/i.test(asset.name)) continue
    const content = readFileSync(`${asset.parentPath}/${asset.name}`, 'utf8')
    const sensitive =
      /sb_secret_[\w-]{12,}|gh[pousr]_\w{20,}|github_pat_\w{20,}|postgres(?:ql)?:\/\/[^\s/]+:[^\s/]+@|-----BEGIN [\w ]*PRIVATE KEY-----/
    // Avoid printing credentials or the entire bundle in test failure logs.
    assert.ok(!sensitive.test(content), `Possible credential in ${asset.name}`)
  }
})

test('distribution includes the bundled asset notices', () => {
  const text = read('third-party-notices.txt')
  for (const name of ['react-dom', 'Lucide', 'Tailwind', 'SIL OPEN FONT LICENSE'])
    assert.ok(text.includes(name))
})
