```vue
<script setup>
import { ref } from 'vue'
import { useCollapsible } from '@lucentis/headless-ui-core'

const isDisabled = ref(false)

// [!code highlight:3]
const collapsible = useCollapsible({
    disabled: isDisabled,
})
</script>

<template>
    <div class="collapsible-demo">
        <div class="collapsible-demo__panel">
            <!-- [!code highlight] -->
            <button v-bind="collapsible.bindings.trigger" class="collapsible-demo__trigger">
                <span>Account settings</span>

                <svg
                    class="collapsible-demo__chevron"
                    :class="{ 'is-open': collapsible.state.isOpen }"
                    viewBox="0 0 20 20"
                    fill="none"
                    aria-hidden="true"
                >
                    <path
                        d="m5 7.5 5 5 5-5"
                        stroke="currentColor"
                        stroke-width="1.7"
                        stroke-linecap="round"
                        stroke-linejoin="round"
                    />
                </svg>
            </button>

            <!-- [!code highlight:5] -->
            <div
                v-if="collapsible.state.isPresent"
                v-bind="collapsible.bindings.content"
                class="collapsible-demo__content"
            >
                <p>Manage your personal information and preferences.</p>

                <div class="collapsible-demo__details">
                    <span>Email notifications</span>
                    <span class="collapsible-demo__value">Enabled</span>
                </div>

                <div class="collapsible-demo__details">
                    <span>Language</span>
                    <span class="collapsible-demo__value">English</span>
                </div>
            </div>
        </div>

        <div class="collapsible-demo__controls">
            <button type="button" :aria-pressed="isDisabled" @click="isDisabled = !isDisabled">
                {{ isDisabled ? 'Enable trigger' : 'Disable trigger' }}
            </button>

            <!-- [!code highlight] -->
            <button type="button" @click="collapsible.actions.toggle()">Toggle with action</button>
        </div>

        <div class="collapsible-demo__state">
            <!-- [!code highlight:3] -->
            <span>
                isOpen: <strong>{{ collapsible.state.isOpen }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isPresent: <strong>{{ collapsible.state.isPresent }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isDisabled: <strong>{{ collapsible.state.isDisabled }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
```
