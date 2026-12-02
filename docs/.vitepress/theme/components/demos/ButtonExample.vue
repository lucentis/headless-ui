<script setup lang="ts">
import Example from '../Example.vue'
import ButtonPreview from '../../../../examples/core/button/ButtonExample.vue'

import typescript from '../../../../examples/core/button/ButtonExample.vue?raw'
import javascript from '../../../../examples/core/button/ButtonExample.js.vue?raw'
import css from '../../../../examples/core/button/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <ButtonPreview />
        </template>
    </Example>
</template>
