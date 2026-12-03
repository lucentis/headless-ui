<script setup lang="ts">
import { usePopover } from '@lucentis/headless-ui-core'

// [!code highlight]
const popover = usePopover()
</script>

<template>
    <div class="popover-demo">
        <!-- [!code highlight:3] -->
        <button :ref="popover.triggerRef" v-bind="popover.bindings.trigger" class="popover-demo__trigger">
            {{ popover.state.isOpen ? 'Close popover' : 'Open popover' }}
        </button>

        <!-- [!code highlight:7] -->
        <div
            v-if="popover.state.isPresent"
            :ref="(el) => (popover.contentRef.value = el as HTMLElement | null)"
            v-bind="popover.bindings.content"
            class="popover-demo__content"
        >
            <div class="popover-demo__header">
                <strong>Popover content</strong>
                <span>Additional information can go here.</span>
            </div>

            <button class="popover-demo__close" @click="popover.actions.close">Close</button>
        </div>

        <div class="popover-demo__state">
            <!-- [!code highlight:3] -->
            <span>
                isOpen: <strong>{{ popover.state.isOpen }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isPresent: <strong>{{ popover.state.isPresent }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
