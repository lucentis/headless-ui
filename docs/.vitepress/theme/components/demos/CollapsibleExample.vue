<script setup lang="ts">
import Example from '../Example.vue'
import CollapsiblePreview from '../../../../examples/core/collapsible/CollapsibleExample.vue'

import typescript from '../../../../examples/core/collapsible/CollapsibleExample.vue?raw'
import javascript from '../../../../examples/core/collapsible/CollapsibleExample.js.vue?raw'
import css from '../../../../examples/core/collapsible/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <CollapsiblePreview />
        </template>
    </Example>
</template>
