```vue
<script setup lang="ts">
import { useDialog } from '@lucentis/headless-ui-core'

// [!code highlight]
const dialog = useDialog()
const dialog2 = useDialog()
</script>

<template>
    <div class="dialog-demo">
        <!-- [!code highlight:3] -->
        <button :ref="dialog.triggerRef" v-bind="dialog.bindings.trigger" class="dialog-demo__open">Open dialog</button>

        <!-- [!code highlight:3] -->
        <Teleport to="body">
            <template v-if="dialog.state.isPresent">
                <div v-bind="dialog.bindings.overlay" class="dialog-demo__overlay" />

                <!-- [!code highlight:8] -->
                <div
                    :ref="(el) => (dialog.contentRef.value = el as HTMLElement | null)"
                    v-bind="dialog.bindings.content"
                    class="dialog-demo__content"
                >
                    <div class="dialog-demo__header">
                        <span class="dialog-demo__eyebrow">WORKSPACE</span>
                        <h2 v-bind="dialog.bindings.title">Workspace settings</h2>
                        <p v-bind="dialog.bindings.description">Manage your workspace preferences and team settings.</p>
                    </div>

                    <div class="dialog-demo__body">
                        <div class="dialog-demo__setting">
                            <span class="dialog-demo__setting-icon">W</span>
                            <div>
                                <strong>Workspace name</strong>
                                <span>Lucentis Studio</span>
                            </div>
                        </div>

                        <div class="dialog-demo__setting">
                            <span class="dialog-demo__setting-icon">M</span>
                            <div>
                                <strong>Members</strong>
                                <span>Manage access and permissions</span>
                            </div>
                        </div>
                    </div>

                    <div class="dialog-demo__footer">
                        <button
                            class="dialog-demo__button dialog-demo__button--secondary"
                            @click="dialog.actions.close"
                        >
                            Cancel
                        </button>
                        <button class="dialog-demo__button dialog-demo__button--primary" @click="dialog.actions.close">
                            Save changes
                        </button>
                    </div>

                    <div class="dialog-demo__nested">
                        <button
                            :ref="dialog2.triggerRef"
                            v-bind="dialog2.bindings.trigger"
                            class="dialog-demo__nested-trigger"
                        >
                            Open nested dialog
                            <span aria-hidden="true">→</span>
                        </button>

                        <!-- [!code highlight:3] -->
                        <Teleport to="body">
                            <template v-if="dialog2.state.isPresent">
                                <div
                                    v-bind="dialog2.bindings.overlay"
                                    class="dialog-demo__overlay dialog-demo__overlay--nested"
                                />

                                <!-- [!code highlight:8] -->
                                <div
                                    :ref="(el) => (dialog2.contentRef.value = el as HTMLElement | null)"
                                    v-bind="dialog2.bindings.content"
                                    class="dialog-demo__content dialog-demo__content--nested"
                                >
                                    <div class="dialog-demo__header">
                                        <span class="dialog-demo__eyebrow">CONFIRMATION</span>
                                        <h2 v-bind="dialog2.bindings.title">Nested dialog</h2>
                                        <p v-bind="dialog2.bindings.description">
                                            This dialog is displayed above the first one.
                                        </p>
                                    </div>

                                    <div class="dialog-demo__footer">
                                        <button
                                            class="dialog-demo__button dialog-demo__button--secondary"
                                            @click="dialog2.actions.close"
                                        >
                                            Back
                                        </button>
                                        <button
                                            class="dialog-demo__button dialog-demo__button--primary"
                                            @click="dialog2.actions.close"
                                        >
                                            Confirm
                                        </button>
                                    </div>
                                </div>
                            </template>
                        </Teleport>
                    </div>
                </div>
            </template>
        </Teleport>

        <div class="dialog-demo__state">
            <!-- [!code highlight:3] -->
            <span>
                isOpen: <strong>{{ dialog.state.isOpen }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isPresent: <strong>{{ dialog.state.isPresent }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isModal: <strong>{{ dialog.state.isModal }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
```
