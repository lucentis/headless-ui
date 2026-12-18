import { afterEach, describe, it, expect } from 'vitest'
import { defineComponent, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useLayer } from './useLayer'

function createLayerHost(options: { active?: boolean; modal?: boolean } = {}) {
    const active = ref(options.active ?? true)
    const modal = ref(options.modal ?? false)
    const target = ref<HTMLElement | null>(null)

    let layer!: ReturnType<typeof useLayer>

    const Host = defineComponent({
        setup() {
            layer = useLayer({
                active,
                modal,
                targets: [target],
            })
        },
        template: '<div />',
    })

    const wrapper = mount(Host, { attachTo: document.body })
    target.value = wrapper.element as HTMLElement

    return {
        wrapper,
        active,
        modal,
        target,
        get layer() {
            return layer
        },
    }
}

const wrappers: ReturnType<typeof createLayerHost>[] = []

function createLayer(options: { active?: boolean; modal?: boolean } = {}) {
    const host = createLayerHost(options)
    wrappers.push(host)
    return host
}

function unmountLayer(host: ReturnType<typeof createLayerHost>) {
    host.wrapper.unmount()

    const index = wrappers.indexOf(host)
    if (index !== -1) wrappers.splice(index, 1)
}

afterEach(() => {
    wrappers.forEach(({ wrapper }) => wrapper.unmount())
    wrappers.length = 0
})

describe('useLayer', () => {
    describe('stack', () => {
        it('adds an active layer to the stack', () => {
            const { layer } = createLayer()

            expect(layer.isTopLayer.value).toBe(true)
        })

        it('does not add an inactive layer to the stack', () => {
            const { layer } = createLayer({ active: false })

            expect(layer.isTopLayer.value).toBe(false)
        })

        it('identifies the topmost active layer', () => {
            const first = createLayer()
            const second = createLayer()

            expect(first.layer.isTopLayer.value).toBe(false)
            expect(second.layer.isTopLayer.value).toBe(true)
        })

        it('removes a layer when it becomes inactive', () => {
            const first = createLayer()
            const second = createLayer()

            second.active.value = false

            expect(first.layer.isTopLayer.value).toBe(true)
            expect(second.layer.isTopLayer.value).toBe(false)
        })

        it('moves a reactivated layer to the top of the stack', () => {
            const first = createLayer()
            const second = createLayer()

            second.active.value = false
            second.active.value = true

            expect(first.layer.isTopLayer.value).toBe(false)
            expect(second.layer.isTopLayer.value).toBe(true)
        })

        it('removes a layer when its component is unmounted', () => {
            const first = createLayer()
            const second = createLayer()

            unmountLayer(second)

            expect(first.layer.isTopLayer.value).toBe(true)
        })
    })

    describe('outside click', () => {
        it('accepts clicks outside when there are no layers above', () => {
            const { layer } = createLayer()
            const outside = document.createElement('div')

            expect(layer.acceptsOutsideClick(outside)).toBe(true)
        })

        it('rejects clicks inside a layer above', () => {
            const first = createLayer()
            const second = createLayer()
            const inside = document.createElement('button')

            second.target.value!.appendChild(inside)

            expect(first.layer.acceptsOutsideClick(inside)).toBe(false)
        })

        it('rejects clicks inside a Shadow DOM target above', () => {
            const first = createLayer()
            const second = createLayer()

            const shadowHost = document.createElement('div')
            const shadowRoot = shadowHost.attachShadow({ mode: 'open' })
            const shadowTarget = document.createElement('div')
            const inside = document.createElement('button')

            shadowTarget.appendChild(inside)
            shadowRoot.appendChild(shadowTarget)
            document.body.appendChild(shadowHost)

            second.target.value = shadowTarget

            const composedPath = [inside, shadowTarget, shadowRoot, shadowHost, document, window]

            expect(first.layer.acceptsOutsideClick(shadowHost, composedPath)).toBe(false)

            shadowHost.remove()
        })

        it('accepts clicks outside non-modal layers above', () => {
            const first = createLayer()
            createLayer()

            const outside = document.createElement('div')

            expect(first.layer.acceptsOutsideClick(outside)).toBe(true)
        })

        it('rejects clicks outside when a modal layer is above', () => {
            const first = createLayer()
            createLayer({ modal: true })

            const outside = document.createElement('div')

            expect(first.layer.acceptsOutsideClick(outside)).toBe(false)
        })

        it('reacts to changes in the modal state of a layer above', () => {
            const first = createLayer()
            const second = createLayer()

            const outside = document.createElement('div')

            expect(first.layer.acceptsOutsideClick(outside)).toBe(true)

            second.modal.value = true

            expect(first.layer.acceptsOutsideClick(outside)).toBe(false)
        })
    })
})
