import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { useOpenState } from './useOpenState'

function createHost(options: Parameters<typeof useOpenState>[0] = {}) {
    let exposed: ReturnType<typeof useOpenState>

    const Host = defineComponent({
        setup() {
            exposed = useOpenState(options)
        },
        template: '<div />',
    })

    const wrapper = mount(Host)

    return {
        wrapper,
        get isOpen() {
            return exposed.isOpen
        },
        get isPresent() {
            return exposed.isPresent
        },
        get open() {
            return exposed.open
        },
        get close() {
            return exposed.close
        },
        get toggle() {
            return exposed.toggle
        },
        get setOpen() {
            return exposed.setOpen
        },
    }
}

describe('useOpenState', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    describe('initial state', () => {
        it('isOpen defaults to false', () => {
            const { isOpen, wrapper } = createHost()

            expect(isOpen.value).toBe(false)

            wrapper.unmount()
        })

        it('isOpen respects defaultOpen', () => {
            const { isOpen, wrapper } = createHost({ defaultOpen: true })

            expect(isOpen.value).toBe(true)

            wrapper.unmount()
        })

        it('isPresent mirrors the initial isOpen value', () => {
            const { isOpen, isPresent, wrapper } = createHost({ defaultOpen: true })

            expect(isPresent.value).toBe(isOpen.value)

            wrapper.unmount()
        })

        it('reflects changes to the controlled open ref', async () => {
            const open = ref(false)
            const { isOpen, wrapper } = createHost({ open })

            open.value = true
            await nextTick()

            expect(isOpen.value).toBe(true)

            wrapper.unmount()
        })
    })

    describe('actions', () => {
        it('open sets isOpen to true', async () => {
            const { isOpen, open, wrapper } = createHost()

            open()
            await nextTick()

            expect(isOpen.value).toBe(true)

            wrapper.unmount()
        })

        it('close sets isOpen to false', async () => {
            const { isOpen, close, wrapper } = createHost({ defaultOpen: true })

            close()
            await nextTick()

            expect(isOpen.value).toBe(false)

            wrapper.unmount()
        })

        it('toggle flips isOpen', async () => {
            const { isOpen, toggle, wrapper } = createHost()

            toggle()
            await nextTick()
            expect(isOpen.value).toBe(true)

            toggle()
            await nextTick()
            expect(isOpen.value).toBe(false)

            wrapper.unmount()
        })

        it('setOpen sets an explicit value', async () => {
            const { isOpen, setOpen, wrapper } = createHost()

            setOpen(true)
            await nextTick()

            expect(isOpen.value).toBe(true)

            wrapper.unmount()
        })
    })

    describe('controlled state', () => {
        it('requests a state change without mutating the controlled value', async () => {
            const open = ref(false)
            const onOpenChange = vi.fn()
            const { isOpen, toggle, wrapper } = createHost({
                open,
                onOpenChange,
            })

            toggle()
            await nextTick()

            expect(onOpenChange).toHaveBeenCalledWith(true)
            expect(isOpen.value).toBe(false)
            expect(open.value).toBe(false)

            wrapper.unmount()
        })

        it('reflects controlled changes in isOpen and isPresent', async () => {
            const open = ref(false)
            const { isOpen, isPresent, wrapper } = createHost({ open })

            open.value = true
            await nextTick()

            expect(isOpen.value).toBe(true)
            expect(isPresent.value).toBe(true)

            open.value = false
            await nextTick()

            expect(isOpen.value).toBe(false)
            expect(isPresent.value).toBe(false)

            wrapper.unmount()
        })
    })

    describe('onOpenChange', () => {
        it('calls onOpenChange when opening', () => {
            const onOpenChange = vi.fn()
            const { open, wrapper } = createHost({ onOpenChange })

            open()

            expect(onOpenChange).toHaveBeenCalledWith(true)

            wrapper.unmount()
        })

        it('calls onOpenChange when closing', () => {
            const onOpenChange = vi.fn()
            const { close, wrapper } = createHost({
                defaultOpen: true,
                onOpenChange,
            })

            close()

            expect(onOpenChange).toHaveBeenCalledWith(false)

            wrapper.unmount()
        })
    })

    describe('presence', () => {
        it('keeps the element present until the animation duration has elapsed', async () => {
            const { isOpen, isPresent, close, wrapper } = createHost({
                defaultOpen: true,
                animationDuration: 200,
            })

            close()
            await nextTick()

            expect(isOpen.value).toBe(false)
            expect(isPresent.value).toBe(true)

            vi.advanceTimersByTime(199)
            expect(isPresent.value).toBe(true)

            vi.advanceTimersByTime(1)
            expect(isPresent.value).toBe(false)

            wrapper.unmount()
        })

        it('does not delay removal when animationDuration is zero', async () => {
            const { isPresent, close, wrapper } = createHost({
                defaultOpen: true,
                animationDuration: 0,
            })

            close()
            await nextTick()

            expect(isPresent.value).toBe(false)
            expect(vi.getTimerCount()).toBe(0)

            wrapper.unmount()
        })
    })
})
