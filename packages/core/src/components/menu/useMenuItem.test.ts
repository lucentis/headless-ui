import { describe, it, expect, vi, beforeEach } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useMenu } from './useMenu'
import { useMenuItem } from './useMenuItem'
import { provideMenuContext } from './MenuContext'

function createHost(
    menuProps: Parameters<typeof useMenu>[0] = { defaultOpen: true },
    itemProps: Parameters<typeof useMenuItem>[0] = { value: 'item-1' },
) {
    let exposedMenu: ReturnType<typeof useMenu>
    let exposedItem: ReturnType<typeof useMenuItem>

    const Host = defineComponent({
        setup() {
            exposedMenu = useMenu(menuProps)
            exposedItem = useMenuItem(itemProps, exposedMenu)
        },
        template: '<div />',
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return {
        wrapper,
        get menu() {
            return exposedMenu
        },
        get state() {
            return exposedItem.state
        },
        get bindings() {
            return exposedItem.bindings
        },
    }
}

describe('useMenuItem', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    describe('state', () => {
        it('isHighlighted reflects menu highlight state', async () => {
            const { menu, state, wrapper } = createHost()

            expect(state.isHighlighted).toBe(false)

            menu.actions.highlight('item-1')
            await nextTick()

            expect(state.isHighlighted).toBe(true)

            wrapper.unmount()
        })

        it('isDisabled defaults to false', () => {
            const { state, wrapper } = createHost()

            expect(state.isDisabled).toBe(false)

            wrapper.unmount()
        })

        it('isDisabled reflects the disabled prop', () => {
            const { state, wrapper } = createHost({}, { value: 'item-1', disabled: true })

            expect(state.isDisabled).toBe(true)

            wrapper.unmount()
        })

        it('isDisabled reacts to changes', async () => {
            const disabled = ref(false)
            const { state, wrapper } = createHost({}, { value: 'item-1', disabled })

            expect(state.isDisabled).toBe(false)

            disabled.value = true
            await nextTick()

            expect(state.isDisabled).toBe(true)

            wrapper.unmount()
        })
    })

    describe('bindings', () => {
        it('provides a unique id', () => {
            const { bindings, wrapper } = createHost()

            expect(typeof bindings.root.id).toBe('string')
            expect(bindings.root.id.length).toBeGreaterThan(0)

            wrapper.unmount()
        })

        it('role is menuitem', () => {
            const { bindings, wrapper } = createHost()

            expect(bindings.root.role).toBe('menuitem')

            wrapper.unmount()
        })

        it('aria-disabled reflects disabled state', async () => {
            const disabled = ref(false)
            const { bindings, wrapper } = createHost({}, { value: 'item-1', disabled })

            expect(bindings.root['aria-disabled']).toBeUndefined()

            disabled.value = true
            await nextTick()

            expect(bindings.root['aria-disabled']).toBe(true)

            wrapper.unmount()
        })

        it('data-disabled reflects disabled state', async () => {
            const disabled = ref(false)
            const { bindings, wrapper } = createHost({}, { value: 'item-1', disabled })

            expect(bindings.root['data-disabled']).toBeUndefined()

            disabled.value = true
            await nextTick()

            expect(bindings.root['data-disabled']).toBe('')

            wrapper.unmount()
        })

        it('data-highlighted reflects menu highlight state', async () => {
            const { menu, bindings, wrapper } = createHost()

            expect(bindings.root['data-highlighted']).toBeUndefined()

            menu.actions.highlight('item-1')
            await nextTick()

            expect(bindings.root['data-highlighted']).toBe('')

            wrapper.unmount()
        })

        it('onPointerenter highlights the item', async () => {
            const { menu, bindings, wrapper } = createHost()

            bindings.root.onPointerenter()
            await nextTick()

            expect(menu.state.highlightValue).toBe('item-1')

            wrapper.unmount()
        })
    })

    describe('onClick', () => {
        it('runs the callback with the click event', () => {
            const onClick = vi.fn()
            const { bindings, wrapper } = createHost({}, { value: 'item-1', onClick })
            const event = new MouseEvent('click', { cancelable: true })

            bindings.root.onClick(event)

            expect(onClick).toHaveBeenCalledOnce()
            expect(onClick).toHaveBeenCalledWith(event)

            wrapper.unmount()
        })

        it('closes the menu when the item is activated', async () => {
            const { menu, bindings, wrapper } = createHost()

            expect(menu.state.isOpen).toBe(true)

            bindings.root.onClick(new MouseEvent('click', { cancelable: true }))
            await nextTick()

            expect(menu.state.isOpen).toBe(false)

            wrapper.unmount()
        })

        it('does not close the menu when the callback calls preventDefault', async () => {
            const onClick = vi.fn((event: MouseEvent) => {
                event.preventDefault()
            })

            const { menu, bindings, wrapper } = createHost({ defaultOpen: true }, { value: 'item-1', onClick })

            bindings.root.onClick(new MouseEvent('click', { cancelable: true }))
            await nextTick()

            expect(onClick).toHaveBeenCalledOnce()
            expect(menu.state.isOpen).toBe(true)

            wrapper.unmount()
        })

        it('runs the callback but does not close the menu when disabled', async () => {
            const onClick = vi.fn()
            const { menu, bindings, wrapper } = createHost(
                { defaultOpen: true },
                { value: 'item-1', disabled: true, onClick },
            )

            bindings.root.onClick(new MouseEvent('click', { cancelable: true }))
            await nextTick()

            expect(onClick).toHaveBeenCalledOnce()
            expect(menu.state.isOpen).toBe(true)

            wrapper.unmount()
        })
    })

    describe('registration', () => {
        it('registers the item when mounted', async () => {
            const { menu, wrapper } = createHost()

            menu.actions.highlight('item-1')
            await nextTick()

            expect(menu.state.highlightValue).toBe('item-1')

            wrapper.unmount()
        })

        it('unregisters the item when unmounted', async () => {
            const { menu, wrapper } = createHost()

            wrapper.unmount()

            menu.actions.highlight('item-1')
            await nextTick()

            expect(menu.state.highlightValue).toBeNull()
        })
    })

    describe('context', () => {
        it('uses the provided menu context when the parent API is omitted', async () => {
            let exposedMenu: ReturnType<typeof useMenu>
            let exposedItem: ReturnType<typeof useMenuItem>

            const Child = defineComponent({
                setup() {
                    exposedItem = useMenuItem({ value: 'item-1' })
                },
                template: '<div />',
            })

            const Parent = defineComponent({
                components: { Child },
                setup() {
                    exposedMenu = useMenu()
                    provideMenuContext(exposedMenu)
                },
                template: '<Child />',
            })

            const wrapper = mount(Parent)

            exposedMenu!.actions.highlight('item-1')
            await nextTick()

            expect(exposedItem!.state.isHighlighted).toBe(true)

            wrapper.unmount()
        })
    })
})
