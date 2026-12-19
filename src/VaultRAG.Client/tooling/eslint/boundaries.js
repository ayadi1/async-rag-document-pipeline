import boundaries from 'eslint-plugin-boundaries'

//   app -> pages/features
//   page -> its own feature's components/hooks/api, feature types, shared
//   component -> its own feature's components and types, shared
//   feature-hooks -> its own feature's api and types, shared
//   feature-api -> its own feature's types, shared
//   shared -> shared
// A feature must never reach into another feature's internals.
export const boundariesSettings = {
  'boundaries/elements': [
    { type: 'app', pattern: 'src/app' },
    { type: 'page', pattern: 'src/features/*/pages', capture: ['feature'] },
    { type: 'component', pattern: 'src/features/*/components', capture: ['feature'] },
    { type: 'feature-hooks', pattern: 'src/features/*/hooks', capture: ['feature'] },
    { type: 'feature-api', pattern: 'src/features/*/api', capture: ['feature'] },
    { type: 'feature', pattern: 'src/features/*', capture: ['feature'] },
    { type: 'shared', pattern: 'src/shared' },
  ],
  'boundaries/files': [
    { pattern: 'src/features/*/types.ts', category: 'feature-types' },
    { pattern: 'src/main.tsx', category: 'entry' },
  ],
  'boundaries/ignore': ['src/**/*.css'],
  'import/resolver': { typescript: { alwaysTryTypes: true } },
  'import-x/resolver': { typescript: { alwaysTryTypes: true } },
}

const sameFeature = (type) => ({
  element: {
    type,
    captured: { feature: '{{ from.element.captured.feature }}' },
  },
})

const featureTypes = { file: { categories: ['feature-types'] } }

export const dependencyPolicies = [
  {
    from: { element: { type: 'app' } },
    allow: {
      to: {
        element: {
          types: ['app', 'page', 'component', 'feature', 'feature-hooks', 'feature-api', 'shared'],
        },
      },
    },
  },
  { from: { element: { type: 'page' } }, allow: { to: { element: { type: 'shared' } } } },
  { from: { element: { type: 'page' } }, allow: { to: featureTypes } },
  { from: { element: { type: 'page' } }, allow: { to: sameFeature('component') } },
  { from: { element: { type: 'page' } }, allow: { to: sameFeature('feature-hooks') } },
  { from: { element: { type: 'page' } }, allow: { to: sameFeature('feature-api') } },
  {
    from: { element: { type: 'component' } },
    allow: { to: { element: { type: 'shared' } } },
  },
  { from: { element: { type: 'component' } }, allow: { to: featureTypes } },
  {
    from: { element: { type: 'component' } },
    allow: { to: sameFeature('component') },
  },
  {
    from: { element: { type: 'feature-hooks' } },
    allow: { to: { element: { type: 'shared' } } },
  },
  { from: { element: { type: 'feature-hooks' } }, allow: { to: featureTypes } },
  {
    from: { element: { type: 'feature-hooks' } },
    allow: { to: sameFeature('feature-api') },
  },
  {
    from: { element: { type: 'feature-api' } },
    allow: { to: { element: { type: 'shared' } } },
  },
  { from: { element: { type: 'feature-api' } }, allow: { to: featureTypes } },
  { from: { element: { type: 'feature' } }, allow: { to: { element: { type: 'shared' } } } },
  { from: { element: { type: 'feature' } }, allow: { to: featureTypes } },
  { from: { element: { type: 'feature' } }, allow: { to: sameFeature('page') } },
  { from: { element: { type: 'feature' } }, allow: { to: sameFeature('component') } },
  { from: { element: { type: 'feature' } }, allow: { to: sameFeature('feature-hooks') } },
  { from: { element: { type: 'shared' } }, allow: { to: { element: { type: 'shared' } } } },
  {
    from: { file: { categories: ['entry'] } },
    allow: { to: { element: { types: ['app', 'shared'] } } },
  },
]

export const boundariesConfig = {
  files: ['src/**/*.{ts,tsx}'],
  plugins: { boundaries },
  settings: boundariesSettings,
  rules: {
    'boundaries/dependencies': ['error', { default: 'disallow', policies: dependencyPolicies }],
    'boundaries/no-unknown-dependencies': 'error',
  },
}
