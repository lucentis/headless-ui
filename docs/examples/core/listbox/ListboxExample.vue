
<script setup lang="ts">
import { computed } from 'vue'
import { useListbox, useListboxOption } from '@lucentis/headless-ui-core'

const listbox = useListbox({
    multiple: true,
    defaultValue: ['vue', 'react'],
})

const vueOption = useListboxOption({ value: 'vue' }, listbox)
const reactOption = useListboxOption({ value: 'react' }, listbox)
const svelteOption = useListboxOption({ value: 'svelte' }, listbox)
const angularOption = useListboxOption({ value: 'angular', disabled: true }, listbox)

const selectedValues = computed(() => {
    const value = listbox.state.value
    return Array.isArray(value) ? value : [value]
})
</script>

<template>
    <div class="listbox-demo">
        <div class="listbox-demo__header">
            <span class="listbox-demo__label">Frameworks</span>
            <span class="listbox-demo__hint">Select multiple options</span>
        </div>

        <!-- [!code highlight:5] -->
        <div
            :ref="listbox.rootRef"
            v-bind="listbox.bindings.root"
            aria-label="Frameworks"
            class="listbox-demo__options"
        >
            <div v-bind="vueOption.bindings.root" class="listbox-demo__option">
                <span>Vue</span>
                <span v-if="vueOption.state.isSelected" class="listbox-demo__check">✓</span>
            </div>

            <div v-bind="reactOption.bindings.root" class="listbox-demo__option">
                <span>React</span>
                <span v-if="reactOption.state.isSelected" class="listbox-demo__check">✓</span>
            </div>

            <div v-bind="svelteOption.bindings.root" class="listbox-demo__option">
                <span>Svelte</span>
                <span v-if="svelteOption.state.isSelected" class="listbox-demo__check">✓</span>
            </div>

            <div v-bind="angularOption.bindings.root" class="listbox-demo__option">
                <span>Angular</span>
                <span class="listbox-demo__disabled-label">Unavailable</span>
            </div>
        </div>

        <div class="listbox-demo__footer">
            <div class="listbox-demo__selection">
                <span class="listbox-demo__selection-label">Selected</span>
                <strong>{{ selectedValues.join(', ') || 'None' }}</strong>
            </div>

            <div class="listbox-demo__state">
                <span>
                    highlightValue:
                    <strong>{{ listbox.state.highlightValue ?? 'null' }}</strong>
                </span>
            </div>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
