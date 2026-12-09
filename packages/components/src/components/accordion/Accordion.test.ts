import { describe, it, expect, vi, afterEach } from 'vitest'
import { defineComponent, h, nextTick, ref } from 'vue'
import { provideConfig } from '@lucentis/headless-ui-core'
import { mount } from '@vue/test-utils'
import type { VueWrapper } from '@vue/test-utils'
import Accordion from './Accordion.vue'
import AccordionItem from './AccordionItem.vue'
import AccordionItemTrigger from './AccordionItemTrigger.vue'
import AccordionItemContent from './AccordionItemContent.vue'

interface ItemConfig {
    value: string
    disabled?: boolean
}

const defaultItems: ItemConfig[] = [{ value: 'a' }, { value: 'b' }, { value: 'c' }]

const mounted: VueWrapper[] = []

function mountAccordion(props: Record<string, unknown> = {}, items: ItemConfig[] = defaultItems) {
    const wrapper = mount(Accordion, {
        props,
        // visibility checks need the element in the document
        attachTo: document.body,
        slots: {
            default: () =>
                items.map((item) =>
                    h(AccordionItem, { value: item.value, disabled: item.disabled }, () => [
                        h(AccordionItemTrigger, null, () => `Trigger ${item.value}`),
                        h(AccordionItemContent, null, () => `Content ${item.value}`),
                    ]),
                ),
        },
    })
    mounted.push(wrapper)
    return wrapper
}

// Works whether closed content is hidden or removed from the DOM
function expandedValues(wrapper: VueWrapper): string[] {
    return wrapper
        .findAll('button')
        .filter((button) => button.attributes('aria-expanded') === 'true')
        .map((button) => button.text().replace('Trigger ', ''))
}

function visibleContents(wrapper: VueWrapper): string[] {
    return wrapper
        .findAll('[role="region"]')
        .filter((region) => region.isVisible())
        .map((region) => region.text())
}

function triggerOf(wrapper: VueWrapper, value: string) {
    const found = wrapper.findAll('button').find((button) => button.text() === `Trigger ${value}`)
    if (!found) throw new Error(`No trigger for "${value}"`)
    return found
}

function mountSingleItem(triggerProps: Record<string, unknown> = {}, itemProps: Record<string, unknown> = {}) {
    const wrapper = mount(Accordion, {
        slots: {
            default: () =>
                h(AccordionItem, { value: 'a', ...itemProps }, () =>
                    h(AccordionItemTrigger, triggerProps, () => 'Trigger a'),
                ),
        },
    })
    mounted.push(wrapper)
    return wrapper
}

afterEach(() => {
    mounted.splice(0).forEach((wrapper) => wrapper.unmount())
})

