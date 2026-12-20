import type { UseFormReturn } from 'react-hook-form'

interface TypeOnlyFormProps {
  readonly form: UseFormReturn<{ name: string }>
}

export function TypeOnlyForm({ form }: TypeOnlyFormProps) {
  return <input {...form.register('name')} />
}
