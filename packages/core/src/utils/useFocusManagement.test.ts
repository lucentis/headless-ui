import { describe, it, expect, beforeEach } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useFocusManagement } from './useFocusManagement'

function createHost(
    options: {
        active?: boolean
        html?: string
        initialFocus?: HTMLElement | null
        shouldRestoreFocus?: () => boolean
        returnFocus?: HTMLElement | null
    } = {},
) {
    const active = ref(options.active ?? false)
    const container = ref<HTMLElement | null>(null)
    const initialFocus = ref(options.initialFocus ?? null)
    const returnFocus = ref(options.returnFocus ?? null)

    const Host = defineComponent({
        setup() {
            useFocusManagement({
                container,
                active,
                initialFocus,
                shouldRestoreFocus: options.shouldRestoreFocus,
                returnFocus,
            })
        },
        template:
            options.html ??
            `
            <div ref="el">
                <button id="btn1">Button 1</button>
                <button id="btn2">Button 2</button>
                <button id="btn3">Button 3</button>
            </div>
        `,
    })

    const wrapper = mount(Host, { attachTo: document.body })
    container.value = wrapper.element.querySelector('div') ?? (wrapper.element as HTMLElement)

    return { wrapper, active, container, initialFocus }
}

describe('useFocusManagement', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('does not move focus when inactive', () => {
        const { wrapper } = createHost({ active: false })
        const btn = wrapper.find('#btn1').element as HTMLElement

        expect(document.activeElement).not.toBe(btn)

        wrapper.unmount()
    })

    it('moves focus to the first focusable element on activate', async () => {
        const { active, wrapper } = createHost({ active: false })

        active.value = true
        await nextTick()

        expect(document.activeElement?.id).toBe('btn1')

        wrapper.unmount()
    })

    it('moves focus when initially active and the container becomes available', async () => {
        const { wrapper } = createHost({ active: true })

        await nextTick()

        expect(document.activeElement?.id).toBe('btn1')

        wrapper.unmount()
    })

    it('moves focus to the data-autofocus element', async () => {
        const { active, wrapper } = createHost({
            active: false,
            html: `
                <div>
                    <button id="btn1">Button 1</button>
                    <button id="btn2" data-autofocus>Button 2</button>
                </div>
            `,
        })

        active.value = true
        await nextTick()

        expect(document.activeElement?.id).toBe('btn2')

        wrapper.unmount()
    })

    it('moves focus to initialFocus when provided', async () => {
        const { active, wrapper, initialFocus } = createHost({ active: false })
        const btn3 = wrapper.find('#btn3').element as HTMLElement

        initialFocus.value = btn3
        active.value = true
        await nextTick()

        expect(document.activeElement).toBe(btn3)

        wrapper.unmount()
    })

    it('falls back to the container when there are no focusable elements', async () => {
        const { active, container, wrapper } = createHost({
            active: false,
            html: '<div><p>No focusable</p></div>',
        })

        active.value = true
        await nextTick()

        expect(document.activeElement).toBe(container.value)

        wrapper.unmount()
    })

    it('restores focus to the previous element on deactivate', async () => {
        const trigger = document.createElement('button')
        document.body.appendChild(trigger)
        trigger.focus()

        const { active, wrapper } = createHost({ active: false })

        active.value = true
        await nextTick()

        active.value = false
        await nextTick()

        expect(document.activeElement).toBe(trigger)

        wrapper.unmount()
        trigger.remove()
    })

    it('does not restore focus when shouldRestoreFocus returns false', async () => {
        const trigger = document.createElement('button')
        const outside = document.createElement('button')
        document.body.append(trigger, outside)
        trigger.focus()

        const { active, wrapper } = createHost({
            active: false,
            shouldRestoreFocus: () => false,
        })

        active.value = true
        await nextTick()

        outside.focus()
        active.value = false
        await nextTick()

        expect(document.activeElement).toBe(outside)

        wrapper.unmount()
        trigger.remove()
        outside.remove()
    })

    it('does not restore focus by default when it moved to another element', async () => {
        const trigger = document.createElement('button')
        const outside = document.createElement('button')
        document.body.append(trigger, outside)
        trigger.focus()

        const { active, wrapper } = createHost({ active: false })

        active.value = true
        await nextTick()

        outside.focus()
        active.value = false
        await nextTick()

        expect(document.activeElement).toBe(outside)

        wrapper.unmount()
        trigger.remove()
        outside.remove()
    })

    it('restores focus to returnFocus when the previous element is the body', async () => {
        const returnFocus = document.createElement('button')
        document.body.appendChild(returnFocus)

        const { active, wrapper } = createHost({ active: false, returnFocus })

        active.value = true
        await nextTick()

        active.value = false
        await nextTick()

        expect(document.activeElement).toBe(returnFocus)

        wrapper.unmount()
        returnFocus.remove()
    })

    it('restores focus on unmount', async () => {
        const trigger = document.createElement('button')
        document.body.appendChild(trigger)
        trigger.focus()

        const { active, wrapper } = createHost({ active: false })

        active.value = true
        await nextTick()

        wrapper.unmount()
        await nextTick()

        expect(document.activeElement).toBe(trigger)

        trigger.remove()
    })
})
