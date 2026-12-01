<script setup lang="ts">
import { toRef } from 'vue'
import { provideAccordionContext, useAccordion } from '@lucentis/headless-ui-core'

defineOptions({
    inheritAttrs: false,
})

const props = defineProps<{
    type?: 'single' | 'multiple'
    modelValue?: string | string[]
    defaultValue?: string | string[]
    disabled?: boolean
}>()

const emit = defineEmits<{
    'update:modelValue': [value: string | string[]]
}>()

const api = useAccordion({
    type: toRef(() => props.type ?? 'single'),
    value: props.modelValue === undefined ? undefined : toRef(() => props.modelValue as string | string[]),
    defaultValue: props.defaultValue,
    disabled: toRef(props, 'disabled'),
    onValueChange: (value) => emit('update:modelValue', value),
})

const { state, actions, bindings } = api

provideAccordionContext(api)

defineExpose({ state, actions, bindings })
</script>

<template>
    <div v-bind="$attrs">
        <slot :state="state" :actions="actions" :bindings="bindings" />
    </div>
</template>
