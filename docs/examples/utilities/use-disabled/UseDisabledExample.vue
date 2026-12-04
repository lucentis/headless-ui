<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisabled } from '@lucentis/headless-ui-core'

import './style.css'

const email = ref('')

// [!code highlight:1]
const isDisabled = useDisabled(computed(() => !email.value.trim()))
</script>

<template>
    <form class="disabled-example" @submit.prevent>
        <div class="field">
            <label for="utility-email">Email address</label>

            <input id="utility-email" v-model="email" type="email" placeholder="you@example.com" autocomplete="email" />

            <p class="hint">Enter an email address to enable the button.</p>
        </div>

        <!-- [!code highlight:1] -->
        <button type="submit" :disabled="isDisabled">Continue</button>
    </form>
</template>
