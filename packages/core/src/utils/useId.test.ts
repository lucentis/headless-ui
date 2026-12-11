import { describe, it, expect } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { useId } from './useId'

function createHost(prefixes: (string | undefined)[]) {
    let ids: string[] = []

    const Host = defineComponent({
        setup() {
            ids = prefixes.map((prefix) => useId(prefix))
            return () => h('div')
        },
    })

    mount(Host)

    return ids
}

describe('useId', () => {
    it('uses the explicit prefix', () => {
        const [id] = createHost(['dialog-content'])

        expect(id).toMatch(/^dialog-content-/)
    })

    it('uses the default prefix when none is provided', () => {
        const [id] = createHost([undefined])

        expect(id).toMatch(/^headless-/)
    })

    it('generates unique ids for multiple calls', () => {
        const [first, second, third] = createHost(['dialog-content', 'dialog-content', 'dialog-content'])

        expect(new Set([first, second, third]).size).toBe(3)
    })
})
