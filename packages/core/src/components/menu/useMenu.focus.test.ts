import { describe, it, expect, beforeEach } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useMenu } from './useMenu'
import { useMenuItem } from './useMenuItem'

// The content is rendered with v-if like a real consumer, so it is unmounted when the menu closes
function createHost() {
    let exposed: ReturnType<typeof useMenu>

    const Host = defineComponent({
        setup() {
            exposed = useMenu()
            const item = useMenuItem({ value: 'edit' }, exposed)
            return { menu: exposed, item }
        },
        template: `
            <div>
                <button data-test="trigger" :ref="menu.triggerRef" v-bind="menu.bindings.trigger">Options</button>
                <div v-if="menu.state.isPresent" data-test="content" :ref="menu.contentRef" v-bind="menu.bindings.content">
                    <div v-bind="item.bindings.root">Edit</div>
                </div>
            </div>
        `,
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return {
        wrapper,
        menu: exposed!,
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

describe('useMenu focus', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('moves the focus to the content itself when opening', async () => {
        const { wrapper, menu } = createHost()

        menu.actions.open()
        await flush()

        expect((document.activeElement as HTMLElement).dataset.test).toBe('content')
        wrapper.unmount()
    })

    it('restores focus to the trigger on Escape', async () => {
        const { wrapper, menu, trigger } = createHost()
        trigger.focus()
        menu.actions.open()
        await flush()

        pressEscape()
        await flush()

        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('restores focus to the trigger when the click did not focus it', async () => {
        const { wrapper, menu, trigger } = createHost()
        menu.actions.open()
        await flush()

        pressEscape()
        await flush()

        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('restores focus to the trigger when Tab closes the menu', async () => {
        const { wrapper, menu, trigger } = createHost()
        trigger.focus()
        menu.actions.open()
        await flush()

        menu.bindings.content.onKeydown(new KeyboardEvent('keydown', { key: 'Tab' }))
        await flush()

        expect(document.activeElement).toBe(trigger)
        wrapper.unmount()
    })

    it('does not steal the focus when it moved to another element', async () => {
        const { wrapper, menu, trigger } = createHost()
        const other = document.createElement('button')
        document.body.appendChild(other)

        trigger.focus()
        menu.actions.open()
        await flush()

        other.focus()
        menu.actions.close()
        await flush()

        expect(document.activeElement).toBe(other)
        wrapper.unmount()
    })

    it('clears the highlight when closed with Escape', async () => {
        const { wrapper, menu } = createHost()
        menu.actions.open()
        await flush()

        menu.actions.highlight('edit')
        expect(menu.state.highlightValue).toBe('edit')

        pressEscape()
        await flush()

        expect(menu.state.highlightValue).toBeNull()
        wrapper.unmount()
    })
})
