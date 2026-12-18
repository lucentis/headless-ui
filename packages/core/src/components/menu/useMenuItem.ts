import { computed, onMounted, onUnmounted, reactive } from 'vue'
import { useId } from '../../utils/useId'
import { useMenuContext } from './MenuContext'
import { composeHandlers } from '../../utils/eventHandler'
import { useDisabled } from '../../utils/useDisabled'
import type { MenuApi, MenuItemApi, MenuItemState, MenuItemBindings, UseMenuItemProps } from './types'
import { MenuInternalKey } from '../../keys/internal-keys'

/**
 * Provides the state and accessibility bindings for a menu item.
 *
 * @param props - Menu item configuration.
 * @param menu - Optional parent Menu API. Uses the provided context when omitted.
 * @returns The menu item API.
 */
export function useMenuItem(props: UseMenuItemProps, menu?: MenuApi): MenuItemApi {
    const menuApi = menu ?? useMenuContext()
    const { registerItem, unregisterItem } = menuApi[MenuInternalKey]
    const isDisabled = useDisabled(props.disabled)
    const isHighlighted = computed(() => menuApi.actions.isHighlighted(props.value))

    const itemId = useId('menu-item')

    const onClick = composeHandlers(props.onClick, () => {
        if (!isDisabled.value) {
            menuApi.actions.close()
        }
    })

    let isRegistered = false

    onMounted(() => {
        isRegistered = registerItem({ value: props.value, id: itemId, disabled: isDisabled, onClick })
    })

    onUnmounted(() => {
        if (isRegistered) {
            unregisterItem(props.value)
        }
    })

    const state: MenuItemState = reactive({
        isHighlighted,
        isDisabled,
    })

    const menuItemBindings = computed(() => ({
        id: itemId,
        role: 'menuitem' as const,
        'aria-disabled': isDisabled.value ? (true as const) : undefined,
        'data-disabled': isDisabled.value ? ('' as const) : undefined,
        'data-highlighted': menuApi.actions.isHighlighted(props.value) ? ('' as const) : undefined,
        onClick,
        onPointerenter: () => {
            menuApi.actions.highlight(props.value)
        },
    }))

    const bindings: MenuItemBindings = {
        get root() {
            return menuItemBindings.value
        },
    }

    return { state, actions: {}, bindings }
}
