import { computed, onMounted, onUnmounted, reactive } from 'vue'
import { useListboxContext } from './ListboxContext'
import { composeHandlers } from '../../utils/eventHandler'
import { useDisabled } from '../../utils/useDisabled'
import { useId } from '../../utils/useId'
import { warnDev } from '../../utils/warnDev'
import type {
    UseListboxOptionProps,
    ListboxOptionApi,
    ListboxApi,
    ListboxOptionState,
    ListboxOptionBindings,
} from './types'
import { ListboxInternalKey } from '../../keys/internal-keys'

/**
 * Provides the state and accessibility bindings for a listbox option.
 *
 * @param props - Listbox option configuration.
 * @param listbox - Optional parent Listbox API. Uses the provided context when omitted.
 * @returns The listbox option API.
 */
export function useListboxOption(props: UseListboxOptionProps, listbox?: ListboxApi): ListboxOptionApi {
    const listboxApi = listbox ?? useListboxContext()
    const { registerOption, unregisterOption } = listboxApi[ListboxInternalKey]

    const isValidValue = props.value !== ''

    if (!isValidValue) {
        warnDev('useListboxOption()', 'The option value must not be empty.')
    }

    const ownDisabled = useDisabled(props.disabled)
    const isDisabled = computed(() => listboxApi.state.isDisabled || ownDisabled.value)
    const isSelected = computed(() => isValidValue && listboxApi.actions.isSelected(props.value))
    const isHighlighted = computed(() => isValidValue && listboxApi.actions.isHighlighted(props.value))

    const optionId = useId('listbox-option')

    let isRegistered = false

    onMounted(() => {
        if (isValidValue) {
            isRegistered = registerOption({ value: props.value, id: optionId, disabled: isDisabled })
        }
    })

    onUnmounted(() => {
        if (isRegistered) {
            unregisterOption(props.value)
        }
    })

    const state: ListboxOptionState = reactive({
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
            if (isValidValue && !isDisabled.value) {
                listboxApi.rootRef.value?.focus()
                listboxApi.actions.toggle(props.value)
            }
        }),
        onPointerenter: () => {
            if (isValidValue) {
                listboxApi.actions.highlight(props.value)
            }
        },
    }))

    const bindings: ListboxOptionBindings = {
        get root() {
            return optionBindings.value
        },
    }

    return { state, actions: {}, bindings }
}
