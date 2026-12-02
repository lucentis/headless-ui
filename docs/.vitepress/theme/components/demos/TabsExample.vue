<script setup lang="ts">
import Example from '../Example.vue'
import TabsPreview from '../../../../examples/core/tabs/TabsExample.vue'

import typescript from '../../../../examples/core/tabs/TabsExample.vue?raw'
import javascript from '../../../../examples/core/tabs/TabsExample.js.vue?raw'
import css from '../../../../examples/core/tabs/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :javascript="javascript" :css="css">
        <template #preview>
            <TabsPreview />
        </template>
    </Example>
</template>
