import fs from 'node:fs'
import path from 'node:path'

function flattenKeys(obj: Record<string, any>, prefix = ''): Record<string, string> {
  const out: Record<string, string> = {}
  for (const [key, value] of Object.entries(obj)) {
    const fullKey = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      Object.assign(out, flattenKeys(value, fullKey))
    } else {
      out[fullKey] = String(value ?? '')
    }
  }
  return out
}

const enPath = path.resolve('src/messages/en.json')
const frPath = path.resolve('src/messages/fr.json')

const enFlat = flattenKeys(JSON.parse(fs.readFileSync(enPath, 'utf8')))
const frFlat = flattenKeys(JSON.parse(fs.readFileSync(frPath, 'utf8')))

const missingInFr = Object.keys(enFlat).filter((k) => !(k in frFlat))
const missingInEn = Object.keys(frFlat).filter((k) => !(k in enFlat))

const exclamations = [
  ...Object.entries(enFlat)
    .filter(([, v]) => v.includes('!'))
    .map(([k]) => `en:${k}`),
  ...Object.entries(frFlat)
    .filter(([, v]) => v.includes('!'))
    .map(([k]) => `fr:${k}`),
]

if (missingInFr.length || missingInEn.length || exclamations.length) {
  console.error('i18n check failed:')
  if (missingInFr.length) console.error('Missing in fr.json:', missingInFr)
  if (missingInEn.length) console.error('Missing in en.json:', missingInEn)
  if (exclamations.length) console.error('Exclamation marks found (forbidden):', exclamations)
  process.exit(1)
}

console.log(`i18n check passed: ${Object.keys(enFlat).length} keys matched cleanly in EN & FR.`)
