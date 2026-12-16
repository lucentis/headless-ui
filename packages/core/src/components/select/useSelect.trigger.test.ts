import { describe, it, expect, beforeEach, vi } from 'vitest'
import { defineComponent, nextTick } from 'vue'
import { mount } from '@vue/test-utils'
import { useSelect } from './useSelect'
import { useSelectOption } from './useSelectOption'
import { provideSelectContext } from './SelectContext'

const SelectOption = defineComponent({
    props: {
        value: { type: String, required: true },
        label: { type: String, required: true },
    },
    setup(props) {
        return {
            option: useSelectOption({
                value: props.value,
                label: props.label,
            }),
        }
    },
    template: '<div v-bind="option.bindings.root"><slot /></div>',
})

function createHost(props: Parameters<typeof useSelect>[0] = {}) {
    let exposed: ReturnType<typeof useSelect>

    const Host = defineComponent({
        components: { SelectOption },
        setup() {
            exposed = useSelect(props)
            provideSelectContext(exposed)
            return { select: exposed }
        },
        template: `
            <div>
                <button
                    data-test="trigger"
                    :ref="select.triggerRef"
                    v-bind="select.bindings.trigger"
                >
                    Select
                </button>
                <div
                    v-if="select.state.isPresent"
                    data-test="content"
                    :ref="select.contentRef"
                    v-bind="select.bindings.content"
                >
                    <SelectOption value="fr" label="French">French</SelectOption>
                    <SelectOption value="en" label="English">English</SelectOption>
                    <SelectOption value="de" label="German">German</SelectOption>
                </div>
            </div>
        `,
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return {
        wrapper,
        select: exposed!,
        trigger: wrapper.find('[data-test="trigger"]').element as HTMLButtonElement,
    }
}

async function flush() {
    await nextTick()
    await nextTick()
    await nextTick()
}

function pressKey(trigger: HTMLElement, key: string) {
    const event = new KeyboardEvent('keydown', {
        key,
        bubbles: true,
        cancelable: true,
    })

    trigger.dispatchEvent(event)

    return event
}

describe('useSelect trigger keyboard', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('opens with the first option highlighted on ArrowDown', async () => {
        const { wrapper, select, trigger } = createHost()

        pressKey(trigger, 'ArrowDown')
        await flush()

        expect(select.state.isOpen).toBe(true)
        expect(select.state.highlightValue).toBe('fr')
        expect(select.bindings.trigger['aria-activedescendant']).toBeTruthy()

        wrapper.unmount()
    })

    it('opens with the first option highlighted on ArrowUp', async () => {
        const { wrapper, select, trigger } = createHost({ defaultValue: 'en' })

        pressKey(trigger, 'ArrowUp')
        await flush()

        expect(select.state.isOpen).toBe(true)
        expect(select.state.highlightValue).toBe('fr')

        wrapper.unmount()
    })

    it.each([
        ['ArrowDown', 'ArrowDown'],
        ['Enter', 'Enter'],
        ['Space', ' '],
    ])('opens with the selected option highlighted on %s', async (_name, key) => {
        const { wrapper, select, trigger } = createHost({ defaultValue: 'en' })

        pressKey(trigger, key)
        await flush()

        expect(select.state.isOpen).toBe(true)
        expect(select.state.highlightValue).toBe('en')

        wrapper.unmount()
    })

    it('opens with the first option highlighted on Enter when nothing is selected', async () => {
        const { wrapper, select, trigger } = createHost()

        pressKey(trigger, 'Enter')
        await flush()

        expect(select.state.highlightValue).toBe('fr')

        wrapper.unmount()
    })

    it('opens with the first option highlighted on Home', async () => {
        const { wrapper, select, trigger } = createHost({ defaultValue: 'en' })

        pressKey(trigger, 'Home')
        await flush()

        expect(select.state.highlightValue).toBe('fr')

        wrapper.unmount()
    })

    it('opens with the last option highlighted on End', async () => {
        const { wrapper, select, trigger } = createHost({ defaultValue: 'en' })

        pressKey(trigger, 'End')
        await flush()

        expect(select.state.highlightValue).toBe('de')

        wrapper.unmount()
    })

    it('opens with the selected option highlighted on a click', async () => {
        const { wrapper, select } = createHost({ defaultValue: 'en' })

        select.bindings.trigger.onClick()
        await flush()

        expect(select.state.isOpen).toBe(true)
        expect(select.state.highlightValue).toBe('en')

        wrapper.unmount()
    })

    it('does not open from the keyboard when disabled, and does not warn', async () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})
        const { wrapper, select } = createHost({ disabled: true })
        const event = new KeyboardEvent('keydown', { key: 'ArrowDown', cancelable: true })

        select.bindings.trigger.onKeydown(event)
        await flush()

        expect(select.state.isOpen).toBe(false)
        expect(event.defaultPrevented).toBe(false)
        expect(warn).not.toHaveBeenCalled()

        warn.mockRestore()
        wrapper.unmount()
    })

    it('prevents the default of the arrow keys when closed', () => {
        const { wrapper, trigger } = createHost()

        const event = pressKey(trigger, 'ArrowDown')

        expect(event.defaultPrevented).toBe(true)

        wrapper.unmount()
    })

    it('ignores other keys when closed', async () => {
        const { wrapper, select, trigger } = createHost()

        const event = pressKey(trigger, 'a')
        await flush()

        expect(event.defaultPrevented).toBe(false)
        expect(select.state.isOpen).toBe(false)

        wrapper.unmount()
    })

    it('moves the highlight with ArrowDown when open', async () => {
        const { wrapper, select, trigger } = createHost()

        select.actions.open()
        await flush()

        pressKey(trigger, 'ArrowDown')
        await flush()

        expect(select.state.highlightValue).toBe('fr')

        wrapper.unmount()
    })

    it('moves the highlight with ArrowUp when open', async () => {
        const { wrapper, select, trigger } = createHost()

        select.actions.open()
        await flush()

        select.actions.highlight('en')

        pressKey(trigger, 'ArrowUp')
        await flush()

        expect(select.state.highlightValue).toBe('fr')

        wrapper.unmount()
    })

    it('selects the highlighted option with Enter', async () => {
        const { wrapper, select, trigger } = createHost()

        select.actions.open()
        await flush()
        select.actions.highlight('fr')

        pressKey(trigger, 'Enter')
        await flush()

        expect(select.state.value).toBe('fr')
        expect(select.state.isOpen).toBe(false)

        wrapper.unmount()
    })

    it('selects the highlighted option with Space', async () => {
        const { wrapper, select, trigger } = createHost()

        select.actions.open()
        await flush()
        select.actions.highlight('en')

        pressKey(trigger, ' ')
        await flush()

        expect(select.state.value).toBe('en')
        expect(select.state.isOpen).toBe(false)

        wrapper.unmount()
    })

    it('selects the highlighted option on Tab without preventing its default behavior', async () => {
        const { wrapper, select, trigger } = createHost()

        select.actions.open()
        await flush()
        select.actions.highlight('en')

        const event = pressKey(trigger, 'Tab')
        await flush()

        expect(select.state.value).toBe('en')
        expect(select.state.isOpen).toBe(false)
        expect(event.defaultPrevented).toBe(false)

        wrapper.unmount()
    })

    it('closes on Tab without changing the value when no option is highlighted', async () => {
        const { wrapper, select, trigger } = createHost({ defaultValue: 'fr' })

        select.actions.open()
        await flush()

        const event = pressKey(trigger, 'Tab')
        await flush()

        expect(select.state.value).toBe('fr')
        expect(select.state.isOpen).toBe(false)
        expect(event.defaultPrevented).toBe(false)

        wrapper.unmount()
    })

    it('exposes aria-activedescendant on the trigger only', async () => {
        const { wrapper, select } = createHost()

        select.actions.open()
        await flush()
        select.actions.highlight('fr')
        await flush()

        expect(select.bindings.trigger['aria-activedescendant']).toBeTruthy()
        expect('aria-activedescendant' in select.bindings.content).toBe(false)

        wrapper.unmount()
    })
})
