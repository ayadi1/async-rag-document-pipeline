import { act, renderHook, waitFor } from '@testing-library/react'
import { useForm } from 'react-hook-form'
import { describe, expect, it } from 'vitest'

import { ApiError } from '../http/errors'
import { applyServerValidationErrors } from './apply-server-validation-errors'

interface TestValues {
  readonly email: string
  readonly name: string
}

const EMAIL_MESSAGE = 'Must be a valid email.'

function useTestForm() {
  const form = useForm<TestValues>({ defaultValues: { email: '', name: '' } })
  form.register('email')
  form.register('name')
  return form
}

function validationError(errors: Record<string, string[]>): ApiError {
  return new ApiError({
    status: 422,
    code: 'validation',
    title: 'Validation failed',
    validationErrors: errors,
    traceId: null,
    body: null,
  })
}

describe('applyServerValidationErrors', () => {
  it('maps PascalCase server fields onto camelCase form fields', async () => {
    const { result } = renderHook(() => useTestForm())
    let applied = false

    act(() => {
      applied = applyServerValidationErrors(
        result.current,
        validationError({ Email: [EMAIL_MESSAGE] }),
      )
    })

    expect(applied).toBe(true)
    await waitFor(() => {
      expect(result.current.getFieldState('email').error?.message).toBe(EMAIL_MESSAGE)
    })
  })

  it('ignores errors that are not API errors', () => {
    const { result } = renderHook(() => useTestForm())

    expect(applyServerValidationErrors(result.current, new Error('boom'))).toBe(false)
  })

  it('ignores API errors without field validation', () => {
    const { result } = renderHook(() => useTestForm())

    expect(applyServerValidationErrors(result.current, validationError({}))).toBe(false)
  })
})
