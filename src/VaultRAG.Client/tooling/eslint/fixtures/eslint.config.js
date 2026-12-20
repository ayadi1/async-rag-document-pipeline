import boundaries from 'eslint-plugin-boundaries'
import reactHooks from 'eslint-plugin-react-hooks'
import tseslint from 'typescript-eslint'

import { boundariesSettings, dependencyPolicies } from '../boundaries.js'
import {
  componentFormRestrictionRule,
  fetchRestrictionRule,
  formContextRestrictionRule,
} from '../rules.js'

export default [
  {
    files: ['src/**/*.{ts,tsx}'],
    languageOptions: { parser: tseslint.parser },
    plugins: {
      boundaries,
      '@typescript-eslint': tseslint.plugin,
      'react-hooks': reactHooks,
    },
    settings: {
      ...boundariesSettings,
      'boundaries/root-path': import.meta.dirname,
    },
    rules: {
      'boundaries/dependencies': ['error', { default: 'disallow', policies: dependencyPolicies }],
      'boundaries/no-unknown-dependencies': 'error',
      'no-restricted-globals': fetchRestrictionRule,
      '@typescript-eslint/no-restricted-imports': formContextRestrictionRule,
      'react-hooks/incompatible-library': 'error',
    },
  },
  {
    files: ['src/shared/http/**/*.{ts,tsx}'],
    rules: { 'no-restricted-globals': 'off' },
  },
  {
    files: ['src/features/*/components/**/*.{ts,tsx}', 'src/shared/components/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': componentFormRestrictionRule,
    },
  },
]
