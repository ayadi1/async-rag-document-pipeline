import { useForm } from 'react-hook-form'

export function useWatchedName() {
  const { watch } = useForm<{ name: string }>()
  return watch('name')
}
