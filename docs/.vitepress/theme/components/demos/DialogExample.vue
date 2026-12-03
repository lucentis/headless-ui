<script setup lang="ts">
import Example from '../Example.vue'
import DialogPreview from '../../../../examples/core/dialog/DialogExample.vue'

import typescript from '../../../../examples/core/dialog/DialogExample.vue?raw'
import javascript from '../../../../examples/core/dialog/DialogExample.js.vue?raw'
import css from '../../../../examples/core/dialog/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <DialogPreview />
        </template>
    </Example>
</template>
