<script setup lang="ts">
import { ref } from 'vue'
import { Tooltip, TooltipTrigger, TooltipContent } from '@lucentis/headless-ui'

const controlledOpen = ref(false)

function handleControlledOpenChange(value: boolean) {
    controlledOpen.value = value
}
</script>

<template>
    <main class="playground">
        <h1>Tooltip playground</h1>

        <!-- Default behavior -->
        <section>
            <h2>Default behavior</h2>

            <Tooltip>
                <TooltipTrigger> Hover or focus me </TooltipTrigger>

                <TooltipContent class="tooltip-content"> Tooltip with the default delay (700 ms) </TooltipContent>
            </Tooltip>
        </section>

        <!-- Custom delay -->
        <section>
            <h2>Custom delay</h2>

            <Tooltip :delay-duration="200">
                <TooltipTrigger> Short delay (200 ms) </TooltipTrigger>

                <TooltipContent class="tooltip-content"> This tooltip opens after 200 ms </TooltipContent>
            </Tooltip>

            <Tooltip :delay-duration="0">
                <TooltipTrigger> No delay </TooltipTrigger>

                <TooltipContent class="tooltip-content"> This tooltip opens immediately </TooltipContent>
            </Tooltip>
        </section>

        <!-- Disabled -->
        <section>
            <h2>Disabled</h2>

            <Tooltip :disabled="true">
                <TooltipTrigger> Disabled tooltip </TooltipTrigger>

                <TooltipContent class="tooltip-content"> This tooltip should never open </TooltipContent>
            </Tooltip>
        </section>

        <!-- Controlled -->
        <section>
            <h2>Controlled tooltip</h2>

            <div class="controls">
                <button type="button" @click="controlledOpen = true">Open from parent</button>

                <button type="button" @click="controlledOpen = false">Close from parent</button>
            </div>

            <Tooltip :open="controlledOpen" :on-open-change="handleControlledOpenChange" :delay-duration="0">
                <TooltipTrigger> Controlled trigger </TooltipTrigger>

                <TooltipContent class="tooltip-content"> The parent owns the open state </TooltipContent>
            </Tooltip>

            <p>Parent state: {{ controlledOpen }}</p>
        </section>

        <!-- Dismiss -->
        <section>
            <h2>Dismiss behavior</h2>

            <Tooltip :delay-duration="0">
                <TooltipTrigger> Open, then press Escape </TooltipTrigger>

                <TooltipContent class="tooltip-content"> Escape should close this tooltip </TooltipContent>
            </Tooltip>
        </section>

        <!-- Custom attributes -->
        <section>
            <h2>Custom attributes</h2>

            <Tooltip>
                <TooltipTrigger
                    class="custom-trigger"
                    aria-label="Show additional information"
                    data-testid="custom-tooltip-trigger"
                >
                    Custom trigger
                </TooltipTrigger>

                <TooltipContent class="tooltip-content custom-content" data-testid="custom-tooltip-content">
                    Custom tooltip content
                </TooltipContent>
            </Tooltip>
        </section>
    </main>
</template>

<style scoped>
.playground {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 32px;
}

section {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
}

h1 {
    font-size: 24px;
}

h2 {
    font-size: 16px;
}

.controls {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.tooltip-content {
    padding: 8px 12px;
    border-radius: 6px;
    background: #222;
    color: white;
    font-size: 14px;
}

.custom-content {
    background: #334b70;
}

.custom-trigger {
    font-weight: bold;
}
</style>
