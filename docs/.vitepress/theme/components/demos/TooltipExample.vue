<script setup lang="ts">
import Example from '../Example.vue'
import TooltipPreview from '../../../../examples/core/tooltip/TooltipExample.vue'

import typescript from '../../../../examples/core/tooltip/TooltipExample.vue?raw'
import javascript from '../../../../examples/core/tooltip/TooltipExample.js.vue?raw'
import css from '../../../../examples/core/tooltip/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <TooltipPreview />
        </template>
    </Example>
</template>
