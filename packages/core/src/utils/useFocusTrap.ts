import { watch, onUnmounted } from 'vue'
import type { Ref } from 'vue'
import { isClient } from './isClient'
import { Keys } from './keys'

const FOCUSABLE_SELECTOR = [
    'a[href]',
    'button:not([disabled])',
    'input:not([disabled])',
    'select:not([disabled])',
    'textarea:not([disabled])',
    '[tabindex]',
].join(', ')

export interface UseFocusTrapOptions {
    container: Ref<HTMLElement | null>
    active: Ref<boolean>
    initialFocus?: Ref<HTMLElement | null>
}

function getFocusableElements(container: HTMLElement): HTMLElement[] {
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

export function useFocusTrap(options: UseFocusTrapOptions): void {
    const { container, active, initialFocus } = options

    let previousFocus: HTMLElement | null = null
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

    function activate(): void {
        if (!isClient || isTrapped) return

        const el = container.value
        if (!el) return

        previousFocus = document.activeElement as HTMLElement

        const target = getInitialFocusTarget(el, initialFocus?.value)
        target.focus({ preventScroll: true })

        document.addEventListener('keydown', onKeydown)
        isTrapped = true
    }

    function deactivate(): void {
        if (!isClient || !isTrapped) return

        document.removeEventListener('keydown', onKeydown)

        if (previousFocus && document.contains(previousFocus)) {
            previousFocus.focus({ preventScroll: true })
        }

        previousFocus = null
        isTrapped = false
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
