<script setup lang="ts">
import Example from '../Example.vue'
import AlertPreview from '../../../../examples/core/alert/AlertExample.vue'

import typescript from '../../../../examples/core/alert/AlertExample.vue?raw'
import javascript from '../../../../examples/core/alert/AlertExample.js.vue?raw'
import css from '../../../../examples/core/alert/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <AlertPreview />
        </template>
    </Example>
</template>
