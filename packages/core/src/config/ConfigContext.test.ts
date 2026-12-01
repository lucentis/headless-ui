import { describe, it, expect } from 'vitest'
import { defineComponent, h } from 'vue'
import { mount } from '@vue/test-utils'
import { provideConfig, useConfig } from './ConfigContext'

describe('configuration context', () => {
    it('uses library defaults when no configuration is provided', () => {
        const result: { config?: ReturnType<typeof useConfig> } = {}

        const Host = defineComponent({
            setup() {
                result.config = useConfig()
                return () => h('div')
            },
        })

        mount(Host)

        expect(result.config?.closeOnEscape).toBe(true)
        expect(result.config?.animationDuration).toBe(0)
        expect(result.config?.idPrefix).toBe('headless')
    })

    it('merges a subtree override with its parent configuration', () => {
        const result: {
            nested?: ReturnType<typeof useConfig>
            sibling?: ReturnType<typeof useConfig>
        } = {}

        const Nested = defineComponent({
            setup() {
                provideConfig({ closeOnEscape: false })

                const Descendant = defineComponent({
                    setup() {
                        result.nested = useConfig()
                        return () => h('div')
                    },
                })

                return () => h(Descendant)
            },
        })

        const Sibling = defineComponent({
            setup() {
                result.sibling = useConfig()
                return () => h('div')
            },
        })

        const Host = defineComponent({
            setup() {
                provideConfig({
                    closeOnEscape: true,
                    animationDuration: 200,
                    idPrefix: 'app',
                })

                return () => h('div', [h(Nested), h(Sibling)])
            },
        })

        mount(Host)

        expect(result.nested?.closeOnEscape).toBe(false)
        expect(result.nested?.animationDuration).toBe(200)
        expect(result.nested?.idPrefix).toBe('app')

        expect(result.sibling?.closeOnEscape).toBe(true)
        expect(result.sibling?.animationDuration).toBe(200)
        expect(result.sibling?.idPrefix).toBe('app')
    })

    it('uses library defaults for options not set by any provider', () => {
        const result: { config?: ReturnType<typeof useConfig> } = {}

        const Host = defineComponent({
            setup() {
                provideConfig({ animationDuration: 150 })

                const Descendant = defineComponent({
                    setup() {
                        result.config = useConfig()
                        return () => h('div')
                    },
                })

                return () => h(Descendant)
            },
        })

        mount(Host)

        expect(result.config?.animationDuration).toBe(150)
        expect(result.config?.closeOnOutsideClick).toBe(true)
        expect(result.config?.scrollLock).toBe('padding')
    })
})
