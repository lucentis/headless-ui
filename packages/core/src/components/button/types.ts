import type { MaybeRef } from 'vue'
import type { ComponentApi } from '../../types'

export interface UseButtonProps {
    /** Provides a disabled state that can be used by composed behaviors, and exposes it through root attributes. */
    disabled?: MaybeRef<boolean>
}

export interface ButtonState {
    isDisabled: boolean
}

export type ButtonActions = Record<never, never>

export interface ButtonBindings {
    root: {
        disabled: true | undefined
        'aria-disabled': true | undefined
        'data-disabled': '' | undefined
    }
}

export interface ButtonApi extends ComponentApi<ButtonState, ButtonActions, ButtonBindings> {}
