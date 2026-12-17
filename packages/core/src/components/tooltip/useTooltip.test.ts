import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useTooltip } from './useTooltip'
import { provideTooltipContext, useTooltipContext } from './TooltipContext'

function createHost(props: Parameters<typeof useTooltip>[0] = {}) {
    let exposed: ReturnType<typeof useTooltip>

    const Host = defineComponent({
        setup() {
            exposed = useTooltip(props)
        },
        template: '<div />',
    })

    const wrapper = mount(Host, { attachTo: document.body })

    return {
        wrapper,
        get state() {
            return exposed.state
        },
        get actions() {
            return exposed.actions
        },
        get bindings() {
            return exposed.bindings
        },
    }
}

describe('useTooltip', () => {
    beforeEach(() => {
        vi.useFakeTimers()
    })

    afterEach(() => {
        vi.useRealTimers()
    })

    describe('state', () => {
        it('isOpen defaults to false', () => {
            const { state, wrapper } = createHost()
            expect(state.isOpen).toBe(false)
            wrapper.unmount()
        })

        it('isDisabled defaults to false', () => {
            const { state, wrapper } = createHost()
            expect(state.isDisabled).toBe(false)
            wrapper.unmount()
        })

        it('isPresent mirrors isOpen', async () => {
            const { state, actions, wrapper } = createHost({ delayDuration: 0 })
            actions.open()
            await nextTick()
            expect(state.isPresent).toBe(state.isOpen)
            wrapper.unmount()
        })

        it('content id is a string', () => {
            const { bindings, wrapper } = createHost()
            expect(typeof bindings.content.id).toBe('string')
            wrapper.unmount()
        })

        it('reacts when disabled ref changes', async () => {
            const disabled = ref(false)
            const { state, wrapper } = createHost({ disabled })

            expect(state.isDisabled).toBe(false)

            disabled.value = true
            await nextTick()

            expect(state.isDisabled).toBe(true)

            wrapper.unmount()
        })
    })

    describe('actions', () => {
        it('open sets isOpen to true', async () => {
            const { state, actions, wrapper } = createHost()
            actions.open()
            await nextTick()
            expect(state.isOpen).toBe(true)
            wrapper.unmount()
        })

        it('close sets isOpen to false', async () => {
            const { state, actions, wrapper } = createHost()
            actions.open()
            await nextTick()
            actions.close()
            await nextTick()
            expect(state.isOpen).toBe(false)
            wrapper.unmount()
        })

        it('open does nothing when disabled', async () => {
            const { state, actions, wrapper } = createHost({ disabled: true })
            actions.open()
            await nextTick()
            expect(state.isOpen).toBe(false)
            wrapper.unmount()
        })
    })

    describe('delay', () => {
        it('opens after default delay on pointerenter', async () => {
            const { state, bindings, wrapper } = createHost()

            bindings.trigger.onPointerenter()

            expect(state.isOpen).toBe(false)

            vi.advanceTimersByTime(700)
            await nextTick()

            expect(state.isOpen).toBe(true)

            wrapper.unmount()
        })

        it('opens immediately with delayDuration 0', async () => {
            const { state, bindings, wrapper } = createHost({ delayDuration: 0 })

            bindings.trigger.onPointerenter()
            await nextTick()

            expect(state.isOpen).toBe(true)

            wrapper.unmount()
        })

        it('cancels delay on pointerleave', async () => {
            const { state, bindings, wrapper } = createHost()

            bindings.trigger.onPointerenter()
            bindings.trigger.onPointerleave()

            vi.advanceTimersByTime(700)
            await nextTick()

            expect(state.isOpen).toBe(false)

            wrapper.unmount()
        })

        it('respects custom delayDuration', async () => {
            const { state, bindings, wrapper } = createHost({ delayDuration: 300 })

            bindings.trigger.onPointerenter()

            vi.advanceTimersByTime(299)
            await nextTick()
            expect(state.isOpen).toBe(false)

            vi.advanceTimersByTime(1)
            await nextTick()
            expect(state.isOpen).toBe(true)

            wrapper.unmount()
        })

        it('does not open on touch pointerenter', async () => {
            const { state, bindings, wrapper } = createHost({ delayDuration: 0 })

            bindings.trigger.onPointerenter({ pointerType: 'touch' } as PointerEvent)
            await nextTick()

            expect(state.isOpen).toBe(false)

            wrapper.unmount()
        })

        it('opens on pen pointerenter', async () => {
            const { state, bindings, wrapper } = createHost({ delayDuration: 0 })

            bindings.trigger.onPointerenter({ pointerType: 'pen' } as PointerEvent)
            await nextTick()

            expect(state.isOpen).toBe(true)

            wrapper.unmount()
        })
    })

    describe('delayDuration as a ref', () => {
        it('reads the latest value on each hover', async () => {
            const delayDuration = ref(700)
            const { state, bindings, wrapper } = createHost({ delayDuration })

            delayDuration.value = 100
            bindings.trigger.onPointerenter()

            vi.advanceTimersByTime(100)
            await nextTick()
            expect(state.isOpen).toBe(true)

            wrapper.unmount()
        })

        it('opens immediately when the ref is 0', async () => {
            const delayDuration = ref(700)
            const { state, bindings, wrapper } = createHost({ delayDuration })

            delayDuration.value = 0
            bindings.trigger.onPointerenter()
            await nextTick()
            expect(state.isOpen).toBe(true)

            wrapper.unmount()
        })
    })

    describe('bindings.trigger', () => {
        it('data-state reflects isOpen', async () => {
            const { bindings, actions, wrapper } = createHost()
            expect(bindings.trigger['data-state']).toBe('closed')
            actions.open()
            await nextTick()
            expect(bindings.trigger['data-state']).toBe('open')
            wrapper.unmount()
        })

        it('does not expose aria-describedby when closed', () => {
            const { bindings, wrapper } = createHost()

            expect(bindings.trigger['aria-describedby']).toBeUndefined()

            wrapper.unmount()
        })

        it('aria-describedby references the content when open', async () => {
            const { bindings, actions, wrapper } = createHost()

            actions.open()
            await nextTick()

            expect(bindings.trigger['aria-describedby']).toBe(bindings.content.id)

            wrapper.unmount()
        })

        it('onFocus opens after the default delay', async () => {
            const { state, bindings, wrapper } = createHost()

            bindings.trigger.onFocus()

            expect(state.isOpen).toBe(false)

            vi.advanceTimersByTime(700)

            await nextTick()

            expect(state.isOpen).toBe(true)

            wrapper.unmount()
        })

        it('onBlur closes after the close delay', async () => {
            const { state, actions, bindings, wrapper } = createHost()

            actions.open()
            await nextTick()

            bindings.trigger.onBlur()

            expect(state.isOpen).toBe(true)

            vi.advanceTimersByTime(100)
            await nextTick()

            expect(state.isOpen).toBe(false)

            wrapper.unmount()
        })

        it('onPointerleave closes via delay', async () => {
            const { state, bindings, wrapper } = createHost()

            bindings.trigger.onPointerenter()

            vi.advanceTimersByTime(700)
            await nextTick()

            expect(state.isOpen).toBe(true)

            bindings.trigger.onPointerleave()

            expect(state.isOpen).toBe(true)

            vi.advanceTimersByTime(100)
            await nextTick()

            expect(state.isOpen).toBe(false)

            wrapper.unmount()
        })
    })

    describe('bindings.content', () => {
        it('role is tooltip', () => {
            const { bindings, wrapper } = createHost()
            expect(bindings.content.role).toBe('tooltip')
            wrapper.unmount()
        })

        it('data-state reflects isOpen', async () => {
            const { bindings, actions, wrapper } = createHost()

            expect(bindings.content['data-state']).toBe('closed')

            actions.open()
            await nextTick()

            expect(bindings.content['data-state']).toBe('open')

            wrapper.unmount()
        })
    })

    describe('escape', () => {
        it('closes on Escape key', async () => {
            const { state, actions, wrapper } = createHost()

            actions.open()
            await nextTick()

            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))

            await nextTick()

            expect(state.isOpen).toBe(false)

            wrapper.unmount()
        })

        it('closes on Escape when closeOnEscape is true', async () => {
            const { state, actions, wrapper } = createHost({ closeOnEscape: true })
            actions.open()
            await nextTick()

            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
            await nextTick()

            expect(state.isOpen).toBe(false)
            wrapper.unmount()
        })

        it('does not close on Escape when closeOnEscape is false', async () => {
            const { state, actions, wrapper } = createHost({ closeOnEscape: false })
            actions.open()
            await nextTick()

            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
            await nextTick()

            expect(state.isOpen).toBe(true)
            wrapper.unmount()
        })
    })

    describe('context', () => {
        it('useTooltipContext throws outside provider', () => {
            const Host = defineComponent({
                setup() {
                    useTooltipContext()
                },
                template: '<div />',
            })

            expect(() => mount(Host)).toThrow('[headless-ui] useTooltipContext must be used within a Tooltip')
        })

        it('useTooltipContext returns api inside provider', () => {
            let innerApi: ReturnType<typeof useTooltipContext> | undefined

            const Child = defineComponent({
                setup() {
                    innerApi = useTooltipContext()
                },
                template: '<div />',
            })

            const Parent = defineComponent({
                components: { Child },
                setup() {
                    const api = useTooltip()
                    provideTooltipContext(api)
                },
                template: '<Child />',
            })

            mount(Parent, { attachTo: document.body })

            expect(innerApi).toBeDefined()
            expect(typeof innerApi!.state.isOpen).toBe('boolean')
        })
    })

    describe('warnings', () => {
        let warnSpy: ReturnType<typeof vi.spyOn>

        beforeEach(() => {
            warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
        })

        afterEach(() => {
            warnSpy.mockRestore()
        })

        it('open warns once and does nothing when the tooltip is disabled', async () => {
            const onOpenChange = vi.fn()
            const { state, actions, wrapper } = createHost({ disabled: true, onOpenChange })
            actions.open()
            await nextTick()
            expect(state.isOpen).toBe(false)
            expect(onOpenChange).not.toHaveBeenCalled()
            expect(warnSpy).toHaveBeenCalledTimes(1)
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('useTooltip().actions.open()'))
            wrapper.unmount()
        })

        it('does not warn when the pointer enters a disabled trigger', async () => {
            const { state, bindings, wrapper } = createHost({ disabled: true })
            bindings.trigger.onPointerenter()
            vi.advanceTimersByTime(700)
            await nextTick()
            expect(state.isOpen).toBe(false)
            expect(warnSpy).not.toHaveBeenCalled()
            wrapper.unmount()
        })

        it('does not warn when a disabled trigger receives focus', async () => {
            const { state, bindings, wrapper } = createHost({ disabled: true })
            bindings.trigger.onFocus()
            vi.advanceTimersByTime(700)
            await nextTick()
            expect(state.isOpen).toBe(false)
            expect(warnSpy).not.toHaveBeenCalled()
            wrapper.unmount()
        })

        it('does not warn when the tooltip becomes disabled while the delay is pending', async () => {
            const disabled = ref(false)
            const { state, bindings, wrapper } = createHost({ disabled })
            bindings.trigger.onPointerenter()
            disabled.value = true
            vi.advanceTimersByTime(700)
            await nextTick()
            expect(state.isOpen).toBe(false)
            expect(warnSpy).not.toHaveBeenCalled()
            wrapper.unmount()
        })

        it('does not warn for a valid open', async () => {
            const { state, actions, wrapper } = createHost()
            actions.open()
            await nextTick()
            expect(state.isOpen).toBe(true)
            expect(warnSpy).not.toHaveBeenCalled()
            wrapper.unmount()
        })
    })
})
