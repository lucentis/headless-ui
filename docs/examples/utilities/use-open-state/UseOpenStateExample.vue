<script setup lang="ts">
import { useOpenState } from '@lucentis/headless-ui-core'

import './style.css'

// [!code highlight:4]
const { isOpen, isPresent, toggle } = useOpenState({
    defaultOpen: true,
    animationDuration: 1000,
})
</script>

<template>
    <div class="open-state-example">
        <button type="button" class="toggle-button" @click="toggle">
            {{ isOpen ? 'Close content' : 'Open content' }}
        </button>

        <div class="state-indicator">
            <span>
                isOpen:
                <strong>{{ isOpen }}</strong>
            </span>

            <span>
                isPresent:
                <strong>{{ isPresent }}</strong>
            </span>
        </div>

        <div v-if="isPresent" class="disclosure-panel" :class="{ 'is-open': isOpen }">
            <strong>Content is mounted</strong>
            <p>This panel stays in the DOM while its closing transition runs.</p>
        </div>
    </div>
</template>
