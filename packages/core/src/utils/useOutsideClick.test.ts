import { describe, it, expect, vi, beforeEach } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useOutsideClick } from './useOutsideClick'
import { useLayer } from './useLayer'

function createHost(active: boolean, onOutsideClick: () => void) {
    const activeRef = ref(active)
    const target = ref<HTMLElement | null>(null)

    const Host = defineComponent({
        setup() {
            useOutsideClick({ targets: [target], active: activeRef, onOutsideClick })
        },
        template: '<div ref="el"><button id="inside">Inside</button></div>',
    })

    const wrapper = mount(Host, { attachTo: document.body })
    target.value = wrapper.element as HTMLElement

    return { wrapper, active: activeRef, target }
}

describe('useOutsideClick', () => {
    beforeEach(() => {
        document.body.innerHTML = ''
    })

    it('calls onOutsideClick when clicking outside', () => {
        const onOutsideClick = vi.fn()
        const { wrapper } = createHost(true, onOutsideClick)

        const outside = document.createElement('button')
        document.body.appendChild(outside)
        outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

        expect(onOutsideClick).toHaveBeenCalledTimes(1)
        wrapper.unmount()
        outside.remove()
    })

    it('calls onOutsideClick for touch interactions outside', () => {
        const onOutsideClick = vi.fn()
        const { wrapper } = createHost(true, onOutsideClick)

        const outside = document.createElement('button')
        document.body.appendChild(outside)
        outside.dispatchEvent(
            new PointerEvent('pointerdown', {
                bubbles: true,
                pointerType: 'touch',
            }),
        )

        expect(onOutsideClick).toHaveBeenCalledTimes(1)
        wrapper.unmount()
        outside.remove()
    })

    it('does not call onOutsideClick when clicking inside', () => {
        const onOutsideClick = vi.fn()
        const { wrapper } = createHost(true, onOutsideClick)

        const inside = wrapper.find('#inside').element
        inside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

        expect(onOutsideClick).not.toHaveBeenCalled()
        wrapper.unmount()
    })

    it('does not call onOutsideClick when the event originates inside a Shadow DOM target', () => {
        const onOutsideClick = vi.fn()
        const { wrapper, target } = createHost(true, onOutsideClick)

        const shadowHost = document.createElement('div')
        const shadowRoot = shadowHost.attachShadow({ mode: 'open' })
        const shadowTarget = document.createElement('div')
        const inside = document.createElement('button')

        shadowTarget.appendChild(inside)
        shadowRoot.appendChild(shadowTarget)
        document.body.appendChild(shadowHost)

        target.value = shadowTarget

        inside.dispatchEvent(
            new PointerEvent('pointerdown', {
                bubbles: true,
                composed: true,
            }),
        )

        expect(onOutsideClick).not.toHaveBeenCalled()

        wrapper.unmount()
        shadowHost.remove()
    })

    it('does not call onOutsideClick when inactive', () => {
        const onOutsideClick = vi.fn()
        const { wrapper } = createHost(false, onOutsideClick)

        const outside = document.createElement('button')
        document.body.appendChild(outside)
        outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

        expect(onOutsideClick).not.toHaveBeenCalled()
        wrapper.unmount()
        outside.remove()
    })

    it('starts listening when active becomes true', async () => {
        const onOutsideClick = vi.fn()
        const { wrapper, active } = createHost(false, onOutsideClick)

        active.value = true
        await nextTick()

        const outside = document.createElement('button')
        document.body.appendChild(outside)
        outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

        expect(onOutsideClick).toHaveBeenCalledTimes(1)
        wrapper.unmount()
        outside.remove()
    })

    it('stops listening when active becomes false', async () => {
        const onOutsideClick = vi.fn()
        const { wrapper, active } = createHost(true, onOutsideClick)

        active.value = false
        await nextTick()

        const outside = document.createElement('button')
        document.body.appendChild(outside)
        outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

        expect(onOutsideClick).not.toHaveBeenCalled()
        wrapper.unmount()
        outside.remove()
    })

    it('stops listening on unmount', () => {
        const onOutsideClick = vi.fn()
        const { wrapper } = createHost(true, onOutsideClick)

        wrapper.unmount()

        const outside = document.createElement('button')
        document.body.appendChild(outside)
        outside.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

        expect(onOutsideClick).not.toHaveBeenCalled()
        outside.remove()
    })

    it('excludes multiple targets', () => {
        const onOutsideClick = vi.fn()
        const activeRef = ref(true)
        const target1 = ref<HTMLElement | null>(null)
        const target2 = ref<HTMLElement | null>(null)

        const Host = defineComponent({
            setup() {
                useOutsideClick({ targets: [target1, target2], active: activeRef, onOutsideClick })
            },
            template: '<div><div id="t1" /><div id="t2" /></div>',
        })

        const wrapper = mount(Host, { attachTo: document.body })
        target1.value = wrapper.find('#t1').element as HTMLElement
        target2.value = wrapper.find('#t2').element as HTMLElement

        target1.value.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
        expect(onOutsideClick).not.toHaveBeenCalled()

        target2.value.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))
        expect(onOutsideClick).not.toHaveBeenCalled()

        wrapper.unmount()
    })

    it('does not call onOutsideClick when clicking inside another layer above', () => {
        const onOutsideClick = vi.fn()
        const lowerTarget = ref<HTMLElement | null>(null)
        const upperTarget = ref<HTMLElement | null>(null)

        const Host = defineComponent({
            setup() {
                const lowerLayer = useLayer({
                    active: ref(true),
                    targets: [lowerTarget],
                })

                useLayer({
                    active: ref(true),
                    targets: [upperTarget],
                })

                useOutsideClick({
                    targets: [lowerTarget],
                    active: ref(true),
                    onOutsideClick,
                    layer: lowerLayer,
                })
            },
            template: '<div><div id="lower" /><div id="upper" /></div>',
        })

        const wrapper = mount(Host, { attachTo: document.body })
        lowerTarget.value = wrapper.find('#lower').element as HTMLElement
        upperTarget.value = wrapper.find('#upper').element as HTMLElement

        upperTarget.value.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))

        expect(onOutsideClick).not.toHaveBeenCalled()
        wrapper.unmount()
    })
})
