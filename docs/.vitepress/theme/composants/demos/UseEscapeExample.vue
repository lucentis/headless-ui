<script setup lang="ts">
import Example from '../Example.vue'
import UseEscapePreview from '../../../../examples/utilities/use-escape/UseEscapeExample.vue'

import typescript from '../../../../examples/utilities/use-escape/UseEscapeExample.vue?raw'
import css from '../../../../examples/utilities/use-escape/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :css="css">
        <template #preview>
            <UseEscapePreview />
        </template>
    </Example>
</template>
