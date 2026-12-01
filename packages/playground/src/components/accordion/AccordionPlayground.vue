<script setup lang="ts">
import { ref } from 'vue'
import { Accordion, AccordionItem, AccordionItemTrigger, AccordionItemContent } from '@lucentis/headless-ui'
import ConfigProvider from '../utils/ConfigProvider.vue'

// a model is typed string | string[] whatever the accordion type, until values are generic
const controlledSingle = ref<string | string[]>('item-2')
const controlledMultiple = ref<string | string[]>(['item-1', 'item-3'])

function logChange(label: string, value: string | string[]) {
    console.log(label, value)
}

const clickLog = ref<string[]>([])

function record(label: string) {
    clickLog.value = [label, ...clickLog.value].slice(0, 8)
}

function blockToggle(event: MouseEvent) {
    record('handler: preventDefault called')
    event.preventDefault()
}

function logOnly() {
    record('handler: no preventDefault')
}
</script>

<template>
    <main class="playground">
        <h1>Accordion playground</h1>

        <!-- Single uncontrolled -->
        <section>
            <h2>Single — uncontrolled</h2>

            <Accordion type="single" default-value="item-1">
                <AccordionItem value="item-1">
                    <AccordionItemTrigger>First item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>First item content.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                    <AccordionItemTrigger>Second item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Second item content.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-3">
                    <AccordionItemTrigger>Third item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Third item content.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>
        </section>

        <!-- Multiple uncontrolled -->
        <section>
            <h2>Multiple — uncontrolled</h2>

            <Accordion type="multiple" :default-value="['item-1', 'item-3']">
                <AccordionItem value="item-1">
                    <AccordionItemTrigger>First item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>First item content.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                    <AccordionItemTrigger>Second item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Second item content.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-3">
                    <AccordionItemTrigger>Third item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Third item content.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>
        </section>

        <!-- Single controlled -->
        <section>
            <h2>Single — controlled</h2>

            <div class="controls">
                <button type="button" @click="controlledSingle = 'item-1'">Open first</button>

                <button type="button" @click="controlledSingle = 'item-2'">Open second</button>

                <button type="button" @click="controlledSingle = ''">Close all</button>
            </div>

            <Accordion
                v-model="controlledSingle"
                type="single"
                @update:model-value="logChange('Controlled single:', $event)"
            >
                <AccordionItem value="item-1">
                    <AccordionItemTrigger>First item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>First item content.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                    <AccordionItemTrigger>Second item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Second item content.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>

            <p>Current value: {{ controlledSingle || '(empty)' }}</p>
        </section>

        <!-- Multiple controlled -->
        <section>
            <h2>Multiple — controlled</h2>

            <div class="controls">
                <button type="button" @click="controlledMultiple = ['item-1', 'item-2', 'item-3']">Open all</button>

                <button type="button" @click="controlledMultiple = []">Close all</button>
            </div>

            <Accordion
                v-model="controlledMultiple"
                type="multiple"
                @update:model-value="logChange('Controlled multiple:', $event)"
            >
                <AccordionItem value="item-1">
                    <AccordionItemTrigger>First item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>First item content.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                    <AccordionItemTrigger>Second item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Second item content.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-3">
                    <AccordionItemTrigger>Third item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Third item content.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>

            <p>Current value: {{ controlledMultiple }}</p>
        </section>

        <!-- Disabled accordion -->
        <section>
            <h2>Disabled accordion</h2>

            <Accordion type="single" default-value="item-1" disabled>
                <AccordionItem value="item-1">
                    <AccordionItemTrigger>First item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>This item cannot be toggled.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                    <AccordionItemTrigger>Second item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>This item cannot be toggled either.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>
        </section>

        <!-- Disabled item -->
        <section>
            <h2>Disabled item</h2>

            <Accordion type="multiple">
                <AccordionItem value="item-1">
                    <AccordionItemTrigger>Enabled item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>This item can be toggled.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-2" disabled>
                    <AccordionItemTrigger>Disabled item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>This item cannot be toggled.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-3">
                    <AccordionItemTrigger>Another enabled item</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>This item can also be toggled.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>
        </section>

        <!-- User click handler -->
        <section>
            <h2>User click handler</h2>

            <Accordion type="multiple">
                <AccordionItem value="item-1">
                    <AccordionItemTrigger @click="blockToggle">preventDefault in a handler</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Never shown: preventDefault blocks the toggle.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                    <AccordionItemTrigger @click.prevent="record('.prevent modifier')">
                        .prevent modifier
                    </AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Never shown: the .prevent modifier blocks the toggle.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-3">
                    <AccordionItemTrigger @click="logOnly" @click.prevent="record('second listener: .prevent')">
                        Two listeners, the second prevents
                    </AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Never shown: both listeners run, the toggle is blocked.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-4">
                    <AccordionItemTrigger @click="logOnly">No preventDefault</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>The handler runs first, then the toggle.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-5" disabled>
                    <AccordionItemTrigger @click="logOnly">Disabled item, with a handler</AccordionItemTrigger>
                    <AccordionItemContent>
                        <p>Never shown: the item is disabled, the handler still runs.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>

            <button type="button" @click="clickLog = []">Clear log</button>

            <ul>
                <li v-for="(entry, index) in clickLog" :key="index">{{ entry }}</li>
            </ul>
        </section>

        <!-- Headings -->
        <section>
            <h2>With headings</h2>

            <p>The consumer wraps each trigger in a heading of the level that fits the page.</p>

            <Accordion type="single" default-value="item-1">
                <AccordionItem value="item-1">
                    <h3>
                        <AccordionItemTrigger>First item</AccordionItemTrigger>
                    </h3>
                    <AccordionItemContent>
                        <p>First item content.</p>
                    </AccordionItemContent>
                </AccordionItem>

                <AccordionItem value="item-2">
                    <h3>
                        <AccordionItemTrigger>Second item</AccordionItemTrigger>
                    </h3>
                    <AccordionItemContent>
                        <p>Second item content.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>
        </section>

        <!-- Exit animation -->
        <section>
            <h2>Exit animation</h2>

            <p>animationDuration is 300 ms: the content stays mounted while the exit animation plays.</p>

            <ConfigProvider :config="{ animationDuration: 300 }">
                <Accordion type="single" default-value="item-1">
                    <AccordionItem value="item-1">
                        <h3>
                            <AccordionItemTrigger>First item</AccordionItemTrigger>
                        </h3>
                        <AccordionItemContent class="animated-content">
                            <p>First item content.</p>
                        </AccordionItemContent>
                    </AccordionItem>

                    <AccordionItem value="item-2">
                        <h3>
                            <AccordionItemTrigger>Second item</AccordionItemTrigger>
                        </h3>
                        <AccordionItemContent class="animated-content">
                            <p>Second item content.</p>
                        </AccordionItemContent>
                    </AccordionItem>
                </Accordion>
            </ConfigProvider>
        </section>

        <!-- Custom attributes -->
        <section>
            <h2>Custom attributes</h2>

            <Accordion type="single" class="custom-accordion">
                <AccordionItem value="item-1" class="custom-item">
                    <AccordionItemTrigger
                        class="custom-trigger"
                        aria-label="Toggle custom content"
                        data-testid="custom-trigger"
                    >
                        Custom trigger
                    </AccordionItemTrigger>

                    <AccordionItemContent class="custom-content">
                        <p>Custom content with additional attributes.</p>
                    </AccordionItemContent>
                </AccordionItem>
            </Accordion>
        </section>
    </main>
</template>

<style scoped>
.playground {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding: 32px;
}

section {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

h1 {
    font-size: 24px;
}

h2 {
    font-size: 16px;
}

h3 {
    margin: 0;
    font-size: inherit;
}

.animated-content[data-state='open'] {
    animation: slide-in 300ms ease-out;
}

.animated-content[data-state='closed'] {
    animation: slide-out 300ms ease-in forwards;
}

@keyframes slide-in {
    from {
        opacity: 0;
        transform: translateY(-8px);
    }
    to {
        opacity: 1;
        transform: translateY(0);
    }
}

@keyframes slide-out {
    from {
        opacity: 1;
        transform: translateY(0);
    }
    to {
        opacity: 0;
        transform: translateY(-8px);
    }
}

.controls {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.custom-item {
    border: 1px solid #888;
    border-radius: 6px;
}

.custom-trigger {
    padding: 12px;
}

.custom-content {
    padding: 12px;
}
</style>
