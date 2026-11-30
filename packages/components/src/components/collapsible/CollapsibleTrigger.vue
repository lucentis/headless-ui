<script setup lang="ts">
import { mergeProps, useAttrs } from 'vue'
import { useCollapsibleContext } from '@lucentis/headless-ui-core'
import { useTrigger } from '../../utils/useTrigger'
import type { TriggerProps } from '../../utils/useTrigger'

defineOptions({
    inheritAttrs: false,
})

const props = defineProps<TriggerProps>()

const attrs = useAttrs()
const { bindings } = useCollapsibleContext()

const triggerBindings = useTrigger(props, () => bindings.trigger)
</script>

<template>
    <button v-bind="mergeProps(triggerBindings, attrs)" type="button">
        <slot />
    </button>
</template>
