<script setup lang="ts">
import { ref } from 'vue'
import { useLayer } from '@lucentis/headless-ui-core'

import './style.css'

const isMenuOpen = ref(false)
const isDialogOpen = ref(false)
const isModal = ref(true)

const menuTriggerRef = ref<HTMLElement | null>(null)
const menuRef = ref<HTMLElement | null>(null)
const dialogRef = ref<HTMLElement | null>(null)
const outsideRef = ref<HTMLElement | null>(null)

// [!code highlight:5]
const menuLayer = useLayer({
    active: isMenuOpen,
    targets: [menuTriggerRef, menuRef],
})

// [!code highlight:5]
const dialogLayer = useLayer({
    active: isDialogOpen,
    targets: [dialogRef],
    modal: isModal,
})

function handleOutsideClick(): void {
    const target = outsideRef.value
    if (!target) return

    // Evaluate both layers before changing their active state.
    const closeDialog = isDialogOpen.value && dialogLayer.acceptsOutsideClick(target)
    const closeMenu = isMenuOpen.value && menuLayer.acceptsOutsideClick(target)

    if (closeDialog) {
        isDialogOpen.value = false
    }

    if (closeMenu) {
        isMenuOpen.value = false
    }
}

function closeMenu(): void {
    isDialogOpen.value = false
    isMenuOpen.value = false
}
</script>

<template>
    <div class="layer-demo">
        <div class="layer-demo__controls">
            <button
                :ref="(el) => (menuTriggerRef = el as HTMLElement)"
                class="layer-demo__button layer-demo__button--primary"
                type="button"
                @click="isMenuOpen = !isMenuOpen"
            >
                {{ isMenuOpen ? 'Close menu' : 'Open menu' }}
            </button>

            <button
                :ref="(el) => (outsideRef = el as HTMLElement)"
                class="layer-demo__button layer-demo__button--secondary"
                type="button"
                @click="handleOutsideClick"
            >
                Click outside
            </button>
        </div>

        <div class="layer-demo__surface">
            <div v-if="!isMenuOpen" class="layer-demo__empty">Open the menu to start the demonstration.</div>

            <section v-if="isMenuOpen" :ref="(el) => (menuRef = el as HTMLElement)" class="layer-demo__menu">
                <div class="layer-demo__panel-header">
                    <div>
                        <span class="layer-demo__eyebrow">First layer</span>
                        <strong>Menu</strong>
                    </div>

                    <span class="layer-demo__tag" :class="{ 'is-top': menuLayer.isTopLayer.value }">
                        {{ menuLayer.isTopLayer.value ? 'Top layer' : 'Below' }}
                    </span>
                </div>

                <p>This menu is the active layer. Open a dialog to place another layer above it.</p>

                <button
                    class="layer-demo__button layer-demo__button--primary"
                    type="button"
                    @click="isDialogOpen = true"
                >
                    Open dialog
                </button>

                <button class="layer-demo__text-button" type="button" @click="closeMenu">Close menu</button>
            </section>

            <div v-if="isDialogOpen" class="layer-demo__dialog-overlay">
                <section
                    :ref="(el) => (dialogRef = el as HTMLElement)"
                    class="layer-demo__dialog"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="layer-dialog-title"
                >
                    <div class="layer-demo__panel-header">
                        <div>
                            <span class="layer-demo__eyebrow">Second layer</span>
                            <strong id="layer-dialog-title">Confirmation</strong>
                        </div>

                        <span class="layer-demo__tag" :class="{ 'is-top': dialogLayer.isTopLayer.value }">
                            {{ dialogLayer.isTopLayer.value ? 'Top layer' : 'Below' }}
                        </span>
                    </div>

                    <p>
                        This dialog is above the menu. Its modal setting determines whether the menu can handle outside
                        interactions.
                    </p>

                    <label class="layer-demo__toggle">
                        <input v-model="isModal" type="checkbox" />
                        <span>Modal layer</span>
                    </label>

                    <button
                        class="layer-demo__button layer-demo__button--primary"
                        type="button"
                        @click="isDialogOpen = false"
                    >
                        Close dialog
                    </button>
                </section>
            </div>
        </div>

        <p class="layer-demo__hint">
            Open the menu, then the dialog. Try clicking <strong>Click outside</strong>
            with the modal option enabled and disabled.
        </p>
    </div>
</template>

<style src="./style.css" scoped />
