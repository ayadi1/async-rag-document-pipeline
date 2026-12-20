export const fetchRestrictionRule = [
  'error',
  {
    name: 'fetch',
    message: 'Call fetch only from src/shared/http.',
  },
]

export const formContextRestrictionRule = [
  'error',
  {
    paths: [
      {
        name: 'react-hook-form',
        importNames: ['useFormContext'],
        message: 'Pass the form object as a prop; useFormContext is not compiler-safe.',
      },
    ],
  },
]

export const componentFormRestrictionRule = [
  'error',
  {
    paths: [
      {
        name: 'react-hook-form',
        allowTypeImports: true,
        message: 'UI Components may import react-hook-form types only; use a form hook.',
      },
    ],
  },
]
