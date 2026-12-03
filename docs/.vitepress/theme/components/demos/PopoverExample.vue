<script setup lang="ts">
import Example from '../Example.vue'
import PopoverPreview from '../../../../examples/core/popover/PopoverExample.vue'

import typescript from '../../../../examples/core/popover/PopoverExample.vue?raw'
import javascript from '../../../../examples/core/popover/PopoverExample.js.vue?raw'
import css from '../../../../examples/core/popover/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <PopoverPreview />
        </template>
    </Example>
</template>
