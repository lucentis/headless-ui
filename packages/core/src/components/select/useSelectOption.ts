import { computed, onMounted, onUnmounted, reactive } from 'vue'
import { useId } from '../../utils/useId'
import { useSelectContext } from './SelectContext'
import { composeHandlers } from '../../utils/eventHandler'
import { useDisabled } from '../../utils/useDisabled'
import type { UseSelectOptionProps, SelectOptionApi, SelectApi, SelectOptionState, SelectOptionBindings } from './types'
import { SelectInternalKey } from '../../keys/internal-keys'
import { warnDev } from '../../utils/warnDev'

/**
 * Provides the state and accessibility bindings for a select option.
 *
 * @param props - Select option configuration.
 * @param select - Optional parent Select API. Uses the provided context when omitted.
 * @returns The select option API.
 */
export function useSelectOption(props: UseSelectOptionProps, select?: SelectApi): SelectOptionApi {
    const selectApi = select ?? useSelectContext()
    const { registerOption, unregisterOption } = selectApi[SelectInternalKey]

    const ownDisabled = useDisabled(props.disabled)
    const isDisabled = computed(() => selectApi.state.isDisabled || ownDisabled.value)
    const isSelected = computed(() => selectApi.actions.isSelected(props.value))
    const isHighlighted = computed(() => selectApi.actions.isHighlighted(props.value))

    const optionId = useId('select-option')

    let isRegistered = false

    onMounted(() => {
        if (!props.value) {
            warnDev('useSelectOption()', 'The option value must not be empty.')
            return
        }

        isRegistered = registerOption({ value: props.value, id: optionId, disabled: isDisabled, label: props.label })
    })

    onUnmounted(() => {
        if (isRegistered) {
            unregisterOption(props.value)
        }
    })

    const state: SelectOptionState = reactive({
        isSelected,
        isHighlighted,
        isDisabled,
    })

    const optionBindings = computed(() => ({
        id: optionId,
        role: 'option' as const,
        'aria-selected': isSelected.value,
        'aria-disabled': isDisabled.value ? (true as const) : undefined,
        'data-disabled': isDisabled.value ? ('' as const) : undefined,
        'data-highlighted': isHighlighted.value ? ('' as const) : undefined,
        'data-selected': isSelected.value ? ('' as const) : undefined,
        onMousedown: (event: MouseEvent) => event.preventDefault(),
        onClick: composeHandlers(props.onClick, () => {
            if (!isDisabled.value) {
                selectApi.actions.select(props.value)
            }
        }),
        onPointerenter: () => {
            selectApi.actions.highlight(props.value)
        },
    }))

    const bindings: SelectOptionBindings = {
        get root() {
            return optionBindings.value
        },
    }

    return { state, actions: {}, bindings }
}
