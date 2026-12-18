<script setup lang="ts">
import Example from '../Example.vue'
import UseDisabledPreview from '../../../../examples/utilities/use-disabled/UseDisabledExample.vue'

import typescript from '../../../../examples/utilities/use-disabled/UseDisabledExample.vue?raw'
</script>

<template>
    <Example :typescript="typescript" default-tab="preview" code-label="Code">
        <template #preview>
            <UseDisabledPreview />
        </template>
    </Example>
</template>
