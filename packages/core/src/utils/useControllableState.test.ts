import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { computed, defineComponent, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useControllableState } from './useControllableState'

function createHost<T>(options: Parameters<typeof useControllableState<T>>[0]) {
    let exposed: ReturnType<typeof useControllableState<T>>

    const Host = defineComponent({
        setup() {
            exposed = useControllableState(options)
        },
        template: '<div />',
    })

    mount(Host)
    return {
        get value() {
            return exposed.value
        },
        get setValue() {
            return exposed.setValue
        },
    }
}

describe('useControllableState', () => {
    describe('uncontrolled', () => {
        it('starts with defaultValue', () => {
            const { value } = createHost({ defaultValue: false })
            expect(value.value).toBe(false)
        })

        it('updates internal state on setValue', () => {
            const { value, setValue } = createHost({ defaultValue: false })

            setValue(true)

            expect(value.value).toBe(true)
        })

        it('calls onChange on setValue', () => {
            const onChange = vi.fn()
            const { setValue } = createHost({ defaultValue: false, onChange })

            setValue(true)

            expect(onChange).toHaveBeenCalledWith(true)
        })

        it('works with string type', () => {
            const { value, setValue } = createHost({ defaultValue: '' })

            setValue('tab-1')

            expect(value.value).toBe('tab-1')
        })

        it('works with array type', () => {
            const { value, setValue } = createHost<string[]>({ defaultValue: [] })

            setValue(['item-1', 'item-2'])

            expect(value.value).toEqual(['item-1', 'item-2'])
        })
    })

    describe('controlled', () => {
        it('reflects controlled value', () => {
            const controlled = ref('tab-1')
            const { value } = createHost({ value: controlled, defaultValue: '' })

            expect(value.value).toBe('tab-1')
        })

        it('reacts when controlled ref changes', () => {
            const controlled = ref('tab-1')
            const { value } = createHost({ value: controlled, defaultValue: '' })

            controlled.value = 'tab-2'

            expect(value.value).toBe('tab-2')
        })

        it('reflects a computed controlled value', () => {
            const source = ref('tab-1')
            const controlled = computed(() => source.value)
            const { value } = createHost({ value: controlled, defaultValue: '' })

            expect(value.value).toBe('tab-1')

            source.value = 'tab-2'

            expect(value.value).toBe('tab-2')
        })

        it('does not mutate internal state on setValue', () => {
            const controlled = ref('tab-1')
            const { value, setValue } = createHost({ value: controlled, defaultValue: '' })

            setValue('tab-2')

            expect(value.value).toBe('tab-1')
        })

        it('still calls onChange in controlled mode', () => {
            const onChange = vi.fn()
            const controlled = ref(false)
            const { setValue } = createHost({ value: controlled, defaultValue: false, onChange })

            setValue(true)

            expect(onChange).toHaveBeenCalledWith(true)
        })

        it('reflects external updates triggered by onChange', () => {
            const controlled = ref('tab-1')
            const onChange = vi.fn((next: string) => {
                controlled.value = next
            })
            const { value, setValue } = createHost({
                value: controlled,
                defaultValue: '',
                onChange,
            })

            setValue('tab-2')

            expect(onChange).toHaveBeenCalledWith('tab-2')
            expect(value.value).toBe('tab-2')
        })

        it('accepts a static value (non-ref)', () => {
            const { value } = createHost({ value: true, defaultValue: false })

            expect(value.value).toBe(true)
        })
    })

    describe('warnings', () => {
        let warnSpy: ReturnType<typeof vi.spyOn>

        beforeEach(() => {
            warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
        })

        afterEach(() => {
            warnSpy.mockRestore()
        })

        it('warns when controlled without onChange and the value would change', () => {
            const controlled = ref('tab-1')
            const { setValue } = createHost({ value: controlled, defaultValue: '' })

            setValue('tab-2')

            expect(warnSpy).toHaveBeenCalledTimes(1)
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('no change callback was provided'))
        })

        it('does not warn when controlled with onChange', () => {
            const controlled = ref('tab-1')
            const { setValue } = createHost({
                value: controlled,
                defaultValue: '',
                onChange: vi.fn(),
            })

            setValue('tab-2')

            expect(warnSpy).not.toHaveBeenCalled()
        })

        it('does not warn when uncontrolled without onChange', () => {
            const { setValue } = createHost({ defaultValue: '' })

            setValue('tab-1')

            expect(warnSpy).not.toHaveBeenCalled()
        })

        it('does not warn when the value does not change', () => {
            const controlled = ref('tab-1')
            const { setValue } = createHost({ value: controlled, defaultValue: '' })

            setValue('tab-1')

            expect(warnSpy).not.toHaveBeenCalled()
        })
    })
})
