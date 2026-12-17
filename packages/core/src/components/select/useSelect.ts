import { computed, ref, watch, reactive, toValue, nextTick } from 'vue'
import { useId } from '../../utils/useId'
import { useControllableState } from '../../utils/useControllableState'
import { useDisabled } from '../../utils/useDisabled'
import { useOpenState } from '../../utils/useOpenState'
import { useDismiss } from '../../utils/useDismiss'
import { useRegistry } from '../../utils/useRegistry'
import { useHighlight } from '../../utils/useHighlight'
import { useArrowNavigation } from '../../utils/useArrowNavigation'
import { useConfig } from '../../config'
import { warnDev } from '../../utils/warnDev'
import type {
    UseSelectProps,
    SelectApi,
    SelectRegistryItem,
    SelectInternals,
    SelectState,
    SelectActions,
    SelectBindings,
} from './types'
import { SelectInternalKey } from '../../keys/internal-keys'
import { Keys } from '../../utils/keys'

/**
 * Provides the state, actions and accessibility bindings for a select.
 *
 * @param props - Select configuration.
 * @returns The select API.
 */
export function useSelect(props: UseSelectProps = {}): SelectApi {
    const config = useConfig()
    const isDisabled = useDisabled(props.disabled)

    const { value, setValue } = useControllableState<string>({
        value: props.value,
        defaultValue: props.defaultValue ?? '',
        onChange: props.onValueChange,
    })

    const { isOpen, isPresent, open, close, toggle } = useOpenState({
        open: props.open,
        defaultOpen: props.defaultOpen,
        onOpenChange: props.onOpenChange,
        animationDuration: config.animationDuration,
    })

    const triggerRef = ref<HTMLElement | null>(null)
    const contentRef = ref<HTMLElement | null>(null)

    const { registry, register, unregister, getItem } = useRegistry<SelectRegistryItem>()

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

    const triggerId = useId('select-trigger')
    const contentId = useId('select-content')

    const placeholder = computed(() => toValue(props.placeholder))

    const selectedLabel = computed(() => {
        const v = value.value
        return v ? (getItem(v)?.label ?? null) : null
    })

    let initialHighlight: 'first' | 'last' | 'selected' | null = null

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

            if (direction === 'last') {
                highlightLast()
            } else if (direction === 'selected' && value.value && getItem(value.value)) {
                highlight(value.value)
            } else {
                highlightFirst()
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

    const state: SelectState = reactive({
        value,
        selectedLabel,
        highlightValue,
        isOpen,
        isPresent,
        isDisabled,
        placeholder,
    })

    const actions: SelectActions = {
        highlight,
        highlightFirst,
        highlightLast,
        highlightNext,
        highlightPrev,
        isHighlighted,
        open: () => {
            if (isDisabled.value) {
                warnDev('useSelect().actions.open()', 'Cannot open the Select because it is disabled.')
                return
            }
            open()
        },
        close,
        toggle: () => {
            if (isDisabled.value) {
                warnDev('useSelect().actions.toggle()', 'Cannot toggle the Select because it is disabled.')
                return
            }
            toggle()
        },
        select: (optionValue: string) => {
            if (isDisabled.value) {
                warnDev('useSelect().actions.select()', 'Cannot select an option because the Select is disabled.')
                return
            }

            const option = getItem(optionValue)

            if (!option) {
                warnDev(
                    'useSelect().actions.select()',
                    `Cannot select "${optionValue}" because no option with this value is registered.`,
                )
                return
            }

            if (option.disabled.value) {
                warnDev('useSelect().actions.select()', `Cannot select the disabled option "${optionValue}".`)
                return
            }

            setValue(optionValue)
            close()
        },

        isSelected: (optionValue: string) => optionValue !== '' && value.value === optionValue,
    }

    // Keyboard activation is an internal flow: a disabled target is a legitimate no-op, not a usage error.
    function selectHighlighted(): boolean {
        const current = highlightValue.value
        if (current === null) return false

        const option = getItem(current)
        if (!option || isDisabled.value || option.disabled.value) return false

        actions.select(current)
        return true
    }

    const { onKeydown: onArrowKeydown } = useArrowNavigation({
        onNext: actions.highlightNext,
        onPrev: actions.highlightPrev,
        onFirst: actions.highlightFirst,
        onLast: actions.highlightLast,
        onEnter: selectHighlighted,
        onSpace: selectHighlighted,
    })

    // Where the highlight lands when a key opens the select
    const openingTargets: Record<string, 'first' | 'last' | 'selected'> = {
        [Keys.ArrowDown]: 'selected',
        [Keys.Enter]: 'selected',
        [Keys.Space]: 'selected',
        [Keys.ArrowUp]: 'first',
        [Keys.Home]: 'first',
        [Keys.End]: 'last',
    }

    const triggerBindings = computed(() => ({
        id: triggerId,
        role: 'combobox' as const,
        'aria-haspopup': 'listbox' as const,
        'aria-expanded': isOpen.value,
        'aria-controls': contentId,
        'aria-activedescendant': isOpen.value && highlightValue.value ? getItem(highlightValue.value)?.id : undefined,
        'aria-disabled': isDisabled.value ? (true as const) : undefined,
        disabled: isDisabled.value ? (true as const) : undefined,
        'data-disabled': isDisabled.value ? ('' as const) : undefined,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
        onClick: () => {
            if (isDisabled.value) return

            initialHighlight = isOpen.value ? null : 'selected'
            actions.toggle()
        },
        onKeydown: (event: KeyboardEvent) => {
            if (isOpen.value) {
                if (event.key === Keys.Tab) {
                    // The highlighted option is chosen, then the focus moves on as usual
                    if (!selectHighlighted()) actions.close()
                    return
                }

                onArrowKeydown(event)
                return
            }

            if (isDisabled.value) return

            const target = openingTargets[event.key]
            if (!target) return

            // Also prevents the native click of the button from toggling the Select again
            event.preventDefault()
            initialHighlight = target
            actions.open()
        },
    }))

    const contentBindings = computed(() => ({
        id: contentId,
        role: 'listbox' as const,
        'aria-labelledby': triggerId,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
    }))

    const bindings: SelectBindings = {
        get trigger() {
            return triggerBindings.value
        },
        get content() {
            return contentBindings.value
        },
    }

    const internals: SelectInternals = {
        registerOption: register,
        unregisterOption: unregister,
    }

    return {
        state,
        actions,
        bindings,
        triggerRef,
        contentRef,
        [SelectInternalKey]: internals,
    }
}
