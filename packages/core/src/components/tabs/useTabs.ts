import { computed, toValue, watch, reactive } from 'vue'
import { useId } from '../../utils/useId'
import { useControllableState } from '../../utils/useControllableState'
import { useDisabled } from '../../utils/useDisabled'
import { useRegistry } from '../../utils/useRegistry'
import { useHighlight } from '../../utils/useHighlight'
import { useArrowNavigation } from '../../utils/useArrowNavigation'
import { warnDev } from '../../utils/warnDev'
import type {
    UseTabsProps,
    TabsApi,
    TabsRegistryItem,
    TabsInternals,
    TabsState,
    TabsActions,
    TabsBindings,
} from './types'
import { TabsInternalKey } from '../../keys/internal-keys'

// Ids are derived from the instance id and the tab value, so they exist before any
// registration (first render, SSR). Characters that would break aria-controls and
// aria-labelledby (space-separated id lists) are escaped.
function toIdSegment(value: string): string {
    return value.replace(/[^\w-]/g, (char) => `_${char.charCodeAt(0).toString(16)}`)
}

/**
 * Provides the state, actions and accessibility bindings for tabs.
 *
 * @param props - Tabs configuration.
 * @returns The tabs API.
 */
export function useTabs(props: UseTabsProps = {}): TabsApi {
    const { value, setValue } = useControllableState({
        value: props.value,
        defaultValue: props.defaultValue ?? '',
        onChange: props.onValueChange,
    })

    const orientation = computed(() => toValue(props.orientation) ?? 'horizontal')
    const activation = computed(() => toValue(props.activation) ?? 'automatic')
    const isDisabled = useDisabled(props.disabled)
    const listId = useId('tabs-list')

    const { registry, register, unregister, getItem } = useRegistry<TabsRegistryItem>()
    const { highlightValue, highlight, highlightFirst, highlightLast, highlightNext, highlightPrev, isHighlighted } =
        useHighlight(registry, { loop: true })

    highlightValue.value = value.value || null

    // The highlight follows the value when it changes from outside (a controlled prop, `select`).
    watch(value, (newValue) => {
        highlightValue.value = newValue || null
    })

    watch(
        highlightValue,
        (newHighlight) => {
            if (newHighlight === null) return

            const item = getItem(newHighlight)

            if (item?.triggerRef) {
                item.triggerRef.value?.focus()
            }

            if (activation.value === 'automatic' && !item?.disabled.value && newHighlight !== value.value) {
                actions.select(newHighlight)
            }
        },
        { flush: 'post' },
    )

    const state: TabsState = reactive({
        value,
        highlightValue,
        orientation,
        activation,
        isDisabled,
    })

    const actions: TabsActions = {
        highlight,
        highlightFirst,
        highlightLast,
        highlightNext,
        highlightPrev,
        isHighlighted,

        select(tabValue: string): void {
            if (tabValue === '') {
                warnDev('useTabs().actions.select()', 'Cannot select a tab with an empty value.')
                return
            }

            if (isDisabled.value) {
                warnDev('useTabs().actions.select()', 'Cannot select a tab because the Tabs is disabled.')
                return
            }

            const item = getItem(tabValue)

            if (!item) {
                warnDev(
                    'useTabs().actions.select()',
                    `Cannot select "${tabValue}" because no tab with this value is registered.`,
                )
                return
            }

            if (item.disabled.value) {
                warnDev('useTabs().actions.select()', `Cannot select the disabled tab "${tabValue}".`)
                return
            }

            setValue(tabValue)
        },

        isSelected(tabValue: string): boolean {
            return tabValue !== '' && value.value === tabValue
        },
    }

    const { onKeydown: onArrowKeydown } = useArrowNavigation({
        orientation,
        onNext: actions.highlightNext,
        onPrev: actions.highlightPrev,
        onFirst: actions.highlightFirst,
        onLast: actions.highlightLast,
        onEnter: () => {
            if (activation.value === 'manual' && highlightValue.value) {
                actions.select(highlightValue.value)
            }
        },
        onSpace: () => {
            if (activation.value === 'manual' && highlightValue.value) {
                actions.select(highlightValue.value)
            }
        },
    })

    const listBindings = computed(() => ({
        id: listId,
        'aria-orientation': orientation.value,
        'data-orientation': orientation.value,
        role: 'tablist' as const,
        onKeydown: (event: KeyboardEvent) => {
            onArrowKeydown(event)
        },
    }))

    const bindings: TabsBindings = {
        get list() {
            return listBindings.value
        },
    }

    // The tab stop is the highlighted trigger, or the first enabled one while nothing is highlighted.
    // Before any trigger is registered (first render, SSR) the highlight is trusted as it is.
    function isTabStop(tabValue: string): boolean {
        const highlighted = highlightValue.value

        if (highlighted !== null && (registry.value.length === 0 || getItem(highlighted))) {
            return highlighted === tabValue
        }

        return registry.value.find((item) => !item.disabled.value)?.value === tabValue
    }

    const internals: TabsInternals = {
        linkTrigger: register,
        unlinkTrigger: unregister,
        getTriggerId: (tabValue: string) => `${listId}-trigger-${toIdSegment(tabValue)}`,
        getPanelId: (tabValue: string) => `${listId}-panel-${toIdSegment(tabValue)}`,
        isTabStop,
    }

    return {
        state,
        actions,
        bindings,
        [TabsInternalKey]: internals,
    }
}
