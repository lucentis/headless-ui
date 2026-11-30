<script setup lang="ts">
import { mergeProps, useAttrs } from 'vue'
import { useTooltipContext } from '@lucentis/headless-ui-core'

defineOptions({
    inheritAttrs: false,
})

const attrs = useAttrs()
const tooltip = useTooltipContext()
</script>

<template>
    <button type="button" v-bind="mergeProps(tooltip.bindings.trigger, attrs)">
        <slot />
    </button>
</template>
