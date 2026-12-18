<script setup lang="ts">
import Example from '../Example.vue'
import UsePresencePreview from '../../../../examples/utilities/use-presence/UsePresenceExample.vue'

import typescript from '../../../../examples/utilities/use-presence/UsePresenceExample.vue?raw'
</script>

<template>
    <Example :typescript="typescript" default-tab="preview" code-label="Code">
        <template #preview>
            <UsePresencePreview />
        </template>
    </Example>
</template>
