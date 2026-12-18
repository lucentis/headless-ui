<script setup lang="ts">
import Example from '../Example.vue'
import UseLayerPreview from '../../../../examples/utilities/use-layer/UseLayerExample.vue'

import typescript from '../../../../examples/utilities/use-layer/UseLayerExample.vue?raw'
import css from '../../../../examples/utilities/use-layer/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :css="css">
        <template #preview>
            <UseLayerPreview />
        </template>
    </Example>
</template>
