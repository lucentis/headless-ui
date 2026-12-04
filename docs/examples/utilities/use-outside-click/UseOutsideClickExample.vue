<script setup lang="ts">
import { computed, ref } from 'vue'
import type { ComponentPublicInstance } from 'vue'
import { useOutsideClick } from '@lucentis/headless-ui-core'

import './style.css'

const isOpen = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)

// [!code highlight:1]
const isReady = computed(() => isOpen.value && !!triggerRef.value && !!contentRef.value)

// [!code highlight:5]
useOutsideClick({
    active: isReady,
    targets: [triggerRef, contentRef],
    onOutsideClick: () => {
        isOpen.value = false
    },
})
</script>

<template>
    <div class="outside-click-demo">
        <!-- [!code highlight:1] -->
        <button
            :ref="(el) => (triggerRef = el as HTMLElement)"
            class="outside-click-demo__trigger"
            type="button"
            @click="isOpen = true"
        >
            {{ isOpen ? 'Panel is open' : 'Open panel' }}
        </button>

        <div v-if="isOpen" :ref="(el) => (contentRef = el as HTMLElement)" class="outside-click-demo__panel">
            <div class="outside-click-demo__header">
                <strong>Panel opened</strong>

                <span class="outside-click-demo__status">Active</span>
            </div>

            <p>Click outside this panel to dismiss it.</p>
        </div>

        <p class="outside-click-demo__hint">
            {{ isOpen ? 'Click anywhere outside the panel.' : 'The panel is closed.' }}
        </p>
    </div>
</template>

<style src="./style.css" scoped />
