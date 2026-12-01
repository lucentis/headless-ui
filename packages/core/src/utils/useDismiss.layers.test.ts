import { describe, it, expect, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useDismiss } from './useDismiss'

function createOverlay(options: { modal?: boolean } = {}) {
    const active = ref(true)
    const onDismiss = vi.fn(() => {
        active.value = false
    })
    const content = ref<HTMLElement | null>(null)

    const Host = defineComponent({
        setup() {
            useDismiss({
                active,
                targets: [content],
                modal: options.modal ?? false,
                onDismiss,
            })
        },
        template: '<div ref="content" />',
    })

    const wrapper = mount(Host, { attachTo: document.body })
    content.value = wrapper.element as HTMLElement

    return { wrapper, active, content, onDismiss }
}

describe('useDismiss layers', () => {
    it('only dismisses the topmost layer on Escape', () => {
        const first = createOverlay()
        const second = createOverlay()

        document.dispatchEvent(
            new KeyboardEvent('keydown', {
                key: 'Escape',
                bubbles: true,
            }),
        )

        expect(first.onDismiss).not.toHaveBeenCalled()
        expect(second.onDismiss).toHaveBeenCalledOnce()

        first.wrapper.unmount()
        second.wrapper.unmount()
    })

    it('does not dismiss lower layers when clicking inside the topmost layer', () => {
        const first = createOverlay()
        const second = createOverlay()

        second.content.value!.dispatchEvent(
            new MouseEvent('mousedown', {
                bubbles: true,
            }),
        )

        expect(first.onDismiss).not.toHaveBeenCalled()
        expect(second.onDismiss).not.toHaveBeenCalled()

        first.wrapper.unmount()
        second.wrapper.unmount()
    })

    it('does not dismiss lower layers when clicking outside a modal topmost layer', () => {
        const first = createOverlay()
        const second = createOverlay({ modal: true })
        const outside = document.createElement('button')

        document.body.appendChild(outside)
        outside.dispatchEvent(
            new MouseEvent('mousedown', {
                bubbles: true,
            }),
        )

        expect(first.onDismiss).not.toHaveBeenCalled()
        expect(second.onDismiss).toHaveBeenCalledOnce()

        first.wrapper.unmount()
        second.wrapper.unmount()
        outside.remove()
    })
})
