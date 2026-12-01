<script setup lang="ts">
import { toRef } from 'vue'
import { useAlert } from '@lucentis/headless-ui-core'

defineOptions({
    inheritAttrs: false,
})

const props = withDefaults(
    defineProps<{
        open?: boolean
        defaultOpen?: boolean
        role?: 'alert' | 'status'
    }>(),
    {
        // Vue casts an absent Boolean prop to false, which would force controlled mode
        open: undefined,
        defaultOpen: true,
        role: 'status',
    },
)

const emit = defineEmits<{
    'update:open': [value: boolean]
}>()

const { state, actions, bindings } = useAlert({
    // the mode is fixed at setup, so the value is never undefined while controlled
    open: props.open === undefined ? undefined : toRef(() => props.open as boolean),
    defaultOpen: props.defaultOpen,
    role: toRef(props, 'role'),
    onOpenChange: (value) => emit('update:open', value),
})

defineExpose({ state, actions, bindings })
</script>

<template>
    <div
        v-if="state.isPresent"
        v-bind="{
            ...bindings.root,
            ...$attrs,
        }"
    >
        <slot :state="state" :actions="actions" :bindings="bindings" />
    </div>
</template>