describe('Accordion', () => {
    describe('single', () => {
        it('has every item closed by default', () => {
            const wrapper = mountAccordion()
            expect(expandedValues(wrapper)).toEqual([])
            expect(visibleContents(wrapper)).toEqual([])
        })

        it('supports defaultValue', () => {
            const wrapper = mountAccordion({ defaultValue: 'b' })
            expect(expandedValues(wrapper)).toEqual(['b'])
            expect(visibleContents(wrapper)).toEqual(['Content b'])
        })

        it('opens an item when its trigger is clicked', async () => {
            const wrapper = mountAccordion()

            await triggerOf(wrapper, 'a').trigger('click')

            expect(expandedValues(wrapper)).toEqual(['a'])
            expect(visibleContents(wrapper)).toEqual(['Content a'])
        })

        it('closes the previous item when another one opens', async () => {
            const wrapper = mountAccordion({ defaultValue: 'a' })

            await triggerOf(wrapper, 'b').trigger('click')

            expect(expandedValues(wrapper)).toEqual(['b'])
        })

        it('closes the open item when its trigger is clicked again', async () => {
            const wrapper = mountAccordion({ defaultValue: 'a' })

            await triggerOf(wrapper, 'a').trigger('click')

            expect(expandedValues(wrapper)).toEqual([])
        })

        it('emits update:modelValue with a string', async () => {
            const onValueChange = vi.fn()
            const wrapper = mountAccordion({ 'onUpdate:modelValue': onValueChange })

            await triggerOf(wrapper, 'a').trigger('click')

            expect(onValueChange).toHaveBeenCalledWith('a')
        })
    })

    describe('multiple', () => {
        it('supports a defaultValue array', () => {
            const wrapper = mountAccordion({ type: 'multiple', defaultValue: ['a', 'c'] })
            expect(expandedValues(wrapper)).toEqual(['a', 'c'])
        })

        it('keeps several items open', async () => {
            const wrapper = mountAccordion({ type: 'multiple' })

            await triggerOf(wrapper, 'a').trigger('click')
            await triggerOf(wrapper, 'b').trigger('click')

            expect(expandedValues(wrapper)).toEqual(['a', 'b'])
        })

        it('closes only the clicked item', async () => {
            const wrapper = mountAccordion({ type: 'multiple', defaultValue: ['a', 'b'] })

            await triggerOf(wrapper, 'a').trigger('click')

            expect(expandedValues(wrapper)).toEqual(['b'])
        })

        it('emits update:modelValue with an array', async () => {
            const onValueChange = vi.fn()
            const wrapper = mountAccordion({ type: 'multiple', 'onUpdate:modelValue': onValueChange })

            await triggerOf(wrapper, 'a').trigger('click')

            expect(onValueChange).toHaveBeenCalledWith(['a'])
        })
    })

    describe('controlled', () => {
        it('does not change without updating the prop', async () => {
            const onValueChange = vi.fn()
            const wrapper = mountAccordion({ modelValue: 'a', 'onUpdate:modelValue': onValueChange })

            await triggerOf(wrapper, 'b').trigger('click')

            expect(onValueChange).toHaveBeenCalledWith('b')
            expect(expandedValues(wrapper)).toEqual(['a'])
        })

        it('reacts to prop changes', async () => {
            const wrapper = mountAccordion({ modelValue: 'a' })

            await wrapper.setProps({ modelValue: 'c' })
            expect(expandedValues(wrapper)).toEqual(['c'])

            await wrapper.setProps({ modelValue: '' })
            expect(expandedValues(wrapper)).toEqual([])
        })

        it('reacts to prop changes in multiple mode', async () => {
            const wrapper = mountAccordion({ type: 'multiple', modelValue: ['a'] })

            await wrapper.setProps({ modelValue: ['b', 'c'] })

            expect(expandedValues(wrapper)).toEqual(['b', 'c'])
        })
    })

    describe('disabled', () => {
        it('blocks every item when the accordion is disabled', async () => {
            const wrapper = mountAccordion({ disabled: true })

            await triggerOf(wrapper, 'a').trigger('click')

            expect(expandedValues(wrapper)).toEqual([])
            wrapper.findAll('button').forEach((button) => {
                expect(button.attributes('aria-disabled')).toBe('true')
                expect(button.attributes('data-disabled')).toBe('')
            })
        })

        it('blocks only the disabled item', async () => {
            const wrapper = mountAccordion({ type: 'multiple' }, [
                { value: 'a' },
                { value: 'b', disabled: true },
                { value: 'c' },
            ])

            await triggerOf(wrapper, 'b').trigger('click')
            await triggerOf(wrapper, 'c').trigger('click')

            expect(expandedValues(wrapper)).toEqual(['c'])
            expect(triggerOf(wrapper, 'b').attributes('aria-disabled')).toBe('true')
            expect(triggerOf(wrapper, 'a').attributes('aria-disabled')).toBeUndefined()
        })

        it('keeps an open disabled item open', () => {
            const wrapper = mountAccordion({ defaultValue: 'a' }, [{ value: 'a', disabled: true }, { value: 'b' }])
            expect(expandedValues(wrapper)).toEqual(['a'])
        })
    })

    describe('accessibility wiring', () => {
        it('links each trigger to its content', () => {
            const wrapper = mountAccordion({ type: 'multiple', defaultValue: ['a', 'b', 'c'] })
            const triggers = wrapper.findAll('button')
            const regions = wrapper.findAll('[role="region"]')

            expect(triggers).toHaveLength(3)
            expect(regions).toHaveLength(3)
            triggers.forEach((button, index) => {
                expect(button.attributes('aria-controls')).toBe(regions[index].attributes('id'))
                expect(regions[index].attributes('aria-labelledby')).toBe(button.attributes('id'))
            })
        })

        it('generates distinct ids for every item', () => {
            const wrapper = mountAccordion({ type: 'multiple', defaultValue: ['a', 'b', 'c'] })
            const ids = [
                ...wrapper.findAll('button').map((button) => button.attributes('id')),
                ...wrapper.findAll('[role="region"]').map((region) => region.attributes('id')),
            ]
            expect(new Set(ids).size).toBe(6)
        })

        it('reflects the state in aria-expanded and data-state', async () => {
            const wrapper = mountAccordion()
            const button = triggerOf(wrapper, 'a')
            expect(button.attributes('aria-expanded')).toBe('false')
            expect(button.attributes('data-state')).toBe('closed')

            await button.trigger('click')

            expect(triggerOf(wrapper, 'a').attributes('aria-expanded')).toBe('true')
            expect(triggerOf(wrapper, 'a').attributes('data-state')).toBe('open')
            expect(wrapper.get('[role="region"]').attributes('data-state')).toBe('open')
        })
    })

    describe('slots', () => {
        it('exposes state, actions and bindings on Accordion', async () => {
            const wrapper = mount(Accordion, {
                props: { type: 'multiple' },
                slots: {
                    default: ({
                        state,
                        actions,
                    }: {
                        state: { value: string | string[] }
                        actions: { expand: (value: string) => void }
                    }) =>
                        h(
                            'button',
                            { id: 'external', onClick: () => actions.expand('x') },
                            JSON.stringify(state.value),
                        ),
                },
            })
            mounted.push(wrapper)

            expect(wrapper.get('#external').text()).toBe('[]')

            await wrapper.get('#external').trigger('click')

            expect(wrapper.get('#external').text()).toBe('["x"]')
        })

        it('exposes state, actions and bindings on AccordionItem', async () => {
            const wrapper = mount(Accordion, {
                slots: {
                    default: () =>
                        h(
                            AccordionItem,
                            { value: 'a' },
                            {
                                default: ({
                                    state,
                                    actions,
                                }: {
                                    state: { isExpanded: boolean }
                                    actions: { toggle: () => void }
                                }) =>
                                    h('button', { id: 'external', onClick: actions.toggle }, String(state.isExpanded)),
                            },
                        ),
                },
            })
            mounted.push(wrapper)

            expect(wrapper.get('#external').text()).toBe('false')

            await wrapper.get('#external').trigger('click')

            expect(wrapper.get('#external').text()).toBe('true')
        })
    })

    describe('attribute forwarding', () => {
        it('forwards class and attributes to the accordion root', () => {
            const wrapper = mountAccordion({ class: 'root', 'data-testid': 'root' })
            expect(wrapper.classes()).toContain('root')
            expect(wrapper.attributes('data-testid')).toBe('root')
        })

        it('forwards class and attributes to item, trigger and content', () => {
            const wrapper = mount(Accordion, {
                props: { defaultValue: 'a' },
                slots: {
                    default: () =>
                        h(AccordionItem, { value: 'a', class: 'item', 'data-testid': 'item' }, () => [
                            h(AccordionItemTrigger, { class: 'trigger', 'data-testid': 'trigger' }, () => 'Trigger'),
                            h(AccordionItemContent, { class: 'content', 'data-testid': 'content' }, () => 'Content'),
                        ]),
                },
            })
            mounted.push(wrapper)

            expect(wrapper.get('[data-testid="item"]').classes()).toContain('item')
            expect(wrapper.get('[data-testid="trigger"]').classes()).toContain('trigger')
            expect(wrapper.get('[data-testid="content"]').classes()).toContain('content')
        })
    })
})

