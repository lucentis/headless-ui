import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import Dialog from './Dialog.vue'
import DialogTrigger from './DialogTrigger.vue'
import DialogOverlay from './DialogOverlay.vue'
import DialogContent from './DialogContent.vue'

const mounted: VueWrapper[] = []

function mountDialog(
    props: Record<string, unknown> = {},
    triggerProps: Record<string, unknown> = {},
    overlayProps: Record<string, unknown> = {},
    contentProps: Record<string, unknown> = {},
) {
    const wrapper = mount(Dialog, {
        props,
        attachTo: document.body,
        slots: {
            default: ({ state, actions, bindings }) => [
                h(DialogTrigger, triggerProps, () => 'Trigger'),
                h(DialogOverlay, overlayProps),
                h(DialogContent, contentProps, () => [
                    h('h2', bindings.title, 'Dialog title'),
                    h('p', bindings.description, 'Dialog description'),
                    h('p', { id: 'dialog-state' }, state.isOpen ? 'Open' : 'Closed'),
                    h('button', { id: 'close', onClick: actions.close }, 'Close'),
                ]),
            ],
        },
    })

    mounted.push(wrapper)
    return wrapper
}

afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('Dialog', () => {
    describe('uncontrolled', () => {
        it('is closed by default', () => {
            const wrapper = mountDialog()

            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
            expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(false)
            expect(wrapper.get('button').attributes('aria-expanded')).toBe('false')
        })

        it('supports defaultOpen', () => {
            const wrapper = mountDialog({ defaultOpen: true })

            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
            expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(true)
            expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
        })

        it('opens when the trigger is clicked', async () => {
            const wrapper = mountDialog()

            await wrapper.get('button').trigger('click')

            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
            expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
        })

        it('closes through the close action', async () => {
            const wrapper = mountDialog({ defaultOpen: true })

            await wrapper.get('#close').trigger('click')

            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        })

        it('emits update:open', async () => {
            const onOpenChange = vi.fn()
            const wrapper = mountDialog({ 'onUpdate:open': onOpenChange })

            await wrapper.get('button').trigger('click')

            expect(onOpenChange).toHaveBeenCalledWith(true)
        })
    })

    describe('controlled', () => {
        it('does not change without updating the prop', async () => {
            const onOpenChange = vi.fn()
            const wrapper = mountDialog({ open: false, 'onUpdate:open': onOpenChange })

            await wrapper.get('button').trigger('click')

            expect(onOpenChange).toHaveBeenCalledWith(true)
            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        })

        it('reacts to prop changes', async () => {
            const wrapper = mountDialog({ open: false })

            await wrapper.setProps({ open: true })
            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

            await wrapper.setProps({ open: false })
            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
        })
    })

    describe('modal behavior', () => {
        it('is modal by default', () => {
            const wrapper = mountDialog({ defaultOpen: true })

            expect(wrapper.get('[role="dialog"]').attributes('aria-modal')).toBe('true')
        })

        it('supports a non-modal dialog', () => {
            const wrapper = mountDialog({ defaultOpen: true, modal: false })

            expect(wrapper.get('[role="dialog"]').attributes('aria-modal')).toBeUndefined()
        })

        it('updates when the modal prop changes', async () => {
            const wrapper = mountDialog({ defaultOpen: true, modal: false })

            expect(wrapper.get('[role="dialog"]').attributes('aria-modal')).toBeUndefined()

            await wrapper.setProps({ modal: true })

            expect(wrapper.get('[role="dialog"]').attributes('aria-modal')).toBe('true')
        })
    })

    describe('accessibility wiring', () => {
        it('links the trigger to the dialog content', () => {
            const wrapper = mountDialog({ defaultOpen: true })
            const trigger = wrapper.get('button')
            const content = wrapper.get('[role="dialog"]')

            expect(trigger.attributes('aria-haspopup')).toBe('dialog')
            expect(trigger.attributes('aria-controls')).toBe(content.attributes('id'))
            expect(content.attributes('aria-modal')).toBe('true')
        })

        it('links the title and description to the dialog', () => {
            const wrapper = mountDialog({ defaultOpen: true })
            const content = wrapper.get('[role="dialog"]')
            const title = wrapper.get('h2')
            const description = wrapper.get('p')

            expect(content.attributes('aria-labelledby')).toBe(title.attributes('id'))
            expect(content.attributes('aria-describedby')).toBe(description.attributes('id'))
        })

        it('generates distinct ids', () => {
            const wrapper = mountDialog({ defaultOpen: true })

            const ids = [
                wrapper.get('[role="dialog"]').attributes('id'),
                wrapper.get('h2').attributes('id'),
                wrapper.findAll('p')[0].attributes('id'),
            ]

            expect(ids.every(Boolean)).toBe(true)
            expect(new Set(ids).size).toBe(ids.length)
        })

        it('reflects the open state in aria-expanded and data-state', async () => {
            const wrapper = mountDialog()
            const trigger = wrapper.get('button')

            expect(trigger.attributes('aria-expanded')).toBe('false')

            await trigger.trigger('click')

            expect(trigger.attributes('aria-expanded')).toBe('true')
            expect(wrapper.get('[role="dialog"]').attributes('data-state')).toBe('open')
            expect(wrapper.get('[aria-hidden="true"]').attributes('data-state')).toBe('open')
        })
    })

    describe('actions exposed through the slot', () => {
        it('exposes state and actions', async () => {
            const wrapper = mount(Dialog, {
                attachTo: document.body,
                slots: {
                    default: ({ state, actions }) => [
                        h('button', { id: 'open', onClick: actions.open }, 'Open'),
                        h('button', { id: 'close', onClick: actions.close }, 'Close'),
                        h('span', { id: 'state' }, String(state.isOpen)),
                        h(DialogContent, null, () => 'Content'),
                    ],
                },
            })
            mounted.push(wrapper)

            expect(wrapper.get('#state').text()).toBe('false')

            await wrapper.get('#open').trigger('click')
            expect(wrapper.get('#state').text()).toBe('true')

            await wrapper.get('#close').trigger('click')
            expect(wrapper.get('#state').text()).toBe('false')
        })
    })

    describe('dismiss behavior', () => {
        it('closes on Escape', async () => {
            const wrapper = mountDialog()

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

        it('closes when clicking outside the dialog', async () => {
            const wrapper = mountDialog()

            await wrapper.get('button').trigger('click')
            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

            const outside = document.createElement('div')
            document.body.appendChild(outside)

            outside.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))

            await nextTick()

            expect(wrapper.find('[role="dialog"]').exists()).toBe(false)

            outside.remove()
        })

        it('does not close when clicking inside the content', async () => {
            const wrapper = mountDialog()

            await wrapper.get('button').trigger('click')

            wrapper.get('#close').element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))

            await nextTick()

            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
        })

        it('does not dismiss when clicking the trigger', async () => {
            const wrapper = mountDialog()

            await wrapper.get('button').trigger('click')

            wrapper.get('button').element.dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))

            await nextTick()

            expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
        })
    })

    describe('attribute forwarding', () => {
        it('forwards class and attributes to the root', () => {
            const wrapper = mountDialog({
                class: 'dialog-root',
                'data-testid': 'dialog-root',
            })

            expect(wrapper.classes()).toContain('dialog-root')
            expect(wrapper.attributes('data-testid')).toBe('dialog-root')
        })

        it('forwards class and attributes to the overlay', () => {
            const wrapper = mountDialog(
                { defaultOpen: true },
                {},
                { class: 'custom-overlay', 'data-testid': 'overlay' },
            )

            const overlay = wrapper.get('[data-testid="overlay"]')

            expect(overlay.classes()).toContain('custom-overlay')
        })

        it('forwards class and attributes to the content', () => {
            const wrapper = mountDialog(
                { defaultOpen: true },
                {},
                {},
                { class: 'custom-content', 'data-testid': 'content' },
            )

            const content = wrapper.get('[data-testid="content"]')

            expect(content.classes()).toContain('custom-content')
            expect(content.attributes('role')).toBe('dialog')
        })
    })
})

