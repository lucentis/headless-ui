import { describe, it, expect, beforeEach } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useMenu } from './useMenu'
import { useMenuItem } from './useMenuItem'
import { provideMenuContext } from './MenuContext'

// The items are mounted with the content (v-if), like a real consumer, so they register after the menu opens
const Item = defineComponent({
    props: { value: { type: String, required: true } },
    setup(props) {
        return { item: useMenuItem({ value: props.value }) }
    },
    template: '<div v-bind="item.bindings.root"><slot /></div>',
})

function createHost() {
    let exposed: ReturnType<typeof useMenu>

    const Host = defineComponent({
        components: { Item },
        setup() {
            exposed = useMenu()
            provideMenuContext(exposed)
            return { menu: exposed }
        },
        template: `
            <div>
                <button data-test="trigger" :ref="menu.triggerRef" v-bind="menu.bindings.trigger">Options</button>
                <div v-if="menu.state.isPresent" :ref="menu.contentRef" v-bind="menu.bindings.content">
                    <Item value="edit">Edit</Item>
                    <Item value="share">Share</Item>
                    <Item value="delete">Delete</Item>
                </div>
            </div>
        `,
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return { wrapper, menu: exposed! }
}

async function flush() {
    await nextTick()
    await nextTick()
    await nextTick()
}

describe('useMenu trigger keyboard', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('opens with the first item highlighted on ArrowDown', async () => {
        const { wrapper, menu } = createHost()

        menu.bindings.trigger.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }))
        await flush()

        expect(menu.state.isOpen).toBe(true)
        expect(menu.state.highlightValue).toBe('edit')
        wrapper.unmount()
    })

    it('opens with the last item highlighted on ArrowUp', async () => {
        const { wrapper, menu } = createHost()

        menu.bindings.trigger.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowUp' }))
        await flush()

        expect(menu.state.isOpen).toBe(true)
        expect(menu.state.highlightValue).toBe('delete')
        wrapper.unmount()
    })

    it('prevents the default of the arrow keys', () => {
        const { wrapper, menu } = createHost()
        const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true })

        menu.bindings.trigger.onKeydown(event)

        expect(event.defaultPrevented).toBe(true)
        wrapper.unmount()
    })

    it('ignores the other keys', async () => {
        const { wrapper, menu } = createHost()
        const event = new KeyboardEvent('keydown', { key: 'a', cancelable: true })

        menu.bindings.trigger.onKeydown(event)
        await flush()

        expect(event.defaultPrevented).toBe(false)
        expect(menu.state.isOpen).toBe(false)
        wrapper.unmount()
    })

    it.each([
        ['Enter', 'Enter'],
        ['Space', ' '],
    ])('opens with the first item highlighted on %s', async (_name, key) => {
        const { wrapper, menu } = createHost()

        menu.bindings.trigger.onKeydown(new KeyboardEvent('keydown', { key }))
        await flush()

        expect(menu.state.isOpen).toBe(true)
        expect(menu.state.highlightValue).toBe('edit')
        wrapper.unmount()
    })

    it.each(['Enter', ' '])('prevents the native click of the button on %j', (key) => {
        const { wrapper, menu } = createHost()
        const event = new KeyboardEvent('keydown', { key, cancelable: true })

        menu.bindings.trigger.onKeydown(event)

        expect(event.defaultPrevented).toBe(true)
        wrapper.unmount()
    })

    it('does not handle the keys when the menu is already open', async () => {
        const { wrapper, menu } = createHost()
        menu.actions.open()
        await flush()

        const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
        menu.bindings.trigger.onKeydown(event)

        expect(event.defaultPrevented).toBe(false)
        expect(menu.state.isOpen).toBe(true)
        wrapper.unmount()
    })

    it('opens without highlight on a click', async () => {
        const { wrapper, menu } = createHost()

        menu.bindings.trigger.onClick()
        await flush()

        expect(menu.state.isOpen).toBe(true)
        expect(menu.state.highlightValue).toBeNull()
        wrapper.unmount()
    })

    it('closes on a click when already open', async () => {
        const { wrapper, menu } = createHost()
        menu.actions.open()
        await flush()

        menu.bindings.trigger.onClick()
        await flush()

        expect(menu.state.isOpen).toBe(false)
        wrapper.unmount()
    })

    it('does not keep a highlight for a later pointer opening', async () => {
        const { wrapper, menu } = createHost()

        menu.bindings.trigger.onKeydown(new KeyboardEvent('keydown', { key: 'ArrowDown' }))
        await flush()
        menu.actions.close()
        await flush()

        menu.bindings.trigger.onClick()
        await flush()

        expect(menu.state.highlightValue).toBeNull()
        wrapper.unmount()
    })
})