describe('AccordionItemTrigger', () => {
    it('is a button of type button', () => {
        const wrapper = mountAccordion()
        expect(triggerOf(wrapper, 'a').element.tagName).toBe('BUTTON')
        expect(triggerOf(wrapper, 'a').attributes('type')).toBe('button')
    })

    it('runs the user click handler and still toggles', async () => {
        const onClick = vi.fn()
        const wrapper = mount(Accordion, {
            slots: {
                default: () =>
                    h(AccordionItem, { value: 'a' }, () => h(AccordionItemTrigger, { onClick }, () => 'Trigger a')),
            },
        })
        mounted.push(wrapper)

        await wrapper.get('button').trigger('click')

        expect(onClick).toHaveBeenCalledTimes(1)
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
    })

    it('does not toggle when the user handler calls preventDefault', async () => {
        const onClick = vi.fn((event: MouseEvent) => event.preventDefault())
        const wrapper = mountSingleItem({ onClick })

        await wrapper.get('button').trigger('click')

        expect(onClick).toHaveBeenCalledTimes(1)
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('false')
    })

    it('runs every handler when several listeners are bound', async () => {
        const first = vi.fn()
        const second = vi.fn()
        const wrapper = mountSingleItem({ onClick: [first, second] })

        await wrapper.get('button').trigger('click')

        expect(first).toHaveBeenCalledTimes(1)
        expect(second).toHaveBeenCalledTimes(1)
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('true')
    })

    it('runs the user handler when disabled, without toggling', async () => {
        const onClick = vi.fn()
        const wrapper = mountSingleItem({ onClick }, { disabled: true })

        await wrapper.get('button').trigger('click')

        expect(onClick).toHaveBeenCalledTimes(1)
        expect(wrapper.get('button').attributes('aria-expanded')).toBe('false')
    })

    it('throws outside an AccordionItem', () => {
        expect(() => mount(AccordionItemTrigger)).toThrow(
            '[headless-ui] useAccordionItemContext must be used within an AccordionItem',
        )
    })
})

