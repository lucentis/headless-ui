import { watch, onUnmounted } from 'vue'
import type { Ref } from 'vue'
import { isClient } from './isClient'

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'area[href]',
    'button:not(:disabled)',
    'input:not(:disabled):not([type="hidden"])',
    'select:not(:disabled)',
    'textarea:not(:disabled)',
    'audio[controls]',
    'video[controls]',
    'summary',
    '[contenteditable]:not([contenteditable="false"])',
    '[tabindex]',
].join(', ')

export interface UseFocusManagementOptions {
    container: Ref<HTMLElement | null>
    active: Ref<boolean>
    initialFocus?: Ref<HTMLElement | null>
    /**
     * Determines whether focus should be restored when deactivated.
     * Defaults to restoring unless the focus has moved to another element: it must be inside the container,
     * or lost on the body (for example because the container was unmounted).
     */
    shouldRestoreFocus?: () => boolean
    /** Fallback target when the element that was focused on activation is unusable, for example `body` when a click does not focus a button. */
    returnFocus?: Ref<HTMLElement | null>
}

/** @internal */
export function getFocusableElements(container: HTMLElement): HTMLElement[] {
    return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter((el) => {
        if (el.tabIndex < 0) return false
        if (el.closest('[inert]')) return false
        if (el.closest('[hidden]')) return false

        const style = window.getComputedStyle(el)

        return style.display !== 'none' && style.visibility !== 'hidden'
    })
}

function getInitialFocusTarget(container: HTMLElement, initialFocus?: HTMLElement | null): HTMLElement {
    // 1. initialFocus prop
    if (initialFocus) return initialFocus

    // 2. data-autofocus attribute
    const autofocus = container.querySelectorAll<HTMLElement>('[data-autofocus]')

    for (const el of autofocus) {
        if (el.matches(':disabled')) continue
        if (el.closest('[inert]') || el.closest('[hidden]')) continue

        const style = window.getComputedStyle(el)

        if (style.display !== 'none' && style.visibility !== 'hidden') {
            return el
        }
    }

    // 3. first focusable element
    const focusable = getFocusableElements(container)
    if (focusable.length > 0) return focusable[0]

    // 4. container itself
    container.setAttribute('tabindex', '-1')
    return container
}

/**
 * Moves focus into a container when activated and restores the previous focus when deactivated.
 *
 * @param options - Focus management configuration.
 */
export function useFocusManagement(options: UseFocusManagementOptions): void {
    const { container, active, initialFocus, shouldRestoreFocus = isFocusLostOrInside, returnFocus } = options

    let previousFocus: HTMLElement | null = null
    let isFocused = false

    function isFocusLostOrInside(): boolean {
        const current = document.activeElement

        return !current || current === document.body || (container.value?.contains(current) ?? false)
    }

    function activate(): void {
        if (!isClient || isFocused) return

        const el = container.value
        if (!el) return

        previousFocus = document.activeElement as HTMLElement

        const target = getInitialFocusTarget(el, initialFocus?.value)
        target.focus({ preventScroll: true })

        isFocused = true
    }

    function deactivate(): void {
        if (!isClient || !isFocused) return

        if (shouldRestoreFocus()) {
            const usable = previousFocus && previousFocus !== document.body && document.contains(previousFocus)
            const target = usable ? previousFocus : returnFocus?.value

            if (target && document.contains(target)) target.focus({ preventScroll: true })
        }

        previousFocus = null
        isFocused = false
    }

    watch(
        [active, container],
        ([isActive, el]) => {
            if (isActive && el) activate()
            else deactivate()
        },
        { immediate: true, flush: 'post' },
    )

    onUnmounted(deactivate)
}
