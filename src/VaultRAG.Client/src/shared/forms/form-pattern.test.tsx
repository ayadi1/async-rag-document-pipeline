import '@testing-library/jest-dom/vitest'
import { zodResolver } from '@hookform/resolvers/zod'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useForm, useWatch } from 'react-hook-form'
import type { UseFormReturn } from 'react-hook-form'
import { describe, expect, it, vi } from 'vitest'
import { z } from 'zod'

const NAME_LABEL = 'Name'
const INVALID_NAME = 'A'
const VALID_NAME = 'Ada'
const ERROR_MESSAGE = 'Enter at least two characters.'

const schema = z.object({
  name: z.string().min(2, ERROR_MESSAGE),
})

type Values = z.infer<typeof schema>

function useNameForm() {
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { name: '' },
    mode: 'onChange',
  })
  const name = useWatch({ control: form.control, name: 'name' })
  const errorMessage = form.formState.errors.name?.message

  return { form, name, errorMessage }
}

interface NameFormProps {
  readonly form: UseFormReturn<Values>
  readonly name: string
  readonly errorMessage: string | undefined
  readonly onValid: (values: Values) => void
}

function NameForm({ form, name, errorMessage, onValid }: NameFormProps) {
  return (
    <form
      onSubmit={(event) => {
        void form.handleSubmit(onValid)(event)
      }}
    >
      <label htmlFor="name">{NAME_LABEL}</label>
      <input id="name" {...form.register('name')} />
      <p>{name}</p>
      {errorMessage ? <p role="alert">{errorMessage}</p> : null}
      <button type="submit">Save</button>
    </form>
  )
}

interface HarnessProps {
  readonly onValid: (values: Values) => void
}

function Harness({ onValid }: HarnessProps) {
  const { form, name, errorMessage } = useNameForm()

  return <NameForm form={form} name={name} errorMessage={errorMessage} onValid={onValid} />
}

describe('form pattern', () => {
  it('watches the field, validates with the schema and submits valid values', async () => {
    const user = userEvent.setup()
    const onValid = vi.fn<(values: Values) => void>()
    render(<Harness onValid={onValid} />)

    await user.type(screen.getByLabelText(NAME_LABEL), INVALID_NAME)
    expect(await screen.findByRole('alert')).toHaveTextContent(ERROR_MESSAGE)

    await user.type(screen.getByLabelText(NAME_LABEL), VALID_NAME.slice(1))
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
    expect(screen.getByText(VALID_NAME)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Save' }))
    await waitFor(() => {
      expect(onValid).toHaveBeenCalled()
    })
    expect(onValid.mock.calls[0]?.[0]).toEqual({ name: VALID_NAME })
  })
})
