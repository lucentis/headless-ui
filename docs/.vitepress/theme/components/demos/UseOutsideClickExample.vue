<script setup lang="ts">
import Example from '../Example.vue'
import UseOutsideClickPreview from '../../../../examples/utilities/use-outside-click/UseOutsideClickExample.vue'

import typescript from '../../../../examples/utilities/use-outside-click/UseOutsideClickExample.vue?raw'
import css from '../../../../examples/utilities/use-outside-click/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :css="css">
        <template #preview>
            <UseOutsideClickPreview />
        </template>
    </Example>
</template>
