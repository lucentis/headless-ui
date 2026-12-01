<script setup lang="ts">
import { toRef } from 'vue'
import { providePopoverContext, usePopover } from '@lucentis/headless-ui-core'

defineOptions({
    inheritAttrs: false,
})

const props = withDefaults(
    defineProps<{
        open?: boolean
        defaultOpen?: boolean
        onOpenChange?: (value: boolean) => void
    }>(),
    {
        open: undefined,
    },
)

const api = usePopover({
    open: props.open === undefined ? undefined : toRef(() => props.open as boolean),
    defaultOpen: props.defaultOpen,
    onOpenChange: props.onOpenChange,
})

const { state, actions, bindings, triggerRef, contentRef } = api

providePopoverContext(api)

defineExpose({ state, actions, bindings, triggerRef, contentRef })
</script>

<template>
    <div v-bind="$attrs">
        <slot :state="state" :actions="actions" :bindings="bindings" />
    </div>
</template>
