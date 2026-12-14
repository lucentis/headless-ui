import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import Popover from './Popover.vue'
import PopoverTrigger from './PopoverTrigger.vue'
import PopoverContent from './PopoverContent.vue'

const mounted: VueWrapper[] = []

function mountPopover(
    props: Record<string, unknown> = {},
    triggerProps: Record<string, unknown> = {},
    contentProps: Record<string, unknown> = {},
) {
    const wrapper = mount(Popover, {
        props,
        attachTo: document.body,
        slots: {
            default: () => [
                h(PopoverTrigger, triggerProps, () => 'Trigger'),
                h(PopoverContent, contentProps, () => 'Content'),
            ],
        },
    })

    mounted.push(wrapper)
    return wrapper
}

afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('Popover', () => {
    describe('uncontrolled', () => {
        it('is closed by default', () => {
            const wrapper = mountPopover()

            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
            expect(wrapper.get('button').attributes('aria-expanded')).toBe('false')
        })

        it('supports defaultOpen', () => {
            const wrapper = mountPopover({ defaultOpen: true })

            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
            expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
        })

        it('toggles when the trigger is clicked', async () => {
            const wrapper = mountPopover()
            const trigger = wrapper.get('button')

            await trigger.trigger('click')
            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

            await trigger.trigger('click')
            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        })

        it('emits update:open', async () => {
            const onOpenChange = vi.fn()
            const wrapper = mountPopover({ 'onUpdate:open': onOpenChange })

            await wrapper.get('button').trigger('click')

            expect(onOpenChange).toHaveBeenCalledWith(true)
        })
    })

    describe('controlled', () => {
        it('does not change without updating the prop', async () => {
            const onOpenChange = vi.fn()
            const wrapper = mountPopover({ open: false, 'onUpdate:open': onOpenChange })

            await wrapper.get('button').trigger('click')

            expect(onOpenChange).toHaveBeenCalledWith(true)
            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        })

        it('reacts to prop changes', async () => {
            const wrapper = mountPopover({ open: false })

            await wrapper.setProps({ open: true })
            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

            await wrapper.setProps({ open: false })
            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        })
    })

    describe('accessibility wiring', () => {
        it('links the trigger to the content', () => {
            const wrapper = mountPopover({ defaultOpen: true })
            const trigger = wrapper.get('button')
            const content = wrapper.get('[role="dialog"]')

            expect(trigger.attributes('aria-haspopup')).toBe('dialog')
            expect(trigger.attributes('aria-controls')).toBe(content.attributes('id'))
            expect(content.attributes('aria-labelledby')).toBe(trigger.attributes('id'))
        })

        it('reflects the state in aria-expanded and data-state', async () => {
            const wrapper = mountPopover()
            const trigger = wrapper.get('button')

            expect(trigger.attributes('data-state')).toBe('closed')

            await trigger.trigger('click')

            expect(trigger.attributes('aria-expanded')).toBe('true')
            expect(trigger.attributes('data-state')).toBe('open')
            expect(wrapper.get('[role="dialog"]').attributes('data-state')).toBe('open')
        })

        it('generates distinct ids for trigger and content', () => {
            const wrapper = mountPopover({ defaultOpen: true })
            const triggerId = wrapper.get('button').attributes('id')
            const contentId = wrapper.get('[role="dialog"]').attributes('id')

            expect(triggerId).toBeTruthy()
            expect(contentId).toBeTruthy()
            expect(triggerId).not.toBe(contentId)
        })
    })

    describe('actions exposed through the slot', () => {
        it('exposes state and actions', async () => {
            const wrapper = mount(Popover, {
                attachTo: document.body,
                slots: {
                    default: ({
                        state,
                        actions,
                    }: {
                        state: { isOpen: boolean }
                        actions: {
                            open: () => void
                            close: () => void
                            toggle: () => void
                        }
                    }) => [
                        h('button', { id: 'open', onClick: actions.open }, 'Open'),
                        h('button', { id: 'close', onClick: actions.close }, 'Close'),
                        h('button', { id: 'toggle', onClick: actions.toggle }, 'Toggle'),
                        h('span', { id: 'state' }, String(state.isOpen)),
                        h(PopoverContent, null, () => 'Content'),
                    ],
                },
            })
            mounted.push(wrapper)

            expect(wrapper.get('#state').text()).toBe('false')

            await wrapper.get('#open').trigger('click')
            expect(wrapper.get('#state').text()).toBe('true')

            await wrapper.get('#close').trigger('click')
            expect(wrapper.get('#state').text()).toBe('false')

            await wrapper.get('#toggle').trigger('click')
            expect(wrapper.get('#state').text()).toBe('true')

            await wrapper.get('#toggle').trigger('click')
            expect(wrapper.get('#state').text()).toBe('false')
        })
    })

    describe('dismiss behavior', () => {
        it('closes on Escape', async () => {
            const wrapper = mountPopover()

            await wrapper.get('button').trigger('click')
            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

            document.dispatchEvent(
                new KeyboardEvent('keydown', {
                    key: 'Escape',
                    bubbles: true,
                }),
            )

            await nextTick()

            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        })

        it('closes when clicking outside the trigger and content', async () => {
            const wrapper = mountPopover()

            await wrapper.get('button').trigger('click')
            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

            const outside = document.createElement('div')
            document.body.appendChild(outside)

            outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

            await nextTick()

            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

            outside.remove()
        })

        it('does not close when clicking the trigger', async () => {
            const wrapper = mountPopover()
            const trigger = wrapper.get('button')

            await trigger.trigger('click')
            trigger.element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))

            await nextTick()

            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
        })
    })
})

