<script setup lang="ts">
import Example from '../Example.vue'
import AccordionPreview from '../../../../examples/core/accordion/AccordionExample.vue'

import typescript from '../../../../examples/core/accordion/AccordionExample.vue?raw'
import javascript from '../../../../examples/core/accordion/AccordionExample.js.vue?raw'
import css from '../../../../examples/core/accordion/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <AccordionPreview />
        </template>
    </Example>
</template>
