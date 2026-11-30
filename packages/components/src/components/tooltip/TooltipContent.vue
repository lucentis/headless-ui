<script setup lang="ts">
import { mergeProps } from 'vue'
import { useTooltipContext } from '@lucentis/headless-ui-core'

defineOptions({
    inheritAttrs: false,
})

const tooltip = useTooltipContext()
</script>

<template>
    <div v-if="tooltip.state.isPresent" v-bind="mergeProps(tooltip.bindings.content, $attrs)">
        <slot />
    </div>
</template>
