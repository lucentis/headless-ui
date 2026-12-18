import { shallowRef } from 'vue'
import type { ShallowRef } from 'vue'
import { warnDev } from './warnDev'

export interface UseRegistryReturn<T extends { value: string }> {
    registry: ShallowRef<T[]>
    register: (item: T) => boolean
    unregister: (value: string) => void
    getItem: (value: string) => T | undefined
}

export function useRegistry<T extends { value: string }>(): UseRegistryReturn<T> {
    const registry = shallowRef<T[]>([])

    function register(item: T): boolean {
        if (registry.value.some((i) => i.value === item.value)) {
            warnDev(
                'useRegistry()',
                `An item with the value "${item.value}" is already registered. Values must be unique, the duplicate is ignored.`,
            )
            return false
        }

        registry.value = [...registry.value, item]
        return true
    }

    function unregister(value: string): void {
        registry.value = registry.value.filter((item) => item.value !== value)
    }

    function getItem(value: string): T | undefined {
        return registry.value.find((item) => item.value === value)
    }

    return { registry, register, unregister, getItem }
}
