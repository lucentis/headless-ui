import { describe, it, expect, beforeEach } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useSelect } from './useSelect'
import { useSelectOption } from './useSelectOption'

// The content is rendered with v-if like a real consumer, so it is unmounted when the select closes
function createHost() {
    let exposed: ReturnType<typeof useSelect>

    const Host = defineComponent({
        setup() {
            exposed = useSelect()
            const option = useSelectOption({ value: 'fr', label: 'French' }, exposed)
            return { select: exposed, option }
        },
        template: `
            <div>
                <button data-test="trigger" :ref="select.triggerRef" v-bind="select.bindings.trigger">Select</button>
                <div v-if="select.state.isPresent" data-test="content" :ref="select.contentRef" v-bind="select.bindings.content">
                    <div v-bind="option.bindings.root">French</div>
                </div>
            </div>
        `,
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return {
        wrapper,
        select: exposed!,
        trigger: wrapper.find('[data-test="trigger"]').element as HTMLElement,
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

    it('moves the focus to the content itself when opening', async () => {
        const { wrapper, select } = createHost()

        select.actions.open()
        await flush()

        expect((document.activeElement as HTMLElement).dataset.test).toBe('content')
        wrapper.unmount()
    })

    it('restores focus to the trigger when an option is selected with the keyboard', async () => {
        const { wrapper, select, trigger } = createHost()
        trigger.focus()
        select.actions.open()
        await flush()

        select.actions.highlight('fr')
        select.bindings.content.onKeydown(new KeyboardEvent('keydown', { key: 'Enter' }))
        await flush()

        expect(select.state.value).toBe('fr')
        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('restores focus to the trigger on Escape', async () => {
        const { wrapper, select, trigger } = createHost()
        select.actions.open()
        await flush()

        pressEscape()
        await flush()

        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('does not steal the focus when it moved to another element', async () => {
        const { wrapper, select, trigger } = createHost()
        const other = document.createElement('button')
        document.body.appendChild(other)

        trigger.focus()
        select.actions.open()
        await flush()

        other.focus()
        select.actions.close()
        await flush()

        expect(document.activeElement).toBe(other)
        wrapper.unmount()
    })
})
