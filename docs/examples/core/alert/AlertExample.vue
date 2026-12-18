<script setup lang="ts">
import { ref } from 'vue'
import { useAlert } from '@lucentis/headless-ui-core'

const role = ref<'status' | 'alert'>('status')

// [!code highlight:3]
const alert = useAlert({
    role,
})
</script>

<template>
    <div class="alert-demo">
        <div class="alert-demo__stage">
            <!-- [!code highlight:6] -->
            <div
                v-if="alert.state.isPresent"
                v-bind="alert.bindings.root"
                class="alert-demo__message"
                :class="`is-${role}`"
            >
                <span class="alert-demo__indicator" aria-hidden="true" />

                <div class="alert-demo__text">
                    <strong>
                        {{ role === 'alert' ? 'Important notice' : 'Changes saved' }}
                    </strong>

                    <span>
                        {{
                            role === 'alert'
                                ? 'Please review this message before continuing.'
                                : 'Your preferences have been updated successfully.'
                        }}
                    </span>
                </div>
            </div>

            <span v-else class="alert-demo__empty">The alert is closed.</span>
        </div>

        <div class="alert-demo__controls">
            <button type="button" :aria-pressed="role === 'status'" @click="role = 'status'">Status</button>

            <button type="button" :aria-pressed="role === 'alert'" @click="role = 'alert'">Alert</button>

            <!-- [!code highlight] -->
            <button v-if="alert.state.isOpen" type="button" class="alert-demo__action" @click="alert.actions.close()">
                Dismiss
            </button>

            <!-- [!code highlight] -->
            <button v-else type="button" class="alert-demo__action" @click="alert.actions.open()">Reopen</button>
        </div>

        <div class="alert-demo__state">
            <!-- [!code highlight:3] -->
            <span>
                isOpen: <strong>{{ alert.state.isOpen }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isPresent: <strong>{{ alert.state.isPresent }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                role: <strong>{{ alert.bindings.root.role }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
