<script setup lang="ts">
import { ref } from 'vue'
import { useEscape } from '@lucentis/headless-ui-core'

import './style.css'

const isOpen = ref(false)

// [!code highlight:5]
useEscape({
    active: isOpen,
    onEscape: () => {
        isOpen.value = false
    },
})
</script>

<template>
    <div class="escape-demo">
        <button v-if="!isOpen" class="escape-demo__trigger" type="button" @click="isOpen = true">Open panel</button>

        <div v-else class="escape-demo__panel">
            <div class="escape-demo__header">
                <strong>Panel opened</strong>

                <button class="escape-demo__close" type="button" aria-label="Close panel" @click="isOpen = false">
                    ×
                </button>
            </div>

            <p>Press Escape to close this panel.</p>
        </div>

        <p class="escape-demo__status">
            Status: <strong>{{ isOpen ? 'Open' : 'Closed' }}</strong>
        </p>
    </div>
</template>

<style src="./style.css" scoped />
