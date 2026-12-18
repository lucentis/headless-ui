<script setup lang="ts">
import { useMenu, useMenuItem } from '@lucentis/headless-ui-core'

const menu = useMenu()

// [!code highlight:3]
const editItem = useMenuItem({ value: 'edit' }, menu)
const duplicateItem = useMenuItem({ value: 'duplicate' }, menu)
const disabledItem = useMenuItem({ value: 'disabled', disabled: true }, menu)
const deleteItem = useMenuItem({ value: 'delete' }, menu)
</script>

<template>
    <div class="menu-demo">
        <!-- [!code highlight:3] -->
        <button :ref="menu.triggerRef" v-bind="menu.bindings.trigger" class="menu-demo__trigger">
            Actions
            <span class="menu-demo__chevron">⌄</span>
        </button>

        <!-- [!code highlight:5] -->
        <div
            v-if="menu.state.isPresent"
            :ref="menu.contentRef"
            v-bind="menu.bindings.content"
            class="menu-demo__content"
        >
            <div class="menu-demo__group-label">Actions</div>

            <div v-bind="editItem.bindings.root" class="menu-demo__item">
                <span>Edit</span>
                <span class="menu-demo__shortcut">⌘ E</span>
            </div>

            <div v-bind="duplicateItem.bindings.root" class="menu-demo__item">
                <span>Duplicate</span>
                <span class="menu-demo__shortcut">⌘ D</span>
            </div>

            <div v-bind="disabledItem.bindings.root" class="menu-demo__item">
                <span>Archive</span>
            </div>

            <div class="menu-demo__separator" />

            <div v-bind="deleteItem.bindings.root" class="menu-demo__item menu-demo__item--danger">
                <span>Delete</span>
            </div>
        </div>

        <div class="menu-demo__state">
            <!-- [!code highlight:3] -->
            <span>
                isOpen: <strong>{{ menu.state.isOpen }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                highlightValue: <strong>{{ menu.state.highlightValue ?? 'null' }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
