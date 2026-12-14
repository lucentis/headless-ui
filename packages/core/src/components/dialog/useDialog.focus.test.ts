import { describe, it, expect, beforeEach } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useDialog } from './useDialog'

function createFocusHost(modal = true) {
    const Host = defineComponent({
        setup() {
            return useDialog({ modal })
        },
        template: `
            <div>
                <button ref="triggerRef" id="trigger">Trigger</button>

                <div v-if="state.isOpen" ref="contentRef" id="content">
                    <button id="first">First</button>
                    <button id="last">Last</button>
                </div>

                <button id="outside">Outside</button>
            </div>
        `,
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return {
        wrapper,
        open: () => wrapper.vm.actions.open(),
        close: () => wrapper.vm.actions.close(),
    }
}

describe('useDialog focus management', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('moves focus into a non-modal dialog and restores it on close', async () => {
        const { wrapper, open, close } = createFocusHost(false)

        const trigger = wrapper.get('#trigger').element as HTMLButtonElement

        trigger.focus()
        open()
        await nextTick()

        expect(document.activeElement).toBe(wrapper.get('#first').element)

        close()
        await nextTick()

        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('does not trap focus in a non-modal dialog', async () => {
        const { wrapper, open } = createFocusHost(false)

        open()
        await nextTick()

        const last = wrapper.get('#last').element as HTMLButtonElement
        last.focus()

        const event = new KeyboardEvent('keydown', {
            key: 'Tab',
            bubbles: true,
            cancelable: true,
        })

        document.dispatchEvent(event)

        expect(event.defaultPrevented).toBe(false)

        const outside = wrapper.get('#outside').element as HTMLButtonElement
        outside.focus()

        expect(document.activeElement).toBe(outside)
        wrapper.unmount()
    })

    it('keeps focus trapped in a modal dialog', async () => {
        const { wrapper, open } = createFocusHost()

        open()
        await nextTick()

        const first = wrapper.get('#first').element as HTMLButtonElement
        const last = wrapper.get('#last').element as HTMLButtonElement

        last.focus()

        const event = new KeyboardEvent('keydown', {
            key: 'Tab',
            bubbles: true,
            cancelable: true,
        })

        document.dispatchEvent(event)

        expect(event.defaultPrevented).toBe(true)
        expect(document.activeElement).toBe(first)
        wrapper.unmount()
    })

    it.each([true, false])(
        'restores focus to the trigger when it was not focused on open (modal: %s)',
        async (modal) => {
            const { wrapper, open, close } = createFocusHost(modal)

            open()
            await nextTick()

            close()
            await nextTick()

            expect(document.activeElement).toBe(wrapper.get('#trigger').element)
            wrapper.unmount()
        },
    )
})
