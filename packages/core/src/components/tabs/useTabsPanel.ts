import { computed, reactive } from 'vue'
import { useTabsContext } from './TabsContext'
import type { UseTabsPanelProps, TabsPanelApi, TabsApi, TabsPanelState, TabsPanelBindings } from './types'
import { TabsInternalKey } from '../../keys/internal-keys'

/**
 * Provides the state and accessibility bindings for a tabs panel.
 *
 * @param props - Tabs panel configuration.
 * @param tabs - Optional parent Tabs API. Uses the provided context when omitted.
 * @returns The tabs panel API.
 */
export function useTabsPanel(props: UseTabsPanelProps, tabs?: TabsApi): TabsPanelApi {
    const tabsApi = tabs ?? useTabsContext()
    const { getPanelId, getTriggerId } = tabsApi[TabsInternalKey]

    const isSelected = computed(() => tabsApi.actions.isSelected(props.value))

    const state: TabsPanelState = reactive({
        isSelected,
    })

    const panelBindings = computed(() => ({
        id: getPanelId(props.value),
        role: 'tabpanel' as const,
        'aria-labelledby': getTriggerId(props.value),
        'data-state': isSelected.value ? ('active' as const) : ('inactive' as const),
        'data-orientation': tabsApi.state.orientation,
        tabindex: 0 as const,
    }))

    const bindings: TabsPanelBindings = {
        get panel() {
            return panelBindings.value
        },
    }

    return { state, actions: {}, bindings }
}
