import { computed, ref, toValue, watch, reactive } from 'vue'
import { useOpenState } from '../../utils/useOpenState'
import { useScrollLock } from '../../utils/useScrollLock'
import { useFocusTrap } from '../../utils/useFocusTrap'
import { useDismiss } from '../../utils/useDismiss'
import { useId } from '../../utils/useId'
import { composeHandlers } from '../../utils/eventHandler'
import { useConfig } from '../../config'
import type { UseDialogProps, DialogApi, DialogState, DialogActions, DialogBindings } from './types'

/**
 * Provides the state, actions and accessibility bindings for a dialog.
 *
 * @param props - Dialog configuration.
 * @returns The dialog API.
 */
export function useDialog(props: UseDialogProps = {}): DialogApi {
    const config = useConfig()
    const contentId = useId('dialog-content')

    const { isOpen, isPresent, open, close } = useOpenState({
        open: props.open,
        defaultOpen: props.defaultOpen,
        onOpenChange: props.onOpenChange,
        animationDuration: config.animationDuration,
    })

    const isModal = computed(() => toValue(props.modal) ?? true)

    const titleId = useId('dialog-title')
    const descriptionId = useId('dialog-description')

    const triggerRef = ref<HTMLElement | null>(null)
    const contentRef = ref<HTMLElement | null>(null)

    const { lock, unlock } = useScrollLock(config.scrollLock)

    watch(
        () => isOpen.value && isModal.value && config.scrollLock !== 'none',
        (shouldLock) => (shouldLock ? lock() : unlock()),
        { immediate: true },
    )

    useFocusTrap({
        container: contentRef,
        active: computed(() => isOpen.value && isModal.value),
    })

    useDismiss({
        active: isOpen,
        targets: [triggerRef, contentRef],
        modal: isModal,
        onDismiss: close,
        escape: config.closeOnEscape,
        outsideClick: config.closeOnOutsideClick,
    })

    const state: DialogState = reactive({
        isOpen,
        isPresent,
        isModal,
    })

    const actions: DialogActions = { open, close }

    const triggerBindings = computed(() => ({
        'aria-haspopup': 'dialog' as const,
        'aria-expanded': isOpen.value,
        'aria-controls': contentId,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
        onClick: composeHandlers(props.onTriggerClick, () => actions.open()),
    }))

    const overlayBindings = computed(() => ({
        'aria-hidden': true as const,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
    }))

    const contentBindings = computed(() => ({
        id: contentId,
        role: 'dialog' as const,
        'aria-modal': isModal.value ? (true as const) : undefined,
        'aria-labelledby': titleId,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
    }))

    const bindings: DialogBindings = {
        get trigger() {
            return triggerBindings.value
        },
        get overlay() {
            return overlayBindings.value
        },
        get content() {
            return contentBindings.value
        },
        get title() {
            return { id: titleId }
        },
        get description() {
            return { id: descriptionId }
        },
    }

    return { state, actions, bindings, triggerRef, contentRef }
}
