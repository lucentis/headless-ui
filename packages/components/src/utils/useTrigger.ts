import { computed } from 'vue'
import type { ComputedRef } from 'vue'

export type ClickHandler = (event: MouseEvent) => void

/** Props of a trigger component. Declared as a prop so that the click does not fall through to the attrs. */
export interface TriggerProps {
    /** A function, or an array when several listeners are bound (for example `@click` with `@click.prevent`). */
    onClick?: ClickHandler | ClickHandler[]
}

/**
 * Composes the consumer click handlers with the internal click of a trigger.
 * Every consumer handler runs first, and the internal click is skipped when one of them called `preventDefault`.
 *
 * The bindings are read through a getter so they stay reactive, and the handlers are read at click time.
 * The attrs are not merged here: `useAttrs()` is not reactive, so the template merges them at render.
 */
export function useTrigger<T extends { onClick: (event: MouseEvent) => void }>(
    props: TriggerProps,
    getBindings: () => T,
): ComputedRef<T> {
    return computed(() => {
        const bindings = getBindings()

        return {
            ...bindings,
            onClick: (event: MouseEvent) => {
                for (const handler of [props.onClick].flat()) {
                    handler?.(event)
                }

                if (!event.defaultPrevented) {
                    bindings.onClick(event)
                }
            },
        }
    })
}
