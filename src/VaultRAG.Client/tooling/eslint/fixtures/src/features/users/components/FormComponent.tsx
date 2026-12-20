import { useForm } from 'react-hook-form'

export function FormComponent() {
  const form = useForm<{ name: string }>()
  return <input {...form.register('name')} />
}
