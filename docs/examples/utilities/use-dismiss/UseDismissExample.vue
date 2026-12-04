<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDismiss } from '@lucentis/headless-ui-core'

import './style.css'

const isOpen = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)

// [!code highlight:1]
const isReady = computed(() => isOpen.value && !!triggerRef.value && !!contentRef.value)

// [!code highlight:5]
useDismiss({
    active: isReady,
    targets: [triggerRef, contentRef],
    onDismiss: () => {
        isOpen.value = false
    },
})
</script>

<template>
    <div class="dismiss-demo">
        <!-- [!code highlight:1] -->
        <button
            :ref="(el) => (triggerRef = el as HTMLElement)"
            class="dismiss-demo__trigger"
            type="button"
            @click="isOpen = true"
        >
            {{ isOpen ? 'Panel is open' : 'Open panel' }}
        </button>

        <div v-if="isOpen" :ref="(el) => (contentRef = el as HTMLElement)" class="dismiss-demo__panel">
            <div class="dismiss-demo__header">
                <strong>Panel opened</strong>

                <span class="dismiss-demo__status">Active</span>
            </div>

            <p>This panel closes when you press Escape or click outside.</p>

            <button class="dismiss-demo__close" type="button" @click="isOpen = false">Close panel</button>
        </div>

        <p class="dismiss-demo__hint">
            {{ isOpen ? 'Try Escape or click outside the panel.' : 'The panel is closed.' }}
        </p>
    </div>
</template>

<style src="./style.css" scoped />
