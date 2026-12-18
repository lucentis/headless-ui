<script setup>
import { useAccordion, useAccordionItem } from '@lucentis/headless-ui-core'

// [!code highlight:3]
const accordion = useAccordion({
    type: 'multiple',
})

// [!code highlight:3]
const overviewItem = useAccordionItem({ value: 'overview' }, accordion)
const notificationsItem = useAccordionItem({ value: 'notifications' }, accordion)
const securityItem = useAccordionItem({ value: 'security' }, accordion)

// [!code highlight:6]
const blockedItem = useAccordionItem(
    {
        value: 'blocked',
        onTriggerClick: (event) => event.preventDefault(),
    },
    accordion,
)

// [!code highlight:6]
const disabledItem = useAccordionItem(
    {
        value: 'disabled',
        disabled: true,
    },
    accordion,
)
</script>

<template>
    <div class="accordion-demo">
        <div class="accordion-demo__panel">
            <div class="accordion-demo__item">
                <!-- [!code highlight:3] -->
                <button v-bind="overviewItem.bindings.trigger" class="accordion-demo__trigger">
                    <span>Overview</span>
                    <span class="accordion-demo__indicator">{{ overviewItem.state.isExpanded ? '−' : '+' }}</span>
                </button>

                <!-- [!code highlight:5] -->
                <div
                    v-if="overviewItem.state.isPresent"
                    v-bind="overviewItem.bindings.content"
                    class="accordion-demo__content"
                >
                    Get an overview of your account, profile and personal preferences.
                </div>
            </div>

            <div class="accordion-demo__item">
                <!-- [!code highlight:3] -->
                <button v-bind="notificationsItem.bindings.trigger" class="accordion-demo__trigger">
                    <span>Notifications</span>
                    <span class="accordion-demo__indicator">{{ notificationsItem.state.isExpanded ? '−' : '+' }}</span>
                </button>

                <!-- [!code highlight:5] -->
                <div
                    v-if="notificationsItem.state.isPresent"
                    v-bind="notificationsItem.bindings.content"
                    class="accordion-demo__content"
                >
                    Choose which updates and notifications you want to receive.
                </div>
            </div>

            <div class="accordion-demo__item">
                <!-- [!code highlight:3] -->
                <button v-bind="securityItem.bindings.trigger" class="accordion-demo__trigger">
                    <span>Security</span>
                    <span class="accordion-demo__indicator">{{ securityItem.state.isExpanded ? '−' : '+' }}</span>
                </button>

                <!-- [!code highlight:5] -->
                <div
                    v-if="securityItem.state.isPresent"
                    v-bind="securityItem.bindings.content"
                    class="accordion-demo__content"
                >
                    Review your password and account security settings.
                </div>
            </div>

            <div class="accordion-demo__item">
                <!-- [!code highlight:3] -->
                <button v-bind="blockedItem.bindings.trigger" class="accordion-demo__trigger">
                    <span>Toggle prevented</span>
                    <span class="accordion-demo__indicator">{{ blockedItem.state.isExpanded ? '−' : '+' }}</span>
                </button>

                <!-- [!code highlight:5] -->
                <div
                    v-if="blockedItem.state.isPresent"
                    v-bind="blockedItem.bindings.content"
                    class="accordion-demo__content"
                >
                    This content stays closed because the trigger calls preventDefault().
                </div>
            </div>

            <div class="accordion-demo__item">
                <!-- [!code highlight:3] -->
                <button v-bind="disabledItem.bindings.trigger" class="accordion-demo__trigger">
                    <span>Disabled item</span>
                    <span class="accordion-demo__status">Disabled</span>
                </button>

                <!-- [!code highlight:5] -->
                <div
                    v-if="disabledItem.state.isPresent"
                    v-bind="disabledItem.bindings.content"
                    class="accordion-demo__content"
                >
                    This content cannot be opened because the item is disabled.
                </div>
            </div>
        </div>

        <div class="accordion-demo__controls">
            <button type="button" @click="overviewItem.actions.toggle()">Toggle overview with action</button>
        </div>

        <div class="accordion-demo__state">
            <!-- [!code highlight:3] -->
            <span>
                value: <strong>{{ JSON.stringify(accordion.state.value) }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isExpanded: <strong>{{ overviewItem.state.isExpanded }}</strong>
            </span>

            <!-- [!code highlight:3] -->
            <span>
                isDisabled: <strong>{{ disabledItem.state.isDisabled }}</strong>
            </span>
        </div>
    </div>
</template>

<style src="./style.css" scoped />
