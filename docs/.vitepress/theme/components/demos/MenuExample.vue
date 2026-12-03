<script setup lang="ts">
import Example from '../Example.vue'
import MenuPreview from '../../../../examples/core/menu/MenuExample.vue'

import typescript from '../../../../examples/core/menu/MenuExample.vue?raw'
import javascript from '../../../../examples/core/menu/MenuExample.js.vue?raw'
import css from '../../../../examples/core/menu/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <MenuPreview />
        </template>
    </Example>
</template>
