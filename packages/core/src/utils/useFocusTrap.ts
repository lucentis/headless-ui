import { watch, onUnmounted } from 'vue'
import type { Ref } from 'vue'
import { isClient } from './isClient'
import { Keys } from './keys'
import { getFocusableElements, useFocusManagement } from './useFocusManagement'

export interface UseFocusTrapOptions {
    container: Ref<HTMLElement | null>
    active: Ref<boolean>
    initialFocus?: Ref<HTMLElement | null>
    /** Fallback target when the element that was focused on activation is unusable. See useFocusManagement. */
    returnFocus?: Ref<HTMLElement | null>
}

/**
 * Keeps keyboard focus within a container while active.
 *
 * Focus placement and restoration are handled by useFocusManagement.
 *
 * @param options - Focus trap configuration.
 */
export function useFocusTrap(options: UseFocusTrapOptions): void {
    const { container, active, initialFocus, returnFocus } = options

    useFocusManagement({ container, active, initialFocus, returnFocus })

    let isTrapped = false

    function onKeydown(event: KeyboardEvent): void {
        if (event.key !== Keys.Tab) return

        const el = container.value
        if (!el) return

        const focusable = getFocusableElements(el)
        if (focusable.length === 0) {
            event.preventDefault()
            return
        }

        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        const current = document.activeElement

        // The focus is lost or on the container itself: bring it back inside.
        // An element outside the container is left alone, it may belong to a nested layer.
        if (!current || current === document.body || current === el) {
            event.preventDefault()
            const target = event.shiftKey ? last : first
            target.focus()
            return
        }

        if (event.shiftKey) {
            if (document.activeElement === first) {
                event.preventDefault()
                last.focus()
            }
        } else {
            if (document.activeElement === last) {
                event.preventDefault()
                first.focus()
            }
        }
    }

    function activateTrap(): void {
        if (!isClient || isTrapped || !container.value) return

        document.addEventListener('keydown', onKeydown)
        isTrapped = true
    }

    function deactivateTrap(): void {
        if (!isClient || !isTrapped) return

        document.removeEventListener('keydown', onKeydown)
        isTrapped = false
    }

    watch(
        [active, container],
        ([isActive, el]) => {
            if (isActive && el) activateTrap()
            else deactivateTrap()
        },
        { immediate: true, flush: 'post' },
    )

    onUnmounted(deactivateTrap)
}
