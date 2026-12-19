import { ESLint } from 'eslint'
import path from 'node:path'

const fixturesDirectory = path.join(import.meta.dirname, 'fixtures')

const eslint = new ESLint({
  cwd: fixturesDirectory,
  overrideConfigFile: path.join(fixturesDirectory, 'eslint.config.js'),
})

const results = await eslint.lintFiles([
  'src/features/users/pages/ValidPage.tsx',
  'src/features/users/pages/CrossFeaturePage.tsx',
  'src/features/users/components/LeakyComponent.tsx',
])

const byFile = (suffix) => results.find((result) => result.filePath.endsWith(suffix))

const failures = []
const valid = byFile('ValidPage.tsx')
const crossFeature = byFile('CrossFeaturePage.tsx')
const leakyComponent = byFile('LeakyComponent.tsx')

if (!valid || valid.messages.length > 0) {
  failures.push(
    `ValidPage.tsx should pass, got: ${valid?.messages.map((message) => message.message).join('; ')}`,
  )
}

for (const [name, result] of [
  ['CrossFeaturePage.tsx', crossFeature],
  ['LeakyComponent.tsx', leakyComponent],
]) {
  const boundaryViolation = result?.messages.some(
    (message) => message.ruleId === 'boundaries/dependencies',
  )

  if (!boundaryViolation) {
    failures.push(`${name} should violate boundaries/dependencies but did not.`)
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'))
  process.exit(1)
}

console.log('Boundary fixtures behaved as expected: valid passes, violations fail.')
