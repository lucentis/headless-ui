import { describe, it, expect, vi } from 'vitest'
import { defineComponent, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useDismiss } from './useDismiss'

function createOverlay(
    options: {
        modal?: boolean
        escape?: boolean
        parent?: HTMLElement
    } = {},
) {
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
                escape: options.escape ?? true,
                onDismiss,
            })
        },
        template: '<div ref="content" />',
    })

    const wrapper = mount(Host, {
        attachTo: options.parent ?? document.body,
    })
    content.value = wrapper.element as HTMLElement

    return { wrapper, active, content, onDismiss }
}

describe('useDismiss layers', () => {
    it('dismisses nested layers one at a time on Escape', () => {
        const dialog = createOverlay()
        const menu = createOverlay({
            parent: dialog.content.value!,
        })

        const dispatchEscape = () => {
            document.dispatchEvent(
                new KeyboardEvent('keydown', {
                    key: 'Escape',
                    bubbles: true,
                }),
            )
        }

        dispatchEscape()

        expect(menu.onDismiss).toHaveBeenCalledOnce()
        expect(menu.active.value).toBe(false)
        expect(dialog.onDismiss).not.toHaveBeenCalled()
        expect(dialog.active.value).toBe(true)

        dispatchEscape()

        expect(dialog.onDismiss).toHaveBeenCalledOnce()
        expect(dialog.active.value).toBe(false)

        menu.wrapper.unmount()
        dialog.wrapper.unmount()
    })

    it('does not dismiss lower layers when the topmost layer disables Escape', () => {
        const dialog = createOverlay()
        const menu = createOverlay({
            escape: false,
            parent: dialog.content.value!,
        })

        document.dispatchEvent(
            new KeyboardEvent('keydown', {
                key: 'Escape',
                bubbles: true,
            }),
        )

        expect(menu.onDismiss).not.toHaveBeenCalled()
        expect(dialog.onDismiss).not.toHaveBeenCalled()
        expect(menu.active.value).toBe(true)
        expect(dialog.active.value).toBe(true)

        menu.wrapper.unmount()
        dialog.wrapper.unmount()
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
