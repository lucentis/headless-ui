import { useId as useVueId } from 'vue'

export function useId(prefix = 'headless'): string {
    const id = useVueId()

    return `${prefix}-${id}`
}
