<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { usePresence } from '@lucentis/headless-ui-core'

import './style.css'

function createTask(id: number, title: string, description: string) {
    const isActive = ref(true)
    // [!code highlight:1]
    const isPresent = usePresence(isActive, 1000)

    return reactive({
        id,
        title,
        description,
        isActive,
        isPresent,
    })
}

const tasks = ref([
    createTask(1, 'Review pull request', 'Check the latest changes'),
    createTask(2, 'Update documentation', 'Add the new utility examples'),
    createTask(3, 'Run unit tests', 'Make sure everything passes'),
])

const activeCount = computed(() => tasks.value.filter((task) => task.isActive).length)
const presentCount = computed(() => tasks.value.filter((task) => task.isPresent).length)

const allActive = computed(() => activeCount.value === tasks.value.length)

function restoreTasks() {
    for (const task of tasks.value) {
        task.isActive = true
    }
}
</script>

<template>
    <div class="presence-example">
        <div class="task-list-header">
            <div class="task-list-heading">
                <h3>Tasks</h3>
                <p>Remove a task to see its exit transition.</p>
            </div>

            <button type="button" class="restore-button" :disabled="allActive" @click="restoreTasks">
                Restore all
            </button>
        </div>

        <div class="task-list">
            <template v-for="task in tasks" :key="task.id">
                <!-- [!code highlight:1] -->
                <div v-if="task.isPresent" class="task-item" :class="{ 'is-active': task.isActive }">
                    <div class="task-content">
                        <strong>{{ task.title }}</strong>
                        <span>{{ task.description }}</span>
                    </div>

                    <button
                        type="button"
                        class="remove-button"
                        :disabled="!task.isActive"
                        @click="task.isActive = false"
                    >
                        Remove
                    </button>
                </div>
            </template>
        </div>

        <div class="presence-summary">
            <span>
                Active: <strong>{{ activeCount }}</strong>
            </span>

            <span>
                Mounted: <strong>{{ presentCount }}</strong>
            </span>
        </div>
    </div>
</template>
