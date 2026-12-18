import { computed, reactive } from 'vue'
import { useId } from '../../utils/useId'
import { useDisabled } from '../../utils/useDisabled'
import { usePresence } from '../../utils/usePresence'
import { composeHandlers } from '../../utils/eventHandler'
import { warnDev } from '../../utils/warnDev'
import { useConfig } from '../../config'
import { useAccordionContext } from './AccordionContext'
import type {
    UseAccordionItemProps,
    AccordionItemApi,
    AccordionApi,
    AccordionItemState,
    AccordionItemActions,
    AccordionItemBindings,
} from './types'

/**
 * Provides the state, actions and accessibility bindings for an accordion item.
 *
 * @param props - Accordion item configuration.
 * @param accordion - Optional parent Accordion API. Uses the provided context when omitted.
 * @returns The accordion item API.
 */
export function useAccordionItem(props: UseAccordionItemProps, accordion?: AccordionApi): AccordionItemApi {
    const accordionApi = accordion ?? useAccordionContext()

    const isValidValue = props.value !== ''

    if (!isValidValue) {
        warnDev('useAccordionItem()', 'The item value must not be empty.')
    }

    const ownDisabled = useDisabled(props.disabled)
    const isDisabled = computed(() => accordionApi.state.isDisabled || ownDisabled.value)
    const isExpanded = computed(() => isValidValue && accordionApi.actions.isExpanded(props.value))
    const isPresent = usePresence(isExpanded, useConfig().animationDuration)

    const triggerId = useId('accordion-trigger')
    const contentId = useId('accordion-content')

    const state: AccordionItemState = reactive({
        isExpanded,
        isPresent,
        isDisabled,
    })

    const actions: AccordionItemActions = {
        expand: () => {
            if (!isValidValue) return

            if (isDisabled.value) {
                warnDev(
                    'useAccordionItem().actions.expand()',
                    `Cannot expand the item "${props.value}" because it or its Accordion is disabled.`,
                )
                return
            }

            accordionApi.actions.expand(props.value)
        },
        collapse: () => {
            if (!isValidValue) return

            if (isDisabled.value) {
                warnDev(
                    'useAccordionItem().actions.collapse()',
                    `Cannot collapse the item "${props.value}" because it or its Accordion is disabled.`,
                )
                return
            }

            accordionApi.actions.collapse(props.value)
        },
        toggle: () => {
            if (!isValidValue) return

            if (isDisabled.value) {
                warnDev(
                    'useAccordionItem().actions.toggle()',
                    `Cannot toggle the item "${props.value}" because it or its Accordion is disabled.`,
                )
                return
            }

            accordionApi.actions.toggle(props.value)
        },
    }

    const triggerBindings = computed(() => ({
        id: triggerId,
        role: 'button' as const,
        'aria-expanded': isExpanded.value,
        'aria-controls': contentId,
        'aria-disabled': isDisabled.value ? (true as const) : undefined,
        'data-disabled': isDisabled.value ? ('' as const) : undefined,
        'data-state': isExpanded.value ? ('open' as const) : ('closed' as const),
        onClick: composeHandlers(props.onTriggerClick, () => {
            if (isValidValue && !isDisabled.value) actions.toggle()
        }),
    }))

    const contentBindings = computed(() => ({
        id: contentId,
        role: 'region' as const,
        'aria-labelledby': triggerId,
        'data-state': isExpanded.value ? ('open' as const) : ('closed' as const),
    }))

    const bindings: AccordionItemBindings = {
        get trigger() {
            return triggerBindings.value
        },
        get content() {
            return contentBindings.value
        },
    }

    return { state, actions, bindings }
}
