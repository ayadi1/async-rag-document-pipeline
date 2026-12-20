import { ESLint } from 'eslint'
import path from 'node:path'

const fixturesDirectory = path.join(import.meta.dirname, 'fixtures')

const eslint = new ESLint({
  cwd: fixturesDirectory,
  overrideConfigFile: path.join(fixturesDirectory, 'eslint.config.js'),
})

const expectations = [
  { file: 'src/features/users/pages/ValidPage.tsx', rule: null },
  { file: 'src/features/users/components/TypeOnlyForm.tsx', rule: null },
  { file: 'src/shared/http/allowed-fetch.ts', rule: null },
  { file: 'src/features/users/pages/CrossFeaturePage.tsx', rule: 'boundaries/dependencies' },
  { file: 'src/features/users/components/LeakyComponent.tsx', rule: 'boundaries/dependencies' },
  { file: 'src/features/users/api/LeakyFetch.ts', rule: 'no-restricted-globals' },
  {
    file: 'src/features/users/components/FormComponent.tsx',
    rule: '@typescript-eslint/no-restricted-imports',
  },
  {
    file: 'src/features/users/hooks/UseFormContext.ts',
    rule: '@typescript-eslint/no-restricted-imports',
  },
  { file: 'src/features/users/hooks/WatchHook.ts', rule: 'react-hooks/incompatible-library' },
]

const results = await eslint.lintFiles(expectations.map(({ file }) => file))
const byFile = (suffix) => results.find((result) => result.filePath.endsWith(suffix))

const failures = []

for (const { file, rule } of expectations) {
  const result = byFile(file)

  if (!result) {
    failures.push(`${file} was not linted.`)
    continue
  }

  if (rule === null) {
    if (result.messages.length > 0) {
      const messages = result.messages.map((message) => message.message).join('; ')
      failures.push(`${file} should pass, got: ${messages}`)
    }
    continue
  }

  if (!result.messages.some((message) => message.ruleId === rule)) {
    const got = result.messages.map((message) => message.ruleId).join(', ') || 'no messages'
    failures.push(`${file} should violate ${rule}, got: ${got}`)
  }
}

if (failures.length > 0) {
  console.error(failures.join('\n'))
  process.exit(1)
}

console.log('Fixture proofs behaved as expected: valid passes, violations fail.')
