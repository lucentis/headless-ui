import { computed, onMounted, onUnmounted, ref, reactive } from 'vue'
import { useDisabled } from '../../utils/useDisabled'
import { warnDev } from '../../utils/warnDev'
import { useTabsContext } from './TabsContext'
import type {
    UseTabsTriggerProps,
    TabsTriggerApi,
    TabsApi,
    TabsTriggerBindings,
    TabsTriggerState,
    TabsTriggerActions,
} from './types'
import { TabsInternalKey } from '../../keys/internal-keys'

/**
 * Provides the state and accessibility bindings for a tabs trigger.
 *
 * @param props - Tabs trigger configuration.
 * @param tabs - Optional parent Tabs API. Uses the provided context when omitted.
 * @returns The tabs trigger API.
 */
export function useTabsTrigger(props: UseTabsTriggerProps, tabs?: TabsApi): TabsTriggerApi {
    const tabsApi = tabs ?? useTabsContext()
    const { getTriggerId, getPanelId, linkTrigger, unlinkTrigger, isTabStop } = tabsApi[TabsInternalKey]

    const isValidValue = props.value !== ''

    if (!isValidValue) {
        warnDev('useTabsTrigger()', 'The trigger value must not be empty.')
    }

    const ownDisabled = useDisabled(props.disabled)
    const isDisabled = computed(() => tabsApi.state.isDisabled || ownDisabled.value)
    const isSelected = computed(() => isValidValue && tabsApi.actions.isSelected(props.value))
    const isHighlighted = computed(() => isValidValue && tabsApi.actions.isHighlighted(props.value))

    const triggerRef = ref<HTMLElement | null>(null)

    let isRegistered = false

    onMounted(() => {
        if (isValidValue) {
            isRegistered = linkTrigger({ value: props.value, triggerRef, disabled: isDisabled })
        }
    })

    onUnmounted(() => {
        if (isRegistered) {
            unlinkTrigger(props.value)
        }
    })

    const state: TabsTriggerState = reactive({
        isSelected,
        isHighlighted,
        isDisabled,
    })

    const actions: TabsTriggerActions = {
        select: () => {
            if (!isValidValue) return

            if (isDisabled.value) {
                warnDev(
                    'useTabsTrigger().actions.select()',
                    `Cannot select the tab "${props.value}" because it or its Tabs is disabled.`,
                )
                return
            }

            tabsApi.actions.select(props.value)
        },
    }

    const triggerBindings = computed(() => ({
        id: getTriggerId(props.value),
        role: 'tab' as const,
        'aria-selected': isSelected.value,
        'aria-controls': getPanelId(props.value),
        'aria-disabled': isDisabled.value ? (true as const) : undefined,
        'data-disabled': isDisabled.value ? ('' as const) : undefined,
        'data-state': isSelected.value ? ('active' as const) : ('inactive' as const),
        'data-highlighted': isHighlighted.value ? ('' as const) : undefined,
        'data-orientation': tabsApi.state.orientation,
        tabindex: isTabStop(props.value) ? (0 as const) : (-1 as const),
        onClick: () => {
            if (isValidValue && !isDisabled.value) {
                actions.select()
            }
        },
    }))

    const bindings: TabsTriggerBindings = {
        get trigger() {
            return triggerBindings.value
        },
    }

    return { state, actions, bindings, triggerRef }
}
