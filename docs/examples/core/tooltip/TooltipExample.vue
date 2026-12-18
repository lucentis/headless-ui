<script setup lang="ts">
import { useTooltip } from '@lucentis/headless-ui-core'

// [!code highlight:1]
const tooltip = useTooltip({ delayDuration: 500 })
</script>

<template>
    <div class="tooltip-demo">
        <!-- [!code highlight:3] -->
        <button v-bind="tooltip.bindings.trigger" class="tooltip-demo__trigger">Hover or focus me</button>

        <!-- [!code highlight:6] -->
        <div v-if="tooltip.state.isPresent" v-bind="tooltip.bindings.content" class="tooltip-demo__content">
            Save your changes
        </div>

        <div class="tooltip-demo__state">
            <!-- [!code highlight:3] -->
            <span>
                isOpen: <strong>{{ tooltip.state.isOpen }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isPresent: <strong>{{ tooltip.state.isPresent }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
