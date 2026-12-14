import { computed, ref, reactive, watch } from 'vue'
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

    let shouldRestoreFocusOnClose = true

    watch(
        isOpen,
        (isActive) => {
            if (isActive) {
                shouldRestoreFocusOnClose = true
            } else {
                clearHighlight()
            }
        },
        { flush: 'post' },
    )

    useFocusManagement({
        container: contentRef,
        initialFocus: contentRef,
        active: isOpen,
        returnFocus: triggerRef,
        shouldRestoreFocus: () => {
            if (!shouldRestoreFocusOnClose) return false

            const current = document.activeElement
            return !current || current === document.body || (contentRef.value?.contains(current) ?? false)
        },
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
                shouldRestoreFocusOnClose = false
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
