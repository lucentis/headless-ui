<script setup lang="ts">
import { ref } from 'vue'
import { useControllableState } from '@lucentis/headless-ui-core'

import './style.css'

// [!code highlight:3]
const { value: uncontrolledValue, setValue: setUncontrolledValue } = useControllableState({
    defaultValue: 1,
})

const controlledValue = ref(3)

// [!code highlight:6]
const { value: controlledCounter, setValue: setControlledValue } = useControllableState({
    value: controlledValue,
    defaultValue: 1,
    onChange: (value) => {
        controlledValue.value = value
    },
})
</script>

<template>
    <div class="controllable-example">
        <section class="counter">
            <div class="counter-heading">
                <h3>Uncontrolled</h3>
                <span>Internal state</span>
            </div>

            <output>{{ uncontrolledValue }}</output>

            <div class="counter-actions">
                <!-- [!code highlight:4] -->
                <button
                    type="button"
                    :disabled="uncontrolledValue <= 1"
                    @click="setUncontrolledValue(uncontrolledValue - 1)"
                >
                    −
                </button>

                <button type="button" @click="setUncontrolledValue(uncontrolledValue + 1)">+</button>
            </div>
        </section>

        <section class="counter">
            <div class="counter-heading">
                <h3>Controlled</h3>
                <span>Parent state</span>
            </div>

            <output>{{ controlledCounter }}</output>

            <div class="counter-actions">
                <button
                    type="button"
                    :disabled="controlledCounter <= 1"
                    @click="setControlledValue(controlledCounter - 1)"
                >
                    −
                </button>

                <button type="button" @click="setControlledValue(controlledCounter + 1)">+</button>
            </div>

            <button type="button" class="reset-button" @click="controlledValue = 1">Reset from parent</button>
        </section>
    </div>
</template>
