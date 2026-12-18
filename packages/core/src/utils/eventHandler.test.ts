import { describe, it, expect, vi } from 'vitest'
import { composeHandlers } from './eventHandler'

describe('composeHandlers', () => {
    it('calls userHandler first then internalHandler', () => {
        const order: string[] = []
        const userHandler = vi.fn(() => order.push('user'))
        const internalHandler = vi.fn(() => order.push('internal'))

        const composed = composeHandlers(userHandler, internalHandler)
        composed(new MouseEvent('click'))

        expect(order).toEqual(['user', 'internal'])
    })

    it('calls internalHandler when userHandler is undefined', () => {
        const internalHandler = vi.fn()
        const composed = composeHandlers(undefined, internalHandler)

        composed(new MouseEvent('click'))

        expect(internalHandler).toHaveBeenCalledTimes(1)
    })

    it('passes the same event to both handlers', () => {
        const event = new MouseEvent('click')
        const userHandler = vi.fn()
        const internalHandler = vi.fn()

        const composed = composeHandlers(userHandler, internalHandler)
        composed(event)

        expect(userHandler).toHaveBeenCalledWith(event)
        expect(internalHandler).toHaveBeenCalledWith(event)
    })

    it('does not call internalHandler when userHandler prevents default', () => {
        const internalHandler = vi.fn()
        const userHandler = (event: MouseEvent) => event.preventDefault()

        const composed = composeHandlers(userHandler, internalHandler)
        const event = new MouseEvent('click', { cancelable: true })

        composed(event)

        expect(internalHandler).not.toHaveBeenCalled()
    })
})
