import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { defineComponent } from 'vue'
import { mount } from '@vue/test-utils'
import { useScrollLock } from './useScrollLock'

function createHost(mode: 'padding' | 'margin' | 'none' = 'padding') {
    let exposed: ReturnType<typeof useScrollLock>

    const Host = defineComponent({
        setup() {
            exposed = useScrollLock(mode)
        },
        template: '<div />',
    })

    const wrapper = mount(Host, { attachTo: document.body })
    return {
        wrapper,
        get lock() {
            return exposed.lock
        },
        get unlock() {
            return exposed.unlock
        },
    }
}

describe('useScrollLock', () => {
    beforeEach(() => {
        document.body.style.overflow = ''
        document.body.style.paddingRight = ''
        document.body.style.marginRight = ''
    })

    afterEach(() => {
        vi.restoreAllMocks()
    })

    describe('single instance', () => {
        it('lock sets overflow to hidden', () => {
            const { lock, wrapper } = createHost()
            lock()
            expect(document.body.style.overflow).toBe('hidden')
            wrapper.unmount()
        })

        it('unlock restores overflow', () => {
            const { lock, unlock, wrapper } = createHost()
            lock()
            unlock()
            expect(document.body.style.overflow).toBe('')
            wrapper.unmount()
        })

        it('unlock on unmount restores overflow', () => {
            const { lock, wrapper } = createHost()
            lock()
            wrapper.unmount()
            expect(document.body.style.overflow).toBe('')
        })

        it('calling lock twice does not double lock', () => {
            const { lock, unlock, wrapper } = createHost()
            lock()
            lock()
            unlock()
            expect(document.body.style.overflow).toBe('')
            wrapper.unmount()
        })

        it('calling unlock without lock does nothing', () => {
            const { unlock, wrapper } = createHost()
            unlock()
            expect(document.body.style.overflow).toBe('')
            wrapper.unmount()
        })

        it('compensates the scrollbar with padding', () => {
            vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1000)
            vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(980)

            document.body.style.paddingRight = '12px'

            const { lock, unlock, wrapper } = createHost('padding')
            lock()

            expect(document.body.style.paddingRight).toBe('32px')

            unlock()
            expect(document.body.style.paddingRight).toBe('12px')
            wrapper.unmount()
        })

        it('compensates the scrollbar with margin', () => {
            vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1000)
            vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(980)

            document.body.style.marginRight = '8px'

            const { lock, unlock, wrapper } = createHost('margin')
            lock()

            expect(document.body.style.marginRight).toBe('28px')

            unlock()
            expect(document.body.style.marginRight).toBe('8px')
            wrapper.unmount()
        })

        it('does not compensate the scrollbar in none mode', () => {
            vi.spyOn(window, 'innerWidth', 'get').mockReturnValue(1000)
            vi.spyOn(document.documentElement, 'clientWidth', 'get').mockReturnValue(980)

            const { lock, unlock, wrapper } = createHost('none')
            lock()

            expect(document.body.style.overflow).toBe('hidden')
            expect(document.body.style.paddingRight).toBe('')
            expect(document.body.style.marginRight).toBe('')

            unlock()
            expect(document.body.style.overflow).toBe('')
            wrapper.unmount()
        })

        it('restores all original inline styles', () => {
            document.body.style.overflow = 'auto'
            document.body.style.paddingRight = '12px'
            document.body.style.marginRight = '8px'

            const { lock, unlock, wrapper } = createHost()
            lock()

            expect(document.body.style.overflow).toBe('hidden')

            unlock()

            expect(document.body.style.overflow).toBe('auto')
            expect(document.body.style.paddingRight).toBe('12px')
            expect(document.body.style.marginRight).toBe('8px')

            wrapper.unmount()
        })
    })

    describe('multiple instances — reference counter', () => {
        it('body stays locked while any instance holds a lock', () => {
            const a = createHost()
            const b = createHost()

            a.lock()
            b.lock()

            a.unlock()
            // B is still locked — body should remain hidden
            expect(document.body.style.overflow).toBe('hidden')

            b.unlock()
            expect(document.body.style.overflow).toBe('')

            a.wrapper.unmount()
            b.wrapper.unmount()
        })

        it('second lock does not overwrite original overflow', () => {
            const a = createHost()
            const b = createHost()

            a.lock()
            b.lock()
            b.unlock()
            a.unlock()

            expect(document.body.style.overflow).toBe('')

            a.wrapper.unmount()
            b.wrapper.unmount()
        })

        it('unmounting one dialog does not unlock for the other', () => {
            const a = createHost()
            const b = createHost()

            a.lock()
            b.lock()

            a.wrapper.unmount()
            expect(document.body.style.overflow).toBe('hidden')

            b.wrapper.unmount()
            expect(document.body.style.overflow).toBe('')
        })
    })
})