describe('DialogTrigger', () => {
    it('is a button of type button', () => {
        const wrapper = mountDialog()

        expect(wrapper.get('button').element.tagName).toBe('BUTTON')
        expect(wrapper.get('button').attributes('type')).toBe('button')
    })

    it('runs the user click handler and still opens', async () => {
        const onClick = vi.fn()
        const wrapper = mountDialog({}, { onClick })

        await wrapper.get('button').trigger('click')

        expect(onClick).toHaveBeenCalledTimes(1)
        expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    })

    it('does not open when the user handler calls preventDefault', async () => {
        const onClick = vi.fn((event: MouseEvent) => event.preventDefault())
        const wrapper = mountDialog({}, { onClick })

        await wrapper.get('button').trigger('click')

        expect(onClick).toHaveBeenCalledTimes(1)
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })

    it('runs every handler when several listeners are bound', async () => {
        const first = vi.fn()
        const second = vi.fn()
        const wrapper = mountDialog({}, { onClick: [first, second] })

        await wrapper.get('button').trigger('click')

        expect(first).toHaveBeenCalledTimes(1)
        expect(second).toHaveBeenCalledTimes(1)
        expect(wrapper.find('[role="dialog"]').exists()).toBe(true)
    })

    it('throws outside a Dialog', () => {
        expect(() => mount(DialogTrigger)).toThrow('[headless-ui] useDialogContext must be used within a Dialog')
    })
})

describe('DialogOverlay', () => {
    it('is removed from the DOM when the dialog is closed', () => {
        const wrapper = mountDialog()

        expect(wrapper.find('[aria-hidden="true"]').exists()).toBe(false)
    })

    it('throws outside a Dialog', () => {
        expect(() => mount(DialogOverlay)).toThrow('[headless-ui] useDialogContext must be used within a Dialog')
    })
})

describe('DialogContent', () => {
    it('is removed from the DOM when the dialog is closed', () => {
        const wrapper = mountDialog()

        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })

    it('throws outside a Dialog', () => {
        expect(() => mount(DialogContent)).toThrow('[headless-ui] useDialogContext must be used within a Dialog')
    })
})

describe('Dialog v-model', () => {
    it('keeps a bound ref in sync in both directions', async () => {
        const open = ref(false)
        const Parent = defineComponent({
            setup() {
                return () =>
                    h(Dialog, { open: open.value, 'onUpdate:open': (value: boolean) => (open.value = value) }, () => [
                        h(DialogTrigger, null, () => 'Trigger'),
                        h(DialogContent, null, () => 'Content'),
                    ])
            },
        })
        const wrapper = mount(Parent, { attachTo: document.body })
        mounted.push(wrapper as unknown as VueWrapper)

        await wrapper.get('button').trigger('click')
        expect(open.value).toBe(true)
        expect(wrapper.find('[role="dialog"]').exists()).toBe(true)

        open.value = false
        await nextTick()
        expect(wrapper.find('[role="dialog"]').exists()).toBe(false)
    })
})
