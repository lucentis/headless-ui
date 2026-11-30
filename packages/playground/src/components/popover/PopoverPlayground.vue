<script setup lang="ts">
import { ref } from 'vue'
import { Popover, PopoverTrigger, PopoverContent } from '@lucentis/headless-ui'

const controlledOpen = ref(false)

function handleControlledOpenChange(value: boolean) {
    controlledOpen.value = value
}
</script>

<template>
    <main class="playground">
        <h1>Popover playground</h1>

        <!-- Uncontrolled -->
        <section>
            <h2>Uncontrolled popover</h2>

            <Popover v-slot="{ state, actions }">
                <PopoverTrigger>Open popover</PopoverTrigger>

                <PopoverContent class="popover-content">
                    <h3>Uncontrolled popover</h3>
                    <p>This popover manages its own open state.</p>
                    <p>Current state: {{ state.isOpen ? 'Open' : 'Closed' }}</p>

                    <button type="button" @click="actions.close">Close popover</button>
                </PopoverContent>
            </Popover>
        </section>

        <!-- Default open -->
        <section>
            <h2>Default open</h2>

            <Popover :default-open="true" v-slot="{ state, actions }">
                <PopoverTrigger>Trigger (initially open)</PopoverTrigger>

                <PopoverContent class="popover-content">
                    <h3>Initially open</h3>
                    <p>This popover starts open because defaultOpen is true.</p>
                    <p>Open: {{ state.isOpen }}</p>

                    <button type="button" @click="actions.close">Close popover</button>
                </PopoverContent>
            </Popover>
        </section>

        <!-- Controlled -->
        <section>
            <h2>Controlled popover</h2>

            <div class="controls">
                <button type="button" @click="controlledOpen = true">Open from parent</button>
                <button type="button" @click="controlledOpen = false">Close from parent</button>
            </div>

            <Popover :open="controlledOpen" :on-open-change="handleControlledOpenChange" v-slot="{ state, actions }">
                <PopoverTrigger>Open with trigger</PopoverTrigger>

                <PopoverContent class="popover-content">
                    <h3>Controlled popover</h3>
                    <p>The parent owns the open state.</p>
                    <p>Open: {{ state.isOpen }}</p>

                    <button type="button" @click="actions.close">Close popover</button>
                </PopoverContent>
            </Popover>

            <p>Parent state: {{ controlledOpen }}</p>
        </section>

        <!-- External actions -->
        <section>
            <h2>External actions</h2>

            <Popover v-slot="{ state, actions }">
                <div class="controls">
                    <button type="button" @mousedown.stop @click="actions.open">Open</button>
                    <button type="button" @mousedown.stop @click="actions.close">Close</button>
                    <button type="button" @mousedown.stop @click="actions.toggle">Toggle</button>
                </div>

                <PopoverTrigger>Popover trigger</PopoverTrigger>

                <PopoverContent class="popover-content">
                    <h3>External actions</h3>
                    <p>Open: {{ state.isOpen }}</p>
                </PopoverContent>
            </Popover>
        </section>

        <!-- Dismiss -->
        <section>
            <h2>Dismiss behavior</h2>

            <Popover v-slot="{ state }">
                <PopoverTrigger>Open and dismiss</PopoverTrigger>

                <PopoverContent class="popover-content">
                    <h3>Dismiss behavior</h3>
                    <p>Press Escape or click outside this popover to close it.</p>
                    <p>Open: {{ state.isOpen }}</p>
                </PopoverContent>
            </Popover>
        </section>

        <!-- Custom attributes -->
        <section>
            <h2>Custom attributes</h2>

            <Popover>
                <PopoverTrigger
                    class="custom-trigger"
                    aria-label="Open the customized popover"
                    data-testid="custom-popover-trigger"
                >
                    Custom trigger
                </PopoverTrigger>

                <PopoverContent class="popover-content custom-content" data-testid="custom-popover-content">
                    <h3>Custom attributes</h3>
                    <p>The components accept custom classes and attributes.</p>
                </PopoverContent>
            </Popover>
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

.popover-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
    width: 280px;
    padding: 16px;
    border: 1px solid #ddd;
    border-radius: 8px;
    background: white;
    color: #222;
    box-shadow: 0 8px 24px rgb(0 0 0 / 12%);
}

.popover-content h3,
.popover-content p {
    margin: 0;
}

.custom-content {
    border: 2px solid #6478c8;
}

.custom-trigger {
    font-weight: bold;
}
</style>
