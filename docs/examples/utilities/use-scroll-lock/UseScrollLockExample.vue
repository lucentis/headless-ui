<script setup lang="ts">
import { ref, watch } from 'vue'
import { useScrollLock } from '@lucentis/headless-ui-core'

import './style.css'

const isOpen = ref(false)
const scrollLock = useScrollLock()

// [!code highlight:5]
watch(isOpen, (open) => {
    if (open) {
        scrollLock.lock()
    } else {
        scrollLock.unlock()
    }
})
</script>

<template>
    <div class="scroll-lock-demo">
        <button class="scroll-lock-demo__trigger" type="button" @click="isOpen = true">Open modal</button>

        <div v-if="isOpen" class="scroll-lock-demo__overlay">
            <div class="scroll-lock-demo__modal" role="dialog" aria-modal="true" aria-labelledby="scroll-lock-title">
                <div class="scroll-lock-demo__header">
                    <strong id="scroll-lock-title">Scroll locked</strong>

                    <span class="scroll-lock-demo__status">Active</span>
                </div>

                <p>The document body cannot scroll while this modal is open.</p>

                <button class="scroll-lock-demo__close" type="button" @click="isOpen = false">Close modal</button>
            </div>
        </div>

        <p class="scroll-lock-demo__hint">
            {{ isOpen ? 'Try scrolling the page behind the modal.' : 'Open the modal to lock page scrolling.' }}
        </p>
    </div>
</template>

<style src="./style.css" scoped />
