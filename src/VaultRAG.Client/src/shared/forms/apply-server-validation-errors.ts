import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'

import { isApiError } from '../http/errors'

function toCamelCase(field: string): string {
  return field
    .split('.')
    .map((segment) => segment.charAt(0).toLowerCase() + segment.slice(1))
    .join('.')
}

export function applyServerValidationErrors<T extends FieldValues>(
  form: UseFormReturn<T>,
  error: unknown,
): boolean {
  if (!isApiError(error)) {
    return false
  }

  const entries = Object.entries(error.validationErrors)

  if (entries.length === 0) {
    return false
  }

  for (const [field, messages] of entries) {
    const path = toCamelCase(field) as Path<T>
    form.setError(path, { type: 'server', message: messages.join(' ') || 'Invalid value.' })
  }

  return true
}
