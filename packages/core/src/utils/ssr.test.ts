// @vitest-environment node

import { createSSRApp, h, ref } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { describe, expect, it } from 'vitest'

import { isClient } from './isClient'
import { useDismiss } from './useDismiss'
import { useEscape } from './useEscape'
import { useFocusTrap } from './useFocusTrap'
import { useLayer } from './useLayer'
import { useOutsideClick } from './useOutsideClick'
import { useScrollLock } from './useScrollLock'

describe('SSR utilities', () => {
    it('does not access browser APIs when rendering on the server', async () => {
        expect(isClient).toBe(false)
        expect(typeof document).toBe('undefined')
        expect(typeof window).toBe('undefined')

        const app = createSSRApp({
            setup() {
                const active = ref(true)
                const container = ref<HTMLElement | null>(null)
                const trigger = ref<HTMLElement | null>(null)
                const content = ref<HTMLElement | null>(null)

                useEscape({
                    active,
                    onEscape: () => {},
                })

                useOutsideClick({
                    targets: [content],
                    active,
                    onOutsideClick: () => {},
                })

                useLayer({
                    active,
                    targets: [trigger, content],
                })

                useDismiss({
                    active,
                    targets: [trigger, content],
                    onDismiss: () => {},
                })

                useFocusTrap({
                    container,
                    active,
                })

                const scrollLock = useScrollLock()

                scrollLock.lock()
                scrollLock.unlock()

                return () => h('div', 'SSR')
            },
        })

        await expect(renderToString(app)).resolves.toBe('<div>SSR</div>')
    })
})
