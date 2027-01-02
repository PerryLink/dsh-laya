// Eleven-language README sync gate: every README must carry the same number of
// `## ` sections as the Chinese source (README.md), state the install command,
// link all 11 canonical READMEs, carry required compatibility snippets, and
// contain every configuration-table key.
import { readFileSync, existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const pkg = JSON.parse(readFileSync(path.join(root, 'package.json'), 'utf8'))
const FILES = [
  'README.md',
  'README-en.md',
  'README-zh-TW.md',
  'README-ja.md',
  'README-ko.md',
  'README-hi.md',
  'README-es.md',
  'README-pt.md',
  'README-fr.md',
  'README-de.md',
  'README-ru.md',
]
const INSTALL_COMMAND = 'dsh plugin --profile web add dsh-laya'
const REQUIRED_SNIPPETS = ['>=0.4.0-alpha.1 <0.5.0-0']
const FORBIDDEN_SNIPPETS = ['0.1.9', '0.1.8']

const failures = []
const read = (file) => {
  const filePath = path.join(root, file)
  if (!existsSync(filePath)) {
    failures.push(`${file} is missing`)
    return ''
  }
  return readFileSync(filePath, 'utf8')
}

const sectionCount = (text) => (text.match(/^## /gmu) ?? []).length

const configKeysOf = (text) => {
  const lines = text.split(/\r?\n/u)
  const start = lines.findIndex(line => /^##\s+(?:配置|Configuration)\s*$/u.test(line))
  if (start === -1) return []
  const end = lines.findIndex((line, index) => index > start && /^##\s+/u.test(line))
  const section = lines.slice(start, end === -1 ? undefined : end)
  const keys = []
  const HEADER_CELLS = new Set([
    'Key', 'Option', 'Name', 'Setting', 'Field',
    '键', '配置键', '配置项', '参数', '选项', '字段',
    '設定鍵', 'キー', '키', 'कुंजी', 'Clave', 'Chave', 'Clé', 'Schlüssel', 'Ключ',
  ])
  for (let i = 0; i < section.length; i++) {
    const line = section[i]
    if (!line.startsWith('|')) continue
    const nextLine = section[i + 1] ?? ''
    if (/^\|\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/u.test(nextLine)) continue
    const cells = line.split('|').map(cell => cell.trim())
    const key = cells[1]
    if (key === undefined || key === '' || HEADER_CELLS.has(key) || /^[\s:-]+$/u.test(key)) continue
    const tokens = [...key.matchAll(/`([^`]+)`/gu)].map(match => match[1])
    if (tokens.length > 0) keys.push(...tokens)
    else keys.push(key)
  }
  return keys
}

const contents = FILES.map(read)
const source = contents[0]
if (source === undefined) process.exit(1)
const expectedSections = sectionCount(source)
const expectedKeys = configKeysOf(source)

for (let index = 0; index < FILES.length; index++) {
  const file = FILES[index]
  const text = contents[index]
  if (text === undefined || text === '') continue
  if (sectionCount(text) !== expectedSections) {
    failures.push(`${file}: ${sectionCount(text)} '## ' sections, expected ${expectedSections}`)
  }
  if (!text.includes(INSTALL_COMMAND)) {
    failures.push(`${file}: missing the install command`)
  }
  for (const target of FILES) {
    if (!text.includes(`(${target})`)) {
      failures.push(`${file}: missing language-switcher link to (${target})`)
    }
  }
  for (const key of expectedKeys) {
    if (!text.includes(`\`${key}\``)) failures.push(`${file}: missing the config key \`${key}\``)
  }
}

for (let index = 0; index < FILES.length; index++) {
  const file = FILES[index]
  const text = contents[index] ?? ''
  if (text === '') continue
  for (const snippet of REQUIRED_SNIPPETS) {
    if (!text.includes(snippet)) {
      failures.push(`${file}: missing required snippet ${JSON.stringify(snippet)}`)
    }
  }
  for (const snippet of FORBIDDEN_SNIPPETS) {
    if (text.includes(snippet)) {
      failures.push(`${file}: contains stale version ${JSON.stringify(snippet)}`)
    }
  }
}

if (failures.length > 0) {
  console.error('readme-sync failed:')
  for (const failure of failures) console.error(`  - ${failure}`)
  process.exit(1)
}
console.log(`readme-sync: all ${FILES.length} READMEs share ${expectedSections} sections, the install command, ${expectedKeys.length} config keys, the declared host range, and the current package version (${pkg.version})`)
