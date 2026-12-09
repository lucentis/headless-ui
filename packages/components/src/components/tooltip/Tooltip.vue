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
    }>(),
    {
        open: undefined,
        delayDuration: undefined,
        disabled: undefined,
        closeOnEscape: undefined,
    },
)

const emit = defineEmits<{
    'update:open': [value: boolean]
}>()

const api = useTooltip({
    open: props.open === undefined ? undefined : toRef(() => props.open as boolean),
    defaultOpen: props.defaultOpen,
    // undefined is handled by the API: it falls back to its defaults
    delayDuration: toRef(() => props.delayDuration as number),
    disabled: toRef(() => props.disabled as boolean),
    closeOnEscape: props.closeOnEscape === undefined ? undefined : toRef(() => props.closeOnEscape as boolean),
    onOpenChange: (value) => emit('update:open', value),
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
