import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'

describe('isClient', () => {
    beforeEach(() => {
        vi.resetModules()
    })

    afterEach(() => {
        vi.unstubAllGlobals()
    })

    it('returns true when document is available', async () => {
        const { isClient } = await import('./isClient')

        expect(isClient).toBe(true)
    })

    it('returns false when document is unavailable', async () => {
        vi.stubGlobal('document', undefined)

        const { isClient } = await import('./isClient')

        expect(isClient).toBe(false)
    })
})
