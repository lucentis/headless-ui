<script setup lang="ts">
import { ref } from 'vue'
import { useArrowNavigation } from '@lucentis/headless-ui-core'

import './style.css'

const items = ['Overview', 'Activity', 'Settings']
const activeIndex = ref(0)
const itemRefs = ref<HTMLButtonElement[]>([])

function focusItem(index: number) {
    itemRefs.value[index]?.focus()
}

// [!code highlight:1]
const navigation = useArrowNavigation({
    orientation: 'horizontal',

    // [!code highlight:4]
    onNext: () => {
        activeIndex.value = (activeIndex.value + 1) % items.length
        focusItem(activeIndex.value)
    },

    // [!code highlight:4]
    onPrev: () => {
        activeIndex.value = (activeIndex.value - 1 + items.length) % items.length
        focusItem(activeIndex.value)
    },

    onFirst: () => {
        activeIndex.value = 0
        focusItem(activeIndex.value)
    },

    onLast: () => {
        activeIndex.value = items.length - 1
        focusItem(activeIndex.value)
    },
})
</script>

<template>
    <div class="arrow-navigation-example">
        <!-- [!code highlight:1] -->
        <div class="navigation-group" role="group" aria-label="Choose a section" @keydown="navigation.onKeydown">
            <button
                v-for="(item, index) in items"
                :key="item"
                :ref="
                    (el) => {
                        if (el) itemRefs[index] = el as HTMLButtonElement
                    }
                "
                type="button"
                :aria-pressed="activeIndex === index"
                :class="{ 'is-active': activeIndex === index }"
                @click="activeIndex = index"
            >
                {{ item }}
            </button>
        </div>

        <div class="navigation-result">
            <span>Selected section</span>
            <strong>{{ items[activeIndex] }}</strong>
        </div>

        <p class="navigation-hint">Use ← → to navigate, Home to go to the first item and End to go to the last.</p>
    </div>
</template>
