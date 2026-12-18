<script setup lang="ts">
import Example from '../Example.vue'
import UseControllableStatePreview from '../../../../examples/utilities/use-controllable-state/UseControllableStateExample.vue'

import typescript from '../../../../examples/utilities/use-controllable-state/UseControllableStateExample.vue?raw'
</script>

<template>
    <Example :typescript="typescript" default-tab="preview" code-label="Code">
        <template #preview>
            <UseControllableStatePreview />
        </template>
    </Example>
</template>
