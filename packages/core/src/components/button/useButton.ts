import { reactive } from 'vue'
import { useDisabled } from '../../utils/useDisabled'
import type { UseButtonProps, ButtonApi, ButtonState, ButtonBindings } from './types'

/**
 * Provides the state and bindings for a button.
 *
 * @param props - Button configuration.
 * @returns The button API.
 */
export function useButton(props: UseButtonProps = {}): ButtonApi {
    const isDisabled = useDisabled(props.disabled)

    const state: ButtonState = reactive({
        isDisabled,
    })

    const bindings: ButtonBindings = {
        get root() {
            return {
                disabled: isDisabled.value ? (true as const) : undefined,
                'aria-disabled': isDisabled.value ? (true as const) : undefined,
                'data-disabled': isDisabled.value ? ('' as const) : undefined,
            }
        },
    }

    return { state, actions: {}, bindings }
}
