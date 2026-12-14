import { describe, it, expect, vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { useRegistry } from './useRegistry'

interface TestItem {
    value: string
    id: string
    disabled: boolean
}

function createHost() {
    let exposed: ReturnType<typeof useRegistry<TestItem>>

    const Host = defineComponent({
        setup() {
            exposed = useRegistry<TestItem>()
        },
        template: '<div />',
    })

    mount(Host)
    return {
        get registry() {
            return exposed.registry
        },
        get register() {
            return exposed.register
        },
        get unregister() {
            return exposed.unregister
        },
        get getItem() {
            return exposed.getItem
        },
    }
}

describe('useRegistry', () => {
    describe('register', () => {
        it('adds an item to the registry and returns true', () => {
            const { register, registry } = createHost()
            const registered = register({ value: 'a', id: 'id-a', disabled: false })

            expect(registered).toBe(true)
            expect(registry.value).toHaveLength(1)
            expect(registry.value[0].value).toBe('a')
        })

        it('preserves insertion order', () => {
            const { register, registry } = createHost()
            register({ value: 'a', id: 'id-a', disabled: false })
            register({ value: 'b', id: 'id-b', disabled: false })
            register({ value: 'c', id: 'id-c', disabled: false })
            expect(registry.value.map((i) => i.value)).toEqual(['a', 'b', 'c'])
        })

        it('warns, returns false and does not add duplicate values', () => {
            const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
            const { register, registry } = createHost()

            register({ value: 'a', id: 'id-a', disabled: false })
            const registered = register({ value: 'a', id: 'id-a-2', disabled: false })

            expect(registered).toBe(false)
            expect(registry.value).toHaveLength(1)
            expect(registry.value[0].id).toBe('id-a')
            expect(warnSpy).toHaveBeenCalledTimes(1)
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('already registered'))

            warnSpy.mockRestore()
        })

        it('does not remove the original item when a duplicate is unmounted', () => {
            const { register, unregister, registry } = createHost()

            const originalRegistered = register({ value: 'a', id: 'id-a', disabled: false })
            const duplicateRegistered = register({ value: 'a', id: 'id-a-2', disabled: false })

            if (duplicateRegistered) {
                unregister('a')
            }

            expect(originalRegistered).toBe(true)
            expect(duplicateRegistered).toBe(false)
            expect(registry.value).toHaveLength(1)
            expect(registry.value[0].id).toBe('id-a')
        })
    })

    describe('unregister', () => {
        it('removes item by value', () => {
            const { register, unregister, registry } = createHost()
            register({ value: 'a', id: 'id-a', disabled: false })
            register({ value: 'b', id: 'id-b', disabled: false })
            unregister('a')
            expect(registry.value).toHaveLength(1)
            expect(registry.value[0].value).toBe('b')
        })

        it('does nothing for unknown value', () => {
            const { register, unregister, registry } = createHost()
            register({ value: 'a', id: 'id-a', disabled: false })
            unregister('unknown')
            expect(registry.value).toHaveLength(1)
        })
    })

    describe('getItem', () => {
        it('returns item by value', () => {
            const { register, getItem } = createHost()
            register({ value: 'a', id: 'id-a', disabled: false })
            expect(getItem('a')?.id).toBe('id-a')
        })

        it('returns undefined for unknown value', () => {
            const { getItem } = createHost()
            expect(getItem('unknown')).toBeUndefined()
        })
    })
})
