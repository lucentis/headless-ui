import { describe, it, expect, beforeEach } from 'vitest'
import { computed, defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useSelect } from './useSelect'
import { SelectInternalKey } from '../../keys/internal-keys'

function createFocusHost() {
    let api: ReturnType<typeof useSelect>

    const Host = defineComponent({
        setup() {
            api = useSelect()

            api[SelectInternalKey].registerOption({
                value: 'fr',
                id: 'select-option-fr',
                disabled: computed(() => false),
                label: 'French',
            })

            return { select: api }
        },
        template: `
            <div>
                <button data-test="trigger" :ref="select.triggerRef" v-bind="select.bindings.trigger">
                    Trigger
                </button>

                <div
                    v-if="select.state.isOpen"
                    data-test="content"
                    :ref="select.contentRef"
                    v-bind="select.bindings.content"
                >
                    <button data-test="option" @click="select.actions.select('fr')">
                        French
                    </button>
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

describe('useSelect focus', () => {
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

    it('restores focus to the trigger after selecting an option', async () => {
        const { wrapper, api, trigger } = createFocusHost()

        trigger.focus()
        api.actions.open()
        await flush()

        wrapper.get('[data-test="option"]').trigger('click')
        await flush()

        expect(api.state.value).toBe('fr')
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
