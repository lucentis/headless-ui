<script setup lang="ts">
import { ref } from 'vue'
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@lucentis/headless-ui'

const controlledOpen = ref(false)

function handleUncontrolledOpenChange(value: boolean) {
    console.log('Uncontrolled open change:', value)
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
    <main>
        <h1>Collapsible playground</h1>

        <section>
            <h2>Controlled state</h2>

            <button type="button" @click="controlledOpen = true">Open from parent</button>

            <button type="button" @click="controlledOpen = false">Close from parent</button>

            <Collapsible :open="controlledOpen" :on-open-change="(value) => (controlledOpen = value)">
                <CollapsibleTrigger> Toggle controlled content </CollapsibleTrigger>

                <CollapsibleContent>
                    <p>This content is controlled by the parent.</p>
                </CollapsibleContent>
            </Collapsible>

            <p>Open: {{ controlledOpen }}</p>
        </section>

        <section>
            <h2>Uncontrolled state</h2>

            <Collapsible :default-open="true" :on-open-change="handleUncontrolledOpenChange" v-slot="{ state }">
                <CollapsibleTrigger> Toggle uncontrolled content </CollapsibleTrigger>

                <CollapsibleContent>
                    <p>This content is managed internally.</p>
                </CollapsibleContent>

                <p>Open: {{ state.isOpen }}</p>
            </Collapsible>
        </section>

        <section>
            <h2>User click handler</h2>

            <Collapsible>
                <CollapsibleTrigger @click="blockToggle">preventDefault in a handler</CollapsibleTrigger>

                <CollapsibleContent>
                    <p>Never shown: preventDefault blocks the toggle.</p>
                </CollapsibleContent>
            </Collapsible>

            <Collapsible>
                <CollapsibleTrigger @click.prevent="record('.prevent modifier')">
                    .prevent modifier
                </CollapsibleTrigger>

                <CollapsibleContent>
                    <p>Never shown: the .prevent modifier blocks the toggle.</p>
                </CollapsibleContent>
            </Collapsible>

            <Collapsible>
                <CollapsibleTrigger @click="logOnly" @click.prevent="record('second listener: .prevent')">
                    Two listeners, the second prevents
                </CollapsibleTrigger>

                <CollapsibleContent>
                    <p>Never shown: both listeners run, the toggle is blocked.</p>
                </CollapsibleContent>
            </Collapsible>

            <Collapsible>
                <CollapsibleTrigger @click="logOnly">No preventDefault</CollapsibleTrigger>

                <CollapsibleContent>
                    <p>The handler runs first, then the toggle.</p>
                </CollapsibleContent>
            </Collapsible>

            <Collapsible disabled>
                <CollapsibleTrigger @click="logOnly">Disabled, with a handler</CollapsibleTrigger>

                <CollapsibleContent>
                    <p>Never shown: the collapsible is disabled, the handler still runs.</p>
                </CollapsibleContent>
            </Collapsible>

            <button type="button" @click="clickLog = []">Clear log</button>

            <ul>
                <li v-for="(entry, index) in clickLog" :key="index">{{ entry }}</li>
            </ul>
        </section>
    </main>
</template>

<style scoped>
main {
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
</style>
