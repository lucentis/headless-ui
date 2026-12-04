<script setup lang="ts">
import Example from '../Example.vue'
import UseOpenStatePreview from '../../../../examples/utilities/use-open-state/UseOpenStateExample.vue'

import typescript from '../../../../examples/utilities/use-open-state/UseOpenStateExample.vue?raw'
</script>

<template>
    <Example :typescript="typescript" default-tab="preview" code-label="Code">
        <template #preview>
            <UseOpenStatePreview />
        </template>
    </Example>
</template>
