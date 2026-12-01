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
        if (openTimer) clearTimeout(openTimer)
        if (closeTimer) clearTimeout(closeTimer)
        openTimer = null
        closeTimer = null
    }

    function openIfEnabled() {
        if (isDisabled.value) return
        clearTimers()
        openState()
    }

    function openWithDelay() {
        clearTimers()

        const delay = props.delayDuration ?? DEFAULT_DELAY
        if (toValue(delay) === 0) {
            openIfEnabled()
            return
        }

        openTimer = setTimeout(openIfEnabled, toValue(delay))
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
        'aria-describedby': contentId,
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
