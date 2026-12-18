import { computed, nextTick, ref, reactive, watch } from 'vue'
import { useId } from '../../utils/useId'
import { useOpenState } from '../../utils/useOpenState'
import { useDismiss } from '../../utils/useDismiss'
import { useFocusManagement } from '../../utils/useFocusManagement'
import { useRegistry } from '../../utils/useRegistry'
import { useHighlight } from '../../utils/useHighlight'
import { useArrowNavigation } from '../../utils/useArrowNavigation'
import { useConfig } from '../../config'
import type {
    UseMenuProps,
    MenuApi,
    MenuRegistryItem,
    MenuInternals,
    MenuState,
    MenuActions,
    MenuBindings,
} from './types'
import { MenuInternalKey } from '../../keys/internal-keys'
import { Keys } from '../../utils/keys'

/**
 * Provides the state, actions and accessibility bindings for a menu.
 *
 * @param props - Menu configuration.
 * @returns The menu API.
 */
export function useMenu(props: UseMenuProps = {}): MenuApi {
    const config = useConfig()

    const triggerId = useId('menu-trigger')
    const contentId = useId('menu-content')

    const triggerRef = ref<HTMLElement | null>(null)
    const contentRef = ref<HTMLElement | null>(null)

    const { isOpen, isPresent, open, close, toggle } = useOpenState({
        open: props.open,
        defaultOpen: props.defaultOpen,
        onOpenChange: props.onOpenChange,
        animationDuration: config.animationDuration,
    })

    // The content itself keeps the focus: items are reached through aria-activedescendant
    useFocusManagement({
        container: contentRef,
        active: isOpen,
        initialFocus: contentRef,
        returnFocus: triggerRef,
    })

    const { registry, register, unregister, getItem } = useRegistry<MenuRegistryItem>()

    const {
        highlightValue,
        highlight,
        highlightFirst,
        highlightLast,
        highlightNext,
        highlightPrev,
        isHighlighted,
        clearHighlight,
    } = useHighlight(registry)

    let initialHighlight: 'first' | 'last' | null = null

    // The menu can close without going through actions.close (Escape, outside click, controlled mode)
    watch(isOpen, (open) => {
        if (!open) {
            initialHighlight = null
            clearHighlight()
            return
        }

        const direction = initialHighlight
        initialHighlight = null

        if (!direction) return

        nextTick(() => {
            if (!isOpen.value) return

            if (direction === 'first') {
                highlightFirst()
            } else {
                highlightLast()
            }
        })
    })

    useDismiss({
        active: isOpen,
        targets: [triggerRef, contentRef],
        onDismiss: close,
        escape: config.closeOnEscape,
        outsideClick: config.closeOnOutsideClick,
    })

    const state: MenuState = reactive({
        isOpen,
        isPresent,
        highlightValue,
    })

    const actions: MenuActions = {
        open,
        close: () => {
            clearHighlight()
            close()
        },
        toggle,
        highlight,
        highlightFirst,
        highlightLast,
        highlightNext,
        highlightPrev,
        isHighlighted,
    }

    const triggerBindings = computed(() => ({
        id: triggerId,
        'aria-haspopup': 'menu' as const,
        'aria-expanded': isOpen.value,
        'aria-controls': contentId,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
        onClick: () => actions.toggle(),
        onKeydown: (event: KeyboardEvent) => {
            if (isOpen.value) return

            // preventDefault stops the native click of the button, which would close the menu right after opening it
            if (event.key === Keys.ArrowDown || event.key === Keys.Enter || event.key === Keys.Space) {
                event.preventDefault()
                initialHighlight = 'first'
                open()
            } else if (event.key === Keys.ArrowUp) {
                event.preventDefault()
                initialHighlight = 'last'
                open()
            }
        },
    }))

    function activateHighlighted(): void {
        if (highlightValue.value === null) return
        getItem(highlightValue.value)?.onClick?.(new MouseEvent('click', { cancelable: true }))
    }

    const { onKeydown: onArrowKeydown } = useArrowNavigation({
        onNext: actions.highlightNext,
        onPrev: actions.highlightPrev,
        onFirst: actions.highlightFirst,
        onLast: actions.highlightLast,
        onSpace: activateHighlighted,
        onEnter: activateHighlighted,
    })

    const contentBindings = computed(() => ({
        id: contentId,
        role: 'menu' as const,
        'aria-labelledby': triggerId,
        'aria-activedescendant': highlightValue.value ? getItem(highlightValue.value)?.id : undefined,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
        tabindex: -1 as const,
        onKeydown: (event: KeyboardEvent) => {
            if (event.key === Keys.Tab) {
                actions.close()
                return
            }
            onArrowKeydown(event)
        },
    }))

    const bindings: MenuBindings = {
        get trigger() {
            return triggerBindings.value
        },
        get content() {
            return contentBindings.value
        },
    }

    const internals: MenuInternals = {
        registerItem: register,
        unregisterItem: unregister,
    }

    return {
        state,
        actions,
        bindings,
        triggerRef,
        contentRef,
        [MenuInternalKey]: internals,
    }
}
