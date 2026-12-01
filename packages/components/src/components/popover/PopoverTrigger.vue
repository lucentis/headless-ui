<script setup lang="ts">
import { mergeProps, useAttrs } from 'vue'
import { usePopoverContext } from '@lucentis/headless-ui-core'
import { useTrigger } from '../../utils/useTrigger'
import type { TriggerProps } from '../../utils/useTrigger'

defineOptions({
    inheritAttrs: false,
})

const props = defineProps<TriggerProps>()

const attrs = useAttrs()
const popover = usePopoverContext()

const triggerBindings = useTrigger(props, () => ({
    type: 'button' as const,
    ...popover.bindings.trigger,
}))
</script>

<template>
    <button
        :ref="
            (el) => {
                popover.triggerRef.value = el as HTMLElement | null
            }
        "
        v-bind="mergeProps(triggerBindings, attrs)"
    >
        <slot />
    </button>
</template>
