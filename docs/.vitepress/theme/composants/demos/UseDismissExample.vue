<script setup lang="ts">
import Example from '../Example.vue'
import UseDismissPreview from '../../../../examples/utilities/use-dismiss/UseDismissExample.vue'

import typescript from '../../../../examples/utilities/use-dismiss/UseDismissExample.vue?raw'
import css from '../../../../examples/utilities/use-dismiss/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :css="css">
        <template #preview>
            <UseDismissPreview />
        </template>
    </Example>
</template>
