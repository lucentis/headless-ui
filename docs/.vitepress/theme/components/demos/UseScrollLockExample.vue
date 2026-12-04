<script setup lang="ts">
import Example from '../Example.vue'
import UseScrollLockPreview from '../../../../examples/utilities/use-scroll-lock/UseScrollLockExample.vue'

import typescript from '../../../../examples/utilities/use-scroll-lock/UseScrollLockExample.vue?raw'
import css from '../../../../examples/utilities/use-scroll-lock/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :css="css">
        <template #preview>
            <UseScrollLockPreview />
        </template>
    </Example>
</template>
