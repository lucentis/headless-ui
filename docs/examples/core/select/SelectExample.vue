<script setup lang="ts">
import { useSelect, useSelectOption } from '@lucentis/headless-ui-core'

const select = useSelect({
    defaultValue: 'vue',
    placeholder: 'Choose a framework',
})

const vueOption = useSelectOption({ value: 'vue', label: 'Vue' }, select)
const reactOption = useSelectOption({ value: 'react', label: 'React' }, select)
const svelteOption = useSelectOption({ value: 'svelte', label: 'Svelte' }, select)
const angularOption = useSelectOption({ value: 'angular', label: 'Angular', disabled: true }, select)
</script>

<template>
    <div class="select-demo">
        <div class="select-demo__field">
            <span class="select-demo__label">Framework</span>

            <!-- [!code highlight:5] -->
            <button :ref="select.triggerRef" v-bind="select.bindings.trigger" class="select-demo__trigger">
                <span>{{ select.state.selectedLabel ?? select.state.placeholder }}</span>
                <span class="select-demo__chevron" :class="{ 'select-demo__chevron--open': select.state.isOpen }">
                    ⌄
                </span>
            </button>
        </div>

        <!-- [!code highlight:7] -->
        <div
            v-if="select.state.isPresent"
            :ref="select.contentRef"
            v-bind="select.bindings.content"
            class="select-demo__content"
        >
            <div v-bind="vueOption.bindings.root" class="select-demo__option">
                <span>Vue</span>
                <span v-if="vueOption.state.isSelected" class="select-demo__check">✓</span>
            </div>

            <div v-bind="reactOption.bindings.root" class="select-demo__option">
                <span>React</span>
                <span v-if="reactOption.state.isSelected" class="select-demo__check">✓</span>
            </div>

            <div v-bind="svelteOption.bindings.root" class="select-demo__option">
                <span>Svelte</span>
                <span v-if="svelteOption.state.isSelected" class="select-demo__check">✓</span>
            </div>

            <div v-bind="angularOption.bindings.root" class="select-demo__option">
                <span>Angular</span>
                <span class="select-demo__disabled-label">Unavailable</span>
            </div>
        </div>

        <div class="select-demo__state">
            <span>
                isOpen: <strong>{{ select.state.isOpen }}</strong>
            </span>
            <span>
                value: <strong>{{ select.state.value || 'empty' }}</strong>
            </span>
            <span>
                highlightValue: <strong>{{ select.state.highlightValue ?? 'null' }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
