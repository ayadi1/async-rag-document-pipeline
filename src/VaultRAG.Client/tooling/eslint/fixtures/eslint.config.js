import boundaries from 'eslint-plugin-boundaries'
import tseslint from 'typescript-eslint'

import { boundariesSettings, dependencyPolicies } from '../boundaries.js'

export default [
  {
    files: ['src/**/*.tsx'],
    languageOptions: { parser: tseslint.parser },
    plugins: { boundaries },
    settings: {
      ...boundariesSettings,
      'boundaries/root-path': import.meta.dirname,
    },
    rules: {
      'boundaries/dependencies': ['error', { default: 'disallow', policies: dependencyPolicies }],
      'boundaries/no-unknown-dependencies': 'error',
    },
  },
]
