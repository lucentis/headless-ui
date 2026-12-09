import { describe, it, expect, vi } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useEscape } from './useEscape'
import { useLayer } from './useLayer'

function createHost(active: boolean, onEscape: () => void) {
    const activeRef = ref(active)

    const Host = defineComponent({
        setup() {
            useEscape({ active: activeRef, onEscape })
        },
        template: '<div />',
    })

    const wrapper = mount(Host, { attachTo: document.body })
    return { wrapper, active: activeRef }
}

describe('useEscape', () => {
    it('calls onEscape when Escape is pressed and active', async () => {
        const onEscape = vi.fn()
        const { wrapper } = createHost(true, onEscape)

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(onEscape).toHaveBeenCalledTimes(1)
        wrapper.unmount()
    })

    it('does not call onEscape when inactive', async () => {
        const onEscape = vi.fn()
        const { wrapper } = createHost(false, onEscape)

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(onEscape).not.toHaveBeenCalled()
        wrapper.unmount()
    })

    it('does not call onEscape for other keys', async () => {
        const onEscape = vi.fn()
        const { wrapper } = createHost(true, onEscape)

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
        expect(onEscape).not.toHaveBeenCalled()
        wrapper.unmount()
    })

    it('starts listening when active becomes true', async () => {
        const onEscape = vi.fn()
        const { wrapper, active } = createHost(false, onEscape)

        active.value = true
        await nextTick()
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(onEscape).toHaveBeenCalledTimes(1)
        wrapper.unmount()
    })

    it('stops listening when active becomes false', async () => {
        const onEscape = vi.fn()
        const { wrapper, active } = createHost(true, onEscape)

        active.value = false
        await nextTick()
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(onEscape).not.toHaveBeenCalled()
        wrapper.unmount()
    })

    it('stops listening on unmount', async () => {
        const onEscape = vi.fn()
        const { wrapper } = createHost(true, onEscape)

        wrapper.unmount()
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(onEscape).not.toHaveBeenCalled()
    })

    it('does not call onEscape when another layer is above', () => {
        const onEscape = vi.fn()

        const Host = defineComponent({
            setup() {
                const lowerLayer = useLayer({ active: ref(true) })
                useLayer({ active: ref(true) })

                useEscape({
                    active: ref(true),
                    onEscape,
                    layer: lowerLayer,
                })
            },
            template: '<div />',
        })

        const wrapper = mount(Host, { attachTo: document.body })

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
        expect(onEscape).not.toHaveBeenCalled()

        wrapper.unmount()
    })

    it('stops propagation when Escape is handled', () => {
        const onEscape = vi.fn()
        const { wrapper } = createHost(true, onEscape)
        const event = new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })
        const stopPropagation = vi.spyOn(event, 'stopPropagation')

        document.dispatchEvent(event)

        expect(stopPropagation).toHaveBeenCalledTimes(1)
        wrapper.unmount()
    })
})
