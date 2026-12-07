<script setup lang="ts">
import Example from '../Example.vue'
import UseFocusTrapPreview from '../../../../examples/utilities/use-focus-trap/UseFocusTrapExample.vue'

import typescript from '../../../../examples/utilities/use-focus-trap/UseFocusTrapExample.vue?raw'
import css from '../../../../examples/utilities/use-focus-trap/style.css?raw'
</script>

<template>
    <Example :typescript="typescript" :css="css">
        <template #preview>
            <UseFocusTrapPreview />
        </template>
    </Example>
</template>
