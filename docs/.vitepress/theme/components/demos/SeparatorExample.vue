<script setup lang="ts">
import Example from '../Example.vue'
import SeparatorPreview from '../../../../examples/core/separator/SeparatorExample.vue'

import typescript from '../../../../examples/core/separator/SeparatorExample.vue?raw'
import javascript from '../../../../examples/core/separator/SeparatorExample.js.vue?raw'
import css from '../../../../examples/core/separator/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <SeparatorPreview />
        </template>
    </Example>
</template>
