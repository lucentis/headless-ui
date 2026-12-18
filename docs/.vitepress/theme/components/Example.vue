<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { codeToHtml } from 'shiki'
import { transformerNotationHighlight } from '@shikijs/transformers'

type Tab = 'preview' | 'vue' | 'css'
type VueLanguage = 'typescript' | 'javascript'

const props = withDefaults(
    defineProps<{
        typescript: string
        javascript?: string
        css?: string
        defaultTab?: Tab
        codeLabel?: string
    }>(),
    {
        defaultTab: 'preview',
        codeLabel: 'Vue',
    },
)

const activeTab = ref<Tab>(props.defaultTab)
const vueLanguage = ref<VueLanguage>('typescript')
const highlightedCode = ref('')

const currentCode = computed(() => {
    if (activeTab.value === 'css' && props.css) return props.css

    if (vueLanguage.value === 'javascript' && props.javascript) {
        return props.javascript
    }

    return props.typescript
})

const currentLanguage = computed(() => (activeTab.value === 'css' ? 'css' : 'vue'))

watch(
    [currentCode, currentLanguage],
    async ([source, language]) => {
        highlightedCode.value = await codeToHtml(source, {
            lang: language,
            theme: 'github-light',
            transformers: [
                transformerNotationHighlight({
                    matchAlgorithm: 'v3',
                }),
            ],
        })
    },
    { immediate: true },
)

async function copyCode() {
    const cleanCode = currentCode.value
        .replace(/[ \t]*\/\/\s*\[!code highlight(?::[^\]]+)?\]/g, '')
        .replace(/[ \t]*<!--\s*\[!code highlight(?::[^\]]+)?\]\s*-->/g, '')

    await navigator.clipboard.writeText(cleanCode)
}
</script>

<template>
    <div class="example">
        <div class="example-header">
            <div class="example-tabs" role="tablist" aria-label="Example views">
                <button
                    type="button"
                    class="example-tab"
                    :class="{ 'is-active': activeTab === 'preview' }"
                    role="tab"
                    :aria-selected="activeTab === 'preview'"
                    @click="activeTab = 'preview'"
                >
                    Preview
                </button>

                <button
                    type="button"
                    class="example-tab"
                    :class="{ 'is-active': activeTab === 'vue' }"
                    role="tab"
                    :aria-selected="activeTab === 'vue'"
                    @click="activeTab = 'vue'"
                >
                    {{ codeLabel }}
                </button>

                <button
                    v-if="css"
                    type="button"
                    class="example-tab"
                    :class="{ 'is-active': activeTab === 'css' }"
                    role="tab"
                    :aria-selected="activeTab === 'css'"
                    @click="activeTab = 'css'"
                >
                    CSS
                </button>
            </div>

            <div class="example-actions">
                <div v-if="activeTab === 'vue' && javascript" class="example-language">
                    <button
                        type="button"
                        :class="{ 'is-active': vueLanguage === 'typescript' }"
                        @click="vueLanguage = 'typescript'"
                    >
                        TS
                    </button>

                    <button
                        type="button"
                        :class="{ 'is-active': vueLanguage === 'javascript' }"
                        @click="vueLanguage = 'javascript'"
                    >
                        JS
                    </button>
                </div>

                <button v-if="activeTab !== 'preview'" type="button" class="example-copy" @click="copyCode">
                    <span class="copy-label">Copy</span>
                </button>
            </div>
        </div>

        <div v-if="activeTab === 'preview'" class="example-preview">
            <slot name="preview" />
        </div>

        <div v-else class="example-code">
            <div v-html="highlightedCode" />
        </div>
    </div>
</template>

<style scoped>
.example {
    overflow: hidden;
    margin: 24px 0;
    border: 1px solid var(--vp-c-divider);
    border-radius: 12px;
    background: var(--vp-c-bg);
}

.example-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: 48px;
    padding: 0 12px;
    border-bottom: 1px solid var(--vp-c-divider);
    background: var(--vp-c-bg-alt);
}

.example-tabs,
.example-actions,
.example-language {
    display: flex;
    align-items: center;
    gap: 4px;
}

.example-tab,
.example-language button,
.example-copy {
    border: 0;
    border-radius: 6px;
    background: transparent;
    color: var(--vp-c-text-2);
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition:
        color 0.15s ease,
        background 0.15s ease;
}

.example-tab {
    padding: 7px 11px;
}

.example-tab:hover,
.example-language button:hover,
.example-copy:hover {
    color: var(--vp-c-text-1);
}

.example-tab.is-active {
    background: var(--vp-c-bg);
    color: var(--vp-c-brand-1);
    box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.example-language {
    padding-right: 8px;
    border-right: 1px solid var(--vp-c-divider);
}

.example-language button {
    padding: 5px 7px;
    font-size: 12px;
}

.example-language button.is-active {
    background: var(--vp-c-brand-soft);
    color: var(--vp-c-brand-1);
}

.example-copy {
    padding: 6px 9px;
}

.example-preview {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 150px;
    padding: 32px 24px;
}

.example-code {
    overflow-x: auto;
    background: var(--vp-code-block-bg);
}

.example-code :deep(pre) {
    width: max-content;
    min-width: 100%;
    box-sizing: border-box;
    margin: 0;
    padding: 20px 24px;
    background: transparent !important;
    font-size: 13px;
    line-height: 1.7;
}

.example-code :deep(code) {
    display: block;
    width: max-content;
    min-width: 100%;
    font-family: var(--vp-font-family-mono);
}

.example-code :deep(.line.highlighted) {
    display: inline-block;
    box-sizing: border-box;
    min-width: 100%;
    margin: 0 -24px;
    padding: 0 24px;
    background: var(--vp-code-line-highlight-color);
}

@media (max-width: 640px) {
    .example-header {
        padding: 0 8px;
    }

    .example-tab {
        padding: 7px 8px;
    }

    .example-preview {
        padding: 24px 16px;
    }

    .example-code :deep(pre) {
        padding: 16px;
    }

    .example-code :deep(.line.highlighted) {
        margin: 0 -16px;
        padding: 0 16px;
    }
}
</style>
