import { describe, it, expect, beforeEach } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { usePopover } from './usePopover'

// The content is rendered with v-if like a real consumer, so it is unmounted when the popover closes
function createHost() {
    let exposed: ReturnType<typeof usePopover>

    const Host = defineComponent({
        setup() {
            exposed = usePopover()
            return { popover: exposed }
        },
        template: `
            <div>
                <button data-test="trigger" :ref="popover.triggerRef" v-bind="popover.bindings.trigger">Trigger</button>
                <div v-if="popover.state.isPresent" :ref="popover.contentRef" v-bind="popover.bindings.content">
                    <button data-test="inner">Inner</button>
                </div>
            </div>
        `,
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return {
        wrapper,
        actions: exposed!.actions,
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

describe('usePopover focus with unmounted content', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('restores focus to the trigger on Escape', async () => {
        const { wrapper, actions, trigger } = createHost()
        trigger.focus()
        actions.open()
        await flush()

        expect((document.activeElement as HTMLElement).dataset.test).toBe('inner')

        pressEscape()
        await flush()

        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('restores focus to the trigger when the click did not focus it', async () => {
        const { wrapper, actions, trigger } = createHost()
        actions.open()
        await flush()

        pressEscape()
        await flush()

        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('does not restore focus when it moved to another element', async () => {
        const { wrapper, actions, trigger } = createHost()
        const other = document.createElement('button')
        document.body.appendChild(other)

        trigger.focus()
        actions.open()
        await flush()

        other.focus()
        actions.close()
        await flush()

        expect(document.activeElement).toBe(other)
        wrapper.unmount()
    })
})
