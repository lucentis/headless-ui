<script setup lang="ts">
import { toRef } from 'vue'
import { provideTooltipContext, useTooltip } from '@lucentis/headless-ui-core'

defineOptions({
    inheritAttrs: false,
})

const props = withDefaults(
    defineProps<{
        open?: boolean
        defaultOpen?: boolean
        delayDuration?: number
        disabled?: boolean
        closeOnEscape?: boolean
        onOpenChange?: (value: boolean) => void
    }>(),
    {
        open: undefined,
        delayDuration: undefined,
        disabled: undefined,
        closeOnEscape: undefined,
    },
)

const api = useTooltip({
    open: props.open === undefined ? undefined : toRef(() => props.open as boolean),
    defaultOpen: props.defaultOpen,
    delayDuration: props.delayDuration,
    disabled: props.disabled,
    closeOnEscape: props.closeOnEscape === undefined ? undefined : toRef(() => props.closeOnEscape as boolean),
    onOpenChange: props.onOpenChange,
})

const { state, actions, bindings } = api

provideTooltipContext(api)

defineExpose({ state, actions, bindings })
</script>

<template>
    <div v-bind="$attrs">
        <slot :state="state" :actions="actions" :bindings="bindings" />
    </div>
</template>
