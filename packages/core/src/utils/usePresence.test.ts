import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent, nextTick, ref } from 'vue'
import { mount } from '@vue/test-utils'
import { usePresence } from './usePresence'

function createHost(initialOpen: boolean, animationDuration = 0) {
    const isOpen = ref(initialOpen)
    let exposed: ReturnType<typeof usePresence>

    const Host = defineComponent({
        setup() {
            exposed = usePresence(isOpen, animationDuration)
        },
        template: '<div />',
    })

    const wrapper = mount(Host)

    return {
        wrapper,
        isOpen,
        get isPresent() {
            return exposed
        },
    }
}

describe('usePresence', () => {
    beforeEach(() => vi.useFakeTimers())
    afterEach(() => vi.useRealTimers())

    describe('initial state', () => {
        it('isPresent is false when isOpen is initially false', () => {
            const { isPresent, wrapper } = createHost(false)

            expect(isPresent.value).toBe(false)

            wrapper.unmount()
        })

        it('isPresent is true when isOpen is initially true', () => {
            const { isPresent, wrapper } = createHost(true)

            expect(isPresent.value).toBe(true)

            wrapper.unmount()
        })
    })

    describe('without animation', () => {
        it('becomes present when isOpen becomes true', async () => {
            const { isOpen, isPresent, wrapper } = createHost(false)

            isOpen.value = true
            await nextTick()

            expect(isPresent.value).toBe(true)

            wrapper.unmount()
        })

        it('becomes absent when isOpen becomes false', async () => {
            const { isOpen, isPresent, wrapper } = createHost(true)

            isOpen.value = false
            await nextTick()

            expect(isPresent.value).toBe(false)

            wrapper.unmount()
        })
    })

    describe('with animation', () => {
        it('becomes present immediately when isOpen becomes true', async () => {
            const { isOpen, isPresent, wrapper } = createHost(false, 200)

            isOpen.value = true
            await nextTick()

            expect(isPresent.value).toBe(true)

            wrapper.unmount()
        })

        it('stays present until the animation duration has elapsed', async () => {
            const { isOpen, isPresent, wrapper } = createHost(true, 200)

            isOpen.value = false
            await nextTick()

            vi.advanceTimersByTime(199)
            expect(isPresent.value).toBe(true)

            vi.advanceTimersByTime(1)
            expect(isPresent.value).toBe(false)

            wrapper.unmount()
        })

        it('cancels the exit timer when isOpen becomes true again', async () => {
            const { isOpen, isPresent, wrapper } = createHost(true, 200)

            isOpen.value = false
            await nextTick()

            vi.advanceTimersByTime(100)

            isOpen.value = true
            await nextTick()

            vi.advanceTimersByTime(200)

            expect(isPresent.value).toBe(true)

            wrapper.unmount()
        })

        it('starts a new exit timer after reopening', async () => {
            const { isOpen, isPresent, wrapper } = createHost(true, 200)

            isOpen.value = false
            await nextTick()

            vi.advanceTimersByTime(100)

            isOpen.value = true
            await nextTick()

            isOpen.value = false
            await nextTick()

            vi.advanceTimersByTime(199)
            expect(isPresent.value).toBe(true)

            vi.advanceTimersByTime(1)
            expect(isPresent.value).toBe(false)

            wrapper.unmount()
        })

        it('clears the exit timer when the component unmounts', async () => {
            const { isOpen, wrapper } = createHost(true, 200)

            isOpen.value = false
            await nextTick()

            expect(vi.getTimerCount()).toBe(1)

            wrapper.unmount()

            expect(vi.getTimerCount()).toBe(0)
        })
    })

    describe('animation duration', () => {
        it('does not delay removal when the duration is zero', async () => {
            const { isOpen, isPresent, wrapper } = createHost(true, 0)

            isOpen.value = false
            await nextTick()

            expect(isPresent.value).toBe(false)
            expect(vi.getTimerCount()).toBe(0)

            wrapper.unmount()
        })

        it('does not delay removal when the duration is negative', async () => {
            const { isOpen, isPresent, wrapper } = createHost(true, -100)

            isOpen.value = false
            await nextTick()

            expect(isPresent.value).toBe(false)
            expect(vi.getTimerCount()).toBe(0)

            wrapper.unmount()
        })
    })
})
