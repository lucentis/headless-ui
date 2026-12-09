import { describe, it, expect } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { provideConfig } from '../config'
import type { HeadlessUIConfig } from '../config'
import { useId } from './useId'

function createHost(prefixes: (string | undefined)[], config?: Partial<HeadlessUIConfig>) {
    let ids: string[] = []

    const Child = defineComponent({
        setup() {
            ids = prefixes.map((prefix) => useId(prefix))
            return () => h('div')
        },
    })

    const Host = defineComponent({
        setup() {
            if (config) {
                provideConfig(config)
            }

            return () => h(Child)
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

    it('uses the configured prefix when none is provided', () => {
        const [id] = createHost([undefined], { idPrefix: 'custom' })

        expect(id).toMatch(/^custom-/)
    })

    it('prioritizes the explicit prefix over the configured prefix', () => {
        const [id] = createHost(['dialog-content'], { idPrefix: 'custom' })

        expect(id).toMatch(/^dialog-content-/)
    })

    it('generates unique ids for multiple calls', () => {
        const [first, second, third] = createHost(['dialog-content', 'dialog-content', 'dialog-content'])

        expect(new Set([first, second, third]).size).toBe(3)
    })
})
