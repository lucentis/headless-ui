import { computed, toValue, reactive } from 'vue'
import { useOpenState } from '../../utils/useOpenState'
import { useConfig } from '../../config'
import type { UseAlertProps, AlertApi, AlertState, AlertActions, AlertBindings } from './types'

/**
 * Provides the state, actions and accessibility bindings for an alert.
 *
 * @param props - Alert configuration.
 * @returns The alert API.
 */
export function useAlert(props: UseAlertProps = {}): AlertApi {
    const { isOpen, isPresent, open, close } = useOpenState({
        open: props.open,
        defaultOpen: props.defaultOpen ?? true,
        onOpenChange: props.onOpenChange,
        animationDuration: useConfig().animationDuration,
    })

    const role = computed(() => toValue(props.role) ?? 'status')

    const state: AlertState = reactive({
        isOpen,
        isPresent,
    })

    const actions: AlertActions = { open, close }

    const rootBindings = computed(() => ({
        role: role.value,
        'aria-live': role.value === 'alert' ? ('assertive' as const) : ('polite' as const),
        'aria-atomic': true as const,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
    }))

    const bindings: AlertBindings = {
        get root() {
            return rootBindings.value
        },
    }

    return { state, actions, bindings }
}
