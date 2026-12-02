<script setup lang="ts">
import { useTabs, useTabsTrigger, useTabsPanel } from '@lucentis/headless-ui-core'

// [!code highlight:3]
const tabs = useTabs({
    defaultValue: 'tab-1',
    activation: 'automatic',
})

// [!code highlight]
const trigger1 = useTabsTrigger({ value: 'tab-1' }, tabs)
const trigger2 = useTabsTrigger({ value: 'tab-2' }, tabs)
const trigger3 = useTabsTrigger({ value: 'tab-3', disabled: true }, tabs)
const trigger4 = useTabsTrigger({ value: 'tab-4' }, tabs)

// [!code highlight]
const panel1 = useTabsPanel({ value: 'tab-1' }, tabs)
const panel2 = useTabsPanel({ value: 'tab-2' }, tabs)
const panel3 = useTabsPanel({ value: 'tab-3' }, tabs)
const panel4 = useTabsPanel({ value: 'tab-4' }, tabs)
</script>

<template>
    <div class="tabs-demo">
        <div class="tabs-demo__list" v-bind="tabs.bindings.list">
            <!-- [!code highlight] -->
            <button v-bind="trigger1.bindings.trigger" :ref="trigger1.triggerRef" class="tabs-demo__trigger">
                Overview
            </button>

            <!-- [!code highlight] -->
            <button v-bind="trigger2.bindings.trigger" :ref="trigger2.triggerRef" class="tabs-demo__trigger">
                Activity
            </button>

            <!-- [!code highlight] -->
            <button v-bind="trigger3.bindings.trigger" :ref="trigger3.triggerRef" class="tabs-demo__trigger">
                Disabled
            </button>

            <!-- [!code highlight] -->
            <button v-bind="trigger4.bindings.trigger" :ref="trigger4.triggerRef" class="tabs-demo__trigger">
                Settings
            </button>
        </div>

        <div class="tabs-demo__panel">
            <!-- [!code highlight] -->
            <div v-if="panel1.state.isSelected" v-bind="panel1.bindings.panel">
                <strong>Overview</strong>
                <p>A quick summary of your workspace and its latest updates.</p>
            </div>

            <!-- [!code highlight] -->
            <div v-if="panel2.state.isSelected" v-bind="panel2.bindings.panel">
                <strong>Activity</strong>
                <p>Keep track of recent actions and changes in your workspace.</p>
            </div>

            <!-- [!code highlight] -->
            <div v-if="panel3.state.isSelected" v-bind="panel3.bindings.panel">
                <strong>Disabled panel</strong>
                <p>This panel cannot be selected because its trigger is disabled.</p>
            </div>

            <!-- [!code highlight] -->
            <div v-if="panel4.state.isSelected" v-bind="panel4.bindings.panel">
                <strong>Settings</strong>
                <p>Manage your preferences and customize your experience.</p>
            </div>
        </div>

        <div class="tabs-demo__state">
            <!-- [!code highlight:3] -->
            <span>
                value: <strong>{{ tabs.state.value }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                highlightValue: <strong>{{ tabs.state.highlightValue }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                activation: <strong>{{ tabs.state.activation }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