describe('PopoverTrigger', () => {
    it('is a button of type button', () => {
        const wrapper = mountPopover()

        expect(wrapper.get('button').attributes('type')).toBe('button')
    })

    it('forwards class and attributes', () => {
        const wrapper = mountPopover(
            {},
            {
                class: 'trigger',
                'data-testid': 'trigger',
            },
        )

        const trigger = wrapper.get('button')

        expect(trigger.classes()).toContain('trigger')
        expect(trigger.attributes('data-testid')).toBe('trigger')
    })

    it('runs the user click handler and still toggles', async () => {
        const onClick = vi.fn()
        const wrapper = mountPopover({}, { onClick })

        await wrapper.get('button').trigger('click')

        expect(onClick).toHaveBeenCalledTimes(1)
        expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    })

    it('does not toggle when the user handler calls preventDefault', async () => {
        const onClick = vi.fn((event: MouseEvent) => event.preventDefault())
        const wrapper = mountPopover({}, { onClick })

        await wrapper.get('button').trigger('click')

        expect(onClick).toHaveBeenCalledTimes(1)
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })

    it('runs every handler when several listeners are bound', async () => {
        const first = vi.fn()
        const second = vi.fn()
        const wrapper = mountPopover({}, { onClick: [first, second] })

        await wrapper.get('button').trigger('click')

        expect(first).toHaveBeenCalledTimes(1)
        expect(second).toHaveBeenCalledTimes(1)
        expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    })

    it('throws outside a Popover', () => {
        expect(() => mount(PopoverTrigger)).toThrow('[headless-ui] usePopoverContext must be used within a Popover')
    })
})

describe('PopoverContent', () => {
    it('forwards class and attributes', () => {
        const wrapper = mountPopover({ defaultOpen: true }, {}, { class: 'content', 'data-testid': 'content' })

        const content = wrapper.get('[role="dialog"]')

        expect(content.classes()).toContain('content')
        expect(content.attributes('data-testid')).toBe('content')
    })

    it('is removed from the DOM once closed', async () => {
        const wrapper = mountPopover({ defaultOpen: true })

        await wrapper.get('button').trigger('click')

        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })

    it('throws outside a Popover', () => {
        expect(() => mount(PopoverContent)).toThrow('[headless-ui] usePopoverContext must be used within a Popover')
    })
})

describe('Popover v-model', () => {
    it('keeps a bound ref in sync in both directions', async () => {
        const open = ref(false)
        const Parent = defineComponent({
            setup() {
                return () =>
                    h(Popover, { open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value) }, () => [
                        h(PopoverTrigger, null, () => 'Trigger'),
                        h(PopoverContent, null, () => 'Content'),
                    ])
            },
        })
        const wrapper = mount(Parent, { attachTo: document.body })
        mounted.push(wrapper as unknown as VueWrapper)

        await wrapper.get('button').trigger('click')
        expect(open.value).toBe(true)
        expect(wrapper.text()).toContain('Content')

        open.value = false
        await nextTick()
        expect(wrapper.text()).not.toContain('Content')
    })
})
