import { useFormContext } from 'react-hook-form'

export function useFormFromContext() {
  return useFormContext<{ name: string }>()
}
