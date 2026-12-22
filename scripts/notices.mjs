import { readFileSync, writeFileSync } from 'node:fs'

const packages = [
  'react',
  'react-dom',
  'scheduler',
  'lucide-react',
  'tailwindcss',
  '@fontsource-variable/inter',
]
const notices = packages.map((name) => {
  const license = readFileSync(new URL('../node_modules/' + name + '/LICENSE', import.meta.url), 'utf8')
  return name + '\n\n' + license.trim()
})
writeFileSync(new URL('../dist/third-party-notices.txt', import.meta.url), notices.join('\n\n---\n\n') + '\n')
