<script setup lang="ts">
import { ref } from 'vue'
import { useButton } from '@lucentis/headless-ui-core'

const isDisabled = ref(false)

// [!code highlight:3]
const button = useButton({
    disabled: isDisabled,
})
</script>

<template>
    <div class="button-demo">
        <!-- [!code highlight] -->
        <button v-bind="button.bindings.root" class="demo-button">Save changes</button>

        <button type="button" class="demo-toggle" @click="isDisabled = !isDisabled">
            {{ isDisabled ? 'Enable button' : 'Disable button' }}
        </button>
    </div>
</template>

<style src="./style.css" scoped />
