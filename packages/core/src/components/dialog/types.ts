import type { MaybeRef, Ref } from 'vue'
import type { ComponentApi } from '../../types'

export interface UseDialogProps {
    /** Initial state when uncontrolled. Defaults to `false`. */
    defaultOpen?: boolean
    /** Controlled open state. When provided, also provide `onOpenChange`, otherwise changes are ignored (a dev warning is logged). */
    open?: MaybeRef<boolean>
    /** Called when the open state should change. */
    onOpenChange?: (value: boolean) => void
    /** A modal dialog locks the page scroll, traps the focus and sets `aria-modal`. Defaults to `true`. */
    modal?: boolean
    /** Accessible name for the dialog. When provided, replaces `aria-labelledby`. */
    ariaLabel?: MaybeRef<string>
    /**
     * Runs on click of the trigger, before the dialog opens.
     * `event.preventDefault()` prevents it from opening.
     * A click handler bound directly on `bindings.trigger` cannot prevent it, use this prop instead.
     */
    onTriggerClick?: (event: MouseEvent) => void
}

export interface DialogState {
    isOpen: boolean
    /** Stays `true` during the exit animation (`animationDuration` in the config). Use it to render the dialog. */
    isPresent: boolean
    isModal: boolean
}

export interface DialogActions {
    open: () => void
    close: () => void
}

export interface DialogBindings {
    /** The trigger only opens the dialog, it never closes it. Attach `triggerRef` to the same element. */
    trigger: {
        'aria-haspopup': 'dialog'
        'aria-expanded': boolean
        'aria-controls': string
        'data-state': 'open' | 'closed'
        onClick: (event: MouseEvent) => void
    }
    overlay: {
        'aria-hidden': true
        'data-state': 'open' | 'closed'
    }
    content: {
        id: string
        role: 'dialog'
        'aria-modal': true | undefined
        'aria-labelledby': string | undefined
        'aria-label': string | undefined
        'data-state': 'open' | 'closed'
    }
    /** Spread on the element that names the dialog. Required unless an `aria-label` is provided on the content. */
    title: {
        id: string
    }
    /** Spread on the element that describes the dialog. Optional. */
    description: {
        id: string
    }
}

export interface DialogApi extends ComponentApi<DialogState, DialogActions, DialogBindings> {
    /** Attach to the dialog content element. Required for the focus trap and initial focus. */
    contentRef: Ref<HTMLElement | null>
    triggerRef: Ref<HTMLElement | null>
}
