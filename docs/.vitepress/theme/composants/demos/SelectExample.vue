<script setup lang="ts">
import Example from '../Example.vue'
import SelectPreview from '../../../../examples/core/select/SelectExample.vue'

import typescript from '../../../../examples/core/select/SelectExample.vue?raw'
import javascript from '../../../../examples/core/select/SelectExample.js.vue?raw'
import css from '../../../../examples/core/select/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <SelectPreview />
        </template>
    </Example>
</template>
