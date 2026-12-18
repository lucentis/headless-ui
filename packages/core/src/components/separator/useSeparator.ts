import { computed, toValue, reactive } from 'vue'
import type { UseSeparatorProps, SeparatorApi, SeparatorState, SeparatorBindings } from './types'

/**
 * Provides the state and accessibility bindings for a separator.
 *
 * @param props - Separator configuration.
 * @returns The separator API.
 */
export function useSeparator(props: UseSeparatorProps = {}): SeparatorApi {
    const orientation = computed(() => toValue(props.orientation) ?? 'horizontal')
    const isDecorative = computed(() => toValue(props.decorative) ?? false)

    const state: SeparatorState = reactive({
        orientation,
        isDecorative,
    })

    const bindings: SeparatorBindings = {
        get root() {
            return {
                role: isDecorative.value ? ('none' as const) : ('separator' as const),
                // aria-orientation is only set when vertical — horizontal is the implicit default per APG
                // omitted entirely when decorative since role="none" makes it meaningless
                'aria-orientation':
                    !isDecorative.value && orientation.value === 'vertical' ? ('vertical' as const) : undefined,
                'data-orientation': orientation.value,
            }
        },
    }

    return { state, actions: {}, bindings }
}
