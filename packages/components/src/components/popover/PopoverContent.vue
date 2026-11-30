<script setup lang="ts">
import { mergeProps } from 'vue'
import { usePopoverContext } from '@lucentis/headless-ui-core'

defineOptions({
    inheritAttrs: false,
})

const popover = usePopoverContext()
</script>

<template>
    <div
        v-if="popover.state.isPresent"
        :ref="
            (el) => {
                popover.contentRef.value = el as HTMLElement | null
            }
        "
        v-bind="mergeProps(popover.bindings.content, $attrs)"
    >
        <slot />
    </div>
</template>
