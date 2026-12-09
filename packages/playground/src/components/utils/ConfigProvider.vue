<script setup lang="ts">
import { provideConfig } from '@lucentis/headless-ui-core'
import type { HeadlessUIConfig } from '@lucentis/headless-ui-core'

const props = defineProps<{ config: Partial<HeadlessUIConfig> }>()

provideConfig(props.config)
</script>

<template>
    <slot />
</template>
