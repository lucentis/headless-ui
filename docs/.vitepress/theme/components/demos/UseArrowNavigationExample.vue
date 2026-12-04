<script setup lang="ts">
import Example from '../Example.vue'
import UseArrowNavigationPreview from '../../../../examples/utilities/use-arrow-navigation/UseArrowNavigationExample.vue'

import typescript from '../../../../examples/utilities/use-arrow-navigation/UseArrowNavigationExample.vue?raw'
import css from '../../../../examples/utilities/use-arrow-navigation/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :css="css">
        <template #preview>
            <UseArrowNavigationPreview />
        </template>
    </Example>
</template>