describe('AccordionItemContent', () => {
    it('throws outside an AccordionItem', () => {
        expect(() => mount(AccordionItemContent)).toThrow(
            '[headless-ui] useAccordionItemContext must be used within an AccordionItem',
        )
    })
})

describe('AccordionItem', () => {
    it('throws outside an Accordion', () => {
        expect(() => mount(AccordionItem, { props: { value: 'a' } })).toThrow(
            '[headless-ui] useAccordionContext must be used within an Accordion',
        )
    })
})

describe('Accordion v-model', () => {
    function mountBound(type: 'single' | 'multiple', model: { value: string | string[] }) {
        const Parent = defineComponent({
            setup() {
                return () =>
                    h(
                        Accordion,
                        {
                            type,
                            modelValue: model.value,
                            'onUpdate:modelValue': (value: string | string[]) => (model.value = value),
                        },
                        () => [
                            h(AccordionItem, { value: 'a' }, () => [
                                h(AccordionItemTrigger, null, () => 'Trigger a'),
                                h(AccordionItemContent, null, () => 'Content a'),
                            ]),
                            h(AccordionItem, { value: 'b' }, () => [
                                h(AccordionItemTrigger, null, () => 'Trigger b'),
                                h(AccordionItemContent, null, () => 'Content b'),
                            ]),
                        ],
                    )
            },
        })
        const wrapper = mount(Parent)
        mounted.push(wrapper as unknown as VueWrapper)
        return wrapper
    }

    it('keeps a bound ref in sync in single mode', async () => {
        const model = ref<string | string[]>('')
        const wrapper = mountBound('single', model)

        await triggerOf(wrapper as unknown as VueWrapper, 'a').trigger('click')
        expect(model.value).toBe('a')

        model.value = 'b'
        await nextTick()
        expect(expandedValues(wrapper as unknown as VueWrapper)).toEqual(['b'])
    })

    it('keeps a bound ref in sync in multiple mode', async () => {
        const model = ref<string | string[]>([])
        const wrapper = mountBound('multiple', model)

        await triggerOf(wrapper as unknown as VueWrapper, 'a').trigger('click')
        await triggerOf(wrapper as unknown as VueWrapper, 'b').trigger('click')
        expect(model.value).toEqual(['a', 'b'])

        model.value = ['b']
        await nextTick()
        expect(expandedValues(wrapper as unknown as VueWrapper)).toEqual(['b'])
    })
})

describe('AccordionItemContent presence', () => {
    it('is removed from the DOM once the item is collapsed', async () => {
        const wrapper = mountAccordion({ defaultValue: 'a' })
        expect(wrapper.findAll('[role="region"]')).toHaveLength(1)

        await triggerOf(wrapper, 'a').trigger('click')

        expect(wrapper.find('[role="region"]').exists()).toBe(false)
    })

    it('stays mounted during the exit animation', async () => {
        vi.useFakeTimers()
        try {
            const Parent = defineComponent({
                setup() {
                    provideConfig({ animationDuration: 200 })
                    return () =>
                        h(Accordion, { defaultValue: 'a' }, () =>
                            h(AccordionItem, { value: 'a' }, () => [
                                h(AccordionItemTrigger, null, () => 'Trigger a'),
                                h(AccordionItemContent, null, () => 'Content a'),
                            ]),
                        )
                },
            })
            const wrapper = mount(Parent, { attachTo: document.body })
            mounted.push(wrapper as unknown as VueWrapper)

            await wrapper.get('button').trigger('click')

            const content = wrapper.get('[role="region"]')
            expect(content.attributes('data-state')).toBe('closed')

            vi.advanceTimersByTime(200)
            await nextTick()

            expect(wrapper.find('[role="region"]').exists()).toBe(false)
        } finally {
            vi.useRealTimers()
        }
    })
})
