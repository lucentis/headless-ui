import { computed, onUnmounted, reactive, toValue } from 'vue'
import { useId } from '../../utils/useId'
import { useOpenState } from '../../utils/useOpenState'
import { useDisabled } from '../../utils/useDisabled'
import { useEscape } from '../../utils/useEscape'
import { warnDev } from '../../utils/warnDev'
import { useLayer } from '../../utils/useLayer'
import { useConfig } from '../../config'
import type { UseTooltipProps, TooltipApi, TooltipState, TooltipActions, TooltipBindings } from './types'

const DEFAULT_DELAY = 700
const CLOSE_DELAY = 100

/**
 * Provides the state, actions and accessibility bindings for a tooltip.
 *
 * @param props - Tooltip configuration.
 * @returns The tooltip API.
 */
export function useTooltip(props: UseTooltipProps = {}): TooltipApi {
    const config = useConfig()
    const isDisabled = useDisabled(props.disabled)

    const {
        isOpen,
        isPresent,
        open: openState,
        close: closeState,
    } = useOpenState({
        open: props.open,
        defaultOpen: props.defaultOpen,
        onOpenChange: props.onOpenChange,
        animationDuration: config.animationDuration,
    })

    const contentId = useId('tooltip-content')

    let openTimer: ReturnType<typeof setTimeout> | null = null
    let closeTimer: ReturnType<typeof setTimeout> | null = null

    function clearTimers() {
        if (openTimer !== null) clearTimeout(openTimer)
        if (closeTimer !== null) clearTimeout(closeTimer)
        openTimer = null
        closeTimer = null
    }

    function openIfEnabled() {
        if (isDisabled.value) return
        clearTimers()
        openState()
    }

    function openWithDelay(event?: PointerEvent) {
        if (event?.pointerType === 'touch') return

        clearTimers()

        const delay = toValue(props.delayDuration) ?? DEFAULT_DELAY
        if (delay === 0) {
            openIfEnabled()
            return
        }

        openTimer = setTimeout(openIfEnabled, delay)
    }

    function closeWithDelay() {
        clearTimers()
        closeTimer = setTimeout(actions.close, CLOSE_DELAY)
    }

    const state: TooltipState = reactive({
        isOpen,
        isPresent,
        isDisabled,
    })

    const actions: TooltipActions = {
        open() {
            if (isDisabled.value) {
                warnDev('useTooltip().actions.open()', 'Cannot open the tooltip because it is disabled.')
                return
            }
            openIfEnabled()
        },
        close() {
            clearTimers()
            closeState()
        },
    }

    const escapeActive = computed(() => isOpen.value && toValue(props.closeOnEscape ?? config.closeOnEscape))

    const layer = useLayer({
        active: escapeActive,
    })

    useEscape({
        active: escapeActive,
        onEscape: actions.close,
        layer,
    })

    onUnmounted(clearTimers)

    const triggerBindings = computed(() => ({
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
        'aria-describedby': isOpen.value ? contentId : undefined,
        onPointerenter: openWithDelay,
        onPointerleave: closeWithDelay,
        onFocus: openWithDelay,
        onBlur: closeWithDelay,
    }))

    const contentBindings = computed(() => ({
        id: contentId,
        role: 'tooltip' as const,
        'data-state': isOpen.value ? ('open' as const) : ('closed' as const),
    }))

    const bindings: TooltipBindings = {
        get trigger() {
            return triggerBindings.value
        },
        get content() {
            return contentBindings.value
        },
    }

    return { state, actions, bindings }
}
