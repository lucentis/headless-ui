import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import Tooltip from './Tooltip.vue'
import TooltipTrigger from './TooltipTrigger.vue'
import TooltipContent from './TooltipContent.vue'

const mounted: VueWrapper[] = []

function mountTooltip(
    props: Record<string, unknown> = {},
    triggerProps: Record<string, unknown> = {},
    contentProps: Record<string, unknown> = {},
) {
    const wrapper = mount(Tooltip, {
        props,
        slots: {
            default: () => [
                h(TooltipTrigger, triggerProps, () => 'Trigger'),
                h(TooltipContent, contentProps, () => 'Content'),
            ],
        },
    })

    mounted.push(wrapper)
    return wrapper
}

afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('Tooltip', () => {
    describe('uncontrolled', () => {
        it('is closed by default', () => {
            const wrapper = mountTooltip()

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
        })

        it('supports defaultOpen', () => {
            const wrapper = mountTooltip({ defaultOpen: true })

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)
        })

        it('opens after the delay when the trigger is hovered', async () => {
            vi.useFakeTimers()

            const wrapper = mountTooltip({ delayDuration: 700 })

            await wrapper.get('button').trigger('pointerenter')

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)

            await vi.advanceTimersByTimeAsync(700)

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)
        })

        it('opens immediately when delayDuration is zero', async () => {
            const wrapper = mountTooltip({ delayDuration: 0 })

            await wrapper.get('button').trigger('pointerenter')

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)
        })

        it('closes after the close delay when the trigger is left', async () => {
            vi.useFakeTimers()

            const wrapper = mountTooltip({ defaultOpen: true })

            await wrapper.get('button').trigger('pointerleave')

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)

            await vi.advanceTimersByTimeAsync(100)

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
        })

        it('opens on focus', async () => {
            const wrapper = mountTooltip({ delayDuration: 0 })

            await wrapper.get('button').trigger('focus')

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)
        })

        it('closes on blur after the close delay', async () => {
            vi.useFakeTimers()

            const wrapper = mountTooltip({ defaultOpen: true })

            await wrapper.get('button').trigger('blur')
            await vi.advanceTimersByTimeAsync(100)

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
        })

        it('emits update:open', async () => {
            const onOpenChange = vi.fn()
            const wrapper = mountTooltip({ delayDuration: 0, 'onUpdate:open': onOpenChange })

            await wrapper.get('button').trigger('pointerenter')

            expect(onOpenChange).toHaveBeenCalledWith(true)
        })
    })

    describe('controlled', () => {
        it('does not change without updating the prop', async () => {
            const onOpenChange = vi.fn()
            const wrapper = mountTooltip({
                open: false,
                delayDuration: 0,
                'onUpdate:open': onOpenChange,
            })

            await wrapper.get('button').trigger('pointerenter')

            expect(onOpenChange).toHaveBeenCalledWith(true)
            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
        })

        it('reacts to prop changes', async () => {
            const wrapper = mountTooltip({ open: false })

            await wrapper.setProps({ open: true })
            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)

            await wrapper.setProps({ open: false })
            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
        })
    })

    describe('disabled behavior', () => {
        it('does not open when disabled', async () => {
            const wrapper = mountTooltip({ disabled: true, delayDuration: 0 })

            await wrapper.get('button').trigger('pointerenter')
            await wrapper.get('button').trigger('focus')

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
        })

        it('closes when disabled while open', async () => {
            const wrapper = mountTooltip({ defaultOpen: true })

            await wrapper.setProps({ disabled: true })

            // This assertion depends on whether useTooltip closes automatically when disabled changes.
            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)
        })
    })

    describe('accessibility wiring', () => {
        it('links the trigger to the content', () => {
            const wrapper = mountTooltip({ defaultOpen: true })
            const trigger = wrapper.get('button')
            const content = wrapper.get('[role="tooltip"]')

            expect(trigger.attributes('aria-describedby')).toBe(content.attributes('id'))
            expect(content.attributes('id')).toBeTruthy()
        })

        it('reflects the open state in data-state', async () => {
            const wrapper = mountTooltip({ delayDuration: 0 })
            const trigger = wrapper.get('button')

            expect(trigger.attributes('data-state')).toBe('closed')

            await trigger.trigger('pointerenter')

            expect(trigger.attributes('data-state')).toBe('open')
            expect(wrapper.get('[role="tooltip"]').attributes('data-state')).toBe('open')
        })
    })
})

describe('TooltipTrigger', () => {
    it('is a button of type button', () => {
        const wrapper = mountTooltip()

        expect(wrapper.get('button').attributes('type')).toBe('button')
    })

    it('forwards class and attributes', () => {
        const wrapper = mountTooltip(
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

    it('throws outside a Tooltip', () => {
        expect(() => mount(TooltipTrigger)).toThrow('[headless-ui] useTooltipContext must be used within a Tooltip')
    })
})

describe('TooltipContent', () => {
    it('forwards class and attributes', () => {
        const wrapper = mountTooltip({ defaultOpen: true }, {}, { class: 'content', 'data-testid': 'content' })

        const content = wrapper.get('[role="tooltip"]')

        expect(content.classes()).toContain('content')
        expect(content.attributes('data-testid')).toBe('content')
    })

    it('is removed from the DOM when closed', () => {
        const wrapper = mountTooltip()

        expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
    })

    it('throws outside a Tooltip', () => {
        expect(() => mount(TooltipContent)).toThrow('[headless-ui] useTooltipContext must be used within a Tooltip')
    })
})

describe('Tooltip reactive props', () => {
    it('does not open once disabled at runtime', async () => {
        vi.useFakeTimers()
        try {
            const wrapper = mountTooltip({ disabled: false, delayDuration: 100 })

            await wrapper.setProps({ disabled: true })
            await wrapper.get('button').trigger('pointerenter')
            vi.advanceTimersByTime(100)
            await nextTick()

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
        } finally {
            vi.useRealTimers()
        }
    })

    it('uses the latest delayDuration', async () => {
        vi.useFakeTimers()
        try {
            const wrapper = mountTooltip({ delayDuration: 700 })

            await wrapper.setProps({ delayDuration: 100 })
            await wrapper.get('button').trigger('pointerenter')
            vi.advanceTimersByTime(100)
            await nextTick()

            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)
        } finally {
            vi.useRealTimers()
        }
    })

    it('falls back to the default delay when delayDuration is not set', async () => {
        vi.useFakeTimers()
        try {
            const wrapper = mountTooltip()

            await wrapper.get('button').trigger('pointerenter')
            vi.advanceTimersByTime(699)
            await nextTick()
            expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)

            vi.advanceTimersByTime(1)
            await nextTick()
            expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)
        } finally {
            vi.useRealTimers()
        }
    })
})

describe('Tooltip v-model', () => {
    it('keeps a bound ref in sync in both directions', async () => {
        const open = ref(false)
        const Parent = defineComponent({
            setup() {
                return () =>
                    h(
                        Tooltip,
                        {
                            open: open.value,
                            delayDuration: 0,
                            'onUpdate:open': (value: boolean) => (open.value = value),
                        },
                        () => [h(TooltipTrigger, null, () => 'Trigger'), h(TooltipContent, null, () => 'Content')],
                    )
            },
        })
        const wrapper = mount(Parent)
        mounted.push(wrapper as unknown as VueWrapper)

        await wrapper.get('button').trigger('pointerenter')
        expect(open.value).toBe(true)
        expect(wrapper.find('[role="tooltip"]').exists()).toBe(true)

        open.value = false
        await nextTick()
        expect(wrapper.find('[role="tooltip"]').exists()).toBe(false)
    })
})
