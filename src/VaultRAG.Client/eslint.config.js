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

export default defineConfig([
  globalIgnores(['dist', 'coverage', 'node_modules', 'tooling/eslint/fixtures/**']),

  // Config files and scripts run in Node.
  {
    files: ['*.{js,mjs,cjs}', 'tooling/**/*.{js,mjs}', 'vite.config.ts'],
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

  // Only the API slice talks to the network.
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-globals': [
        'error',
        {
          name: 'fetch',
          message: 'Call fetch only from src/features/*/api.',
        },
      ],
    },
  },
  {
    files: ['src/features/*/api/**/*.{ts,tsx}'],
    rules: { 'no-restricted-globals': 'off' },
  },

  // Folder and feature boundaries.
  boundariesConfig,

  // Must be last: turns off stylistic rules that Prettier owns.
  eslintConfigPrettier,
])
