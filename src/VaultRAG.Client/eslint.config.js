import js from '@eslint/js'
import eslintReact from '@eslint-react/eslint-plugin'
import eslintConfigPrettier from 'eslint-config-prettier'
import globals from 'globals'
import importX from 'eslint-plugin-import-x'
import jsxA11y from 'eslint-plugin-jsx-a11y-x'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import sonarjs from 'eslint-plugin-sonarjs'
import tseslint from 'typescript-eslint'
import { defineConfig, globalIgnores } from 'eslint/config'

import { boundariesConfig } from './tooling/eslint/boundaries.js'
import {
  componentFormRestrictionRule,
  fetchRestrictionRule,
  formContextRestrictionRule,
} from './tooling/eslint/rules.js'

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'node_modules', 'tooling/eslint/fixtures/**']),

  // Config files and scripts run in Node.
  {
    files: [
      '*.{js,mjs,cjs}',
      'tooling/**/*.{js,mjs}',
      'vite.config.ts',
      'vitest.config.ts',
      'vitest.setup.ts',
    ],
    extends: [js.configs.recommended],
    languageOptions: {
      globals: { ...globals.node },
    },
  },

  // Type-aware TypeScript rules for application code.
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      globals: { ...globals.browser },
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      '@typescript-eslint/consistent-type-imports': 'error',
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
    },
  },

  // React rules. @eslint-react owns component/JSX rules; react-hooks owns
  // hooks and React Compiler rules. The overlapping @eslint-react rules are
  // disabled so each concern has exactly one owner.
  {
    files: ['src/**/*.tsx'],
    extends: [
      eslintReact.configs['recommended-type-checked'],
      jsxA11y.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    rules: {
      '@eslint-react/error-boundaries': 'off',
      '@eslint-react/exhaustive-deps': 'off',
      '@eslint-react/purity': 'off',
      '@eslint-react/rules-of-hooks': 'off',
      '@eslint-react/set-state-in-effect': 'off',
      '@eslint-react/set-state-in-render': 'off',
      '@eslint-react/static-components': 'off',
      '@eslint-react/unsupported-syntax': 'off',
      '@eslint-react/use-memo': 'off',
    },
  },

  // React Compiler: react-hook-form's watch() is incompatible. Use useWatch.
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'react-hooks': reactHooks },
    rules: {
      'react-hooks/incompatible-library': 'error',
    },
  },

  // Complexity and size budgets.
  {
    files: ['src/**/*.{ts,tsx}'],
    extends: [sonarjs.configs.recommended],
    rules: {
      'max-depth': ['error', 3],
      'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
      'max-lines-per-function': ['error', { max: 120, skipBlankLines: true, skipComments: true }],
      'max-nested-callbacks': ['error', 3],
      'max-params': ['error', 4],
      'no-console': ['error', { allow: ['warn', 'error'] }],
      'sonarjs/cognitive-complexity': ['error', 10],
    },
  },

  // Import hygiene.
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: { 'import-x': importX },
    rules: {
      'import-x/no-cycle': ['error', { maxDepth: 5 }],
      'import-x/no-default-export': 'error',
      'import-x/no-duplicates': 'error',
    },
  },

  // Network access lives in one shared client.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': fetchRestrictionRule,
    },
  },
  {
    files: ['src/shared/http/**/*.{ts,tsx}'],
    rules: { 'no-restricted-globals': 'off' },
  },

  // react-hook-form belongs to form hooks; UI Components may import types only.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': formContextRestrictionRule,
    },
  },
  {
    files: ['src/features/*/components/**/*.{ts,tsx}', 'src/shared/components/**/*.{ts,tsx}'],
    ignores: ['**/*.test.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-restricted-imports': componentFormRestrictionRule,
    },
  },

  // Folder and feature boundaries.
  boundariesConfig,

  // Must be last: turns off stylistic rules that Prettier owns.
  eslintConfigPrettier,
])
