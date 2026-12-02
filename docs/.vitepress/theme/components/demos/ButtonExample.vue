<script setup lang="ts">
import { ref } from 'vue'
import { useButton } from '@lucentis/headless-ui-core'
import Example from '../Example.vue'

const isDisabled = ref(false)

const button = useButton({
    disabled: isDisabled,
})

const typescript = `<script setup lang="ts">
import { ref } from 'vue'
import { useButton } from '@lucentis/headless-ui-core'

const isDisabled = ref(false)

const button = useButton({
    disabled: isDisabled,
})
<\/script>

<template>
    <button v-bind="button.bindings.root">
        Save changes
    </button>

    <button type="button" @click="isDisabled = !isDisabled">
        Toggle disabled
    </button>
</template>`

const javascript = `<script setup>
import { ref } from 'vue'
import { useButton } from '@lucentis/headless-ui-core'

const isDisabled = ref(false)

const button = useButton({
    disabled: isDisabled,
})
<\/script>

<template>
    <button v-bind="button.bindings.root">
        Save changes
    </button>

    <button type="button" @click="isDisabled = !isDisabled">
        Toggle disabled
    </button>
</template>`
</script>

<template>
    <Example title="Button" :typescript="typescript" :javascript="javascript">
        <div class="button-example">
            <button type="button" class="demo-button" v-bind="button.bindings.root">Save changes</button>

            <button type="button" class="demo-control" @click="isDisabled = !isDisabled">
                {{ isDisabled ? 'Enable button' : 'Disable button' }}
            </button>
        </div>
    </Example>
</template>

<style scoped>
.button-example {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
}

.demo-button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-height: 40px;
    padding: 0 18px;
    border: 1px solid #435b7d;
    border-radius: 8px;
    background: #526b8f;
    color: white;
    font: inherit;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition:
        background 0.15s ease,
        opacity 0.15s ease;
}

.demo-button:hover:not(:disabled) {
    background: #435b7d;
}

.demo-button:disabled {
    opacity: 0.45;
    cursor: not-allowed;
}

.demo-control {
    padding: 5px 8px;
    border: 0;
    background: transparent;
    color: #526b8f;
    font: inherit;
    font-size: 12px;
    font-weight: 550;
    cursor: pointer;
}

.demo-control:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
}
</style>
