<script setup lang="ts">
import { ref } from 'vue'
import { useSeparator } from '@lucentis/headless-ui-core'

const orientation = ref<'horizontal' | 'vertical'>('horizontal')
const decorative = ref(false)

// [!code highlight:4]
const separator = useSeparator({
    orientation,
    decorative,
})
</script>

<template>
    <div class="separator-demo">
        <div class="separator-demo__content" :class="`is-${orientation}`">
            <div class="separator-demo__section">
                <span class="separator-demo__label">Account</span>
                <span class="separator-demo__description">Personal details</span>
            </div>

            <!-- [!code highlight] -->
            <div v-bind="separator.bindings.root" class="demo-separator" />

            <div class="separator-demo__section">
                <span class="separator-demo__label">Security</span>
                <span class="separator-demo__description">Password and access</span>
            </div>
        </div>

        <div class="separator-demo__controls">
            <button type="button" :aria-pressed="orientation === 'horizontal'" @click="orientation = 'horizontal'">
                Horizontal
            </button>

            <button type="button" :aria-pressed="orientation === 'vertical'" @click="orientation = 'vertical'">
                Vertical
            </button>

            <button
                type="button"
                class="separator-demo__decorative"
                :aria-pressed="decorative"
                @click="decorative = !decorative"
            >
                {{ decorative ? 'Decorative: on' : 'Decorative: off' }}
            </button>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
