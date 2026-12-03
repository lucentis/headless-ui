<script setup lang="ts">
import Example from '../Example.vue'
import ListboxPreview from '../../../../examples/core/listbox/ListboxExample.vue'

import typescript from '../../../../examples/core/listbox/ListboxExample.vue?raw'
import javascript from '../../../../examples/core/listbox/ListboxExample.js.vue?raw'
import css from '../../../../examples/core/listbox/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <ListboxPreview />
        </template>
    </Example>
</template>
