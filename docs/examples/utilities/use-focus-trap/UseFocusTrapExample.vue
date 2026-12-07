<script setup lang="ts">
import { ref } from 'vue'
import { useFocusTrap } from '@lucentis/headless-ui-core'

import './style.css'

const isOpen = ref(false)
const dialogRef = ref<HTMLElement | null>(null)

// [!code highlight:5]
useFocusTrap({
    container: dialogRef,
    active: isOpen,
})
</script>

<template>
    <div class="focus-trap-demo">
        <button class="focus-trap-demo__trigger" type="button" @click="isOpen = true">Open dialog</button>

        <div v-if="isOpen" class="focus-trap-demo__overlay">
            <!-- [!code highlight:1] -->
            <section
                :ref="(el) => (dialogRef = el as HTMLElement)"
                class="focus-trap-demo__dialog"
                role="dialog"
                aria-modal="true"
                aria-labelledby="focus-trap-title"
            >
                <div class="focus-trap-demo__header">
                    <div>
                        <span class="focus-trap-demo__eyebrow">Focus management</span>
                        <h3 id="focus-trap-title">Edit your profile</h3>
                    </div>

                    <button
                        class="focus-trap-demo__icon-button"
                        type="button"
                        aria-label="Close dialog"
                        @click="isOpen = false"
                    >
                        <span aria-hidden="true">&times;</span>
                    </button>
                </div>

                <p class="focus-trap-demo__description">
                    Use Tab and Shift + Tab to move between the fields and buttons. Focus stays inside this dialog.
                </p>

                <form class="focus-trap-demo__form" @submit.prevent="isOpen = false">
                    <label class="focus-trap-demo__field">
                        <span>Name</span>
                        <input data-autofocus type="text" name="name" placeholder="Your name" />
                    </label>

                    <label class="focus-trap-demo__field">
                        <span>Email</span>
                        <input type="email" name="email" placeholder="you@example.com" />
                    </label>

                    <div class="focus-trap-demo__actions">
                        <button
                            class="focus-trap-demo__button focus-trap-demo__button--secondary"
                            type="button"
                            @click="isOpen = false"
                        >
                            Cancel
                        </button>

                        <button class="focus-trap-demo__button focus-trap-demo__button--primary" type="submit">
                            Save changes
                        </button>
                    </div>
                </form>
            </section>
        </div>

        <p class="focus-trap-demo__hint">
            {{ isOpen ? 'Try navigating with Tab and Shift + Tab.' : 'Open the dialog to test focus trapping.' }}
        </p>
    </div>
</template>

<style src="./style.css" scoped />
