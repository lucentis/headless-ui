import { describe, it, expect, beforeEach } from 'vitest'
import { computed, defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useMenu } from './useMenu'
import { MenuInternalKey } from '../../keys/internal-keys'

function createFocusHost() {
    let api: ReturnType<typeof useMenu>

    const Host = defineComponent({
        setup() {
            api = useMenu()

            api[MenuInternalKey].registerItem({
                value: 'item',
                id: 'menu-item',
                disabled: computed(() => false),
                onClick: () => api.actions.close(),
            })

            return { menu: api }
        },
        template: `
            <div>
                <button data-test="trigger" :ref="menu.triggerRef" v-bind="menu.bindings.trigger">
                    Trigger
                </button>

                <div
                    v-if="menu.state.isOpen"
                    data-test="content"
                    :ref="menu.contentRef"
                    v-bind="menu.bindings.content"
                >
                    <button data-test="item">Item</button>
                </div>

                <button data-test="outside">Outside</button>
            </div>
        `,
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return {
        wrapper,
        api: api!,
        trigger: wrapper.get('[data-test="trigger"]').element as HTMLButtonElement,
        outside: wrapper.get('[data-test="outside"]').element as HTMLButtonElement,
    }
}

async function flush() {
    await nextTick()
    await nextTick()
}

function pressEscape() {
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
}

describe('useMenu focus', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('restores focus to the trigger on Escape', async () => {
        const { wrapper, api, trigger } = createFocusHost()

        trigger.focus()
        api.actions.open()
        await flush()

        expect(document.activeElement).toBe(wrapper.get('[data-test="content"]').element)

        pressEscape()
        await flush()

        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('restores focus to the trigger after item activation', async () => {
        const { wrapper, api, trigger } = createFocusHost()

        trigger.focus()
        api.actions.open()
        await flush()

        api.actions.highlight('item')
        wrapper
            .get('[data-test="content"]')
            .element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
        await flush()

        expect(api.state.isOpen).toBe(false)
        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('does not restore focus after an outside click', async () => {
        const { wrapper, api, trigger, outside } = createFocusHost()

        trigger.focus()
        api.actions.open()
        await flush()

        outside.dispatchEvent(new Event('pointerdown', { bubbles: true }))
        outside.focus()
        await flush()

        expect(api.state.isOpen).toBe(false)
        expect(document.activeElement).toBe(outside)
        wrapper.unmount()
    })

    it('does not restore focus when closed with Tab', async () => {
        const { wrapper, api, trigger, outside } = createFocusHost()

        trigger.focus()
        api.actions.open()
        await flush()

        wrapper
            .get('[data-test="content"]')
            .element.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true }))
        outside.focus()
        await flush()

        expect(api.state.isOpen).toBe(false)
        expect(document.activeElement).toBe(outside)
        wrapper.unmount()
    })
})
