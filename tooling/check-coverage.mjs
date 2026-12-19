import { readFileSync } from 'node:fs'

const threshold = 70
const reportPath = 'coverage/coverage.cobertura.xml'
const xml = readFileSync(reportPath, 'utf8')

let applicationLineRate

for (const tag of xml.match(/<package\b[^>]*>/g) ?? []) {
  const name = /name="([^"]+)"/.exec(tag)?.[1]
  const lineRate = /line-rate="([0-9.]+)"/.exec(tag)?.[1]

  if (name === 'VaultRAG.Application' && lineRate !== undefined) {
    applicationLineRate = Number(lineRate)
  }
}

if (applicationLineRate === undefined) {
  console.error(`VaultRAG.Application was not found in ${reportPath}.`)
  process.exit(1)
}

const percentage = applicationLineRate * 100
console.log(
  `VaultRAG.Application line coverage: ${percentage.toFixed(2)}% (threshold ${threshold}%)`,
)

if (percentage < threshold) {
  console.error('Coverage is below the threshold.')
  process.exit(1)
}
