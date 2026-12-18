import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'

export default defineConfig({
    lang: 'en-US',
    title: 'Lucentis Headless UI',
    description: 'Composable APIs and accessible Vue components for building user interfaces.',

    // Keep the documentation light-only.
    appearance: false,
    cleanUrls: true,

    vite: {
        resolve: {
            alias: {
                '@lucentis/headless-ui-core': fileURLToPath(
                    new URL('../../packages/core/src/index.ts', import.meta.url),
                ),
                '@lucentis/headless-ui': fileURLToPath(
                    new URL('../../packages/components/src/index.ts', import.meta.url),
                ),
            },
        },
    },

    themeConfig: {
        siteTitle: 'Lucentis Headless UI',

        nav: [
            { text: 'Getting Started', link: '/getting-started/introduction' },
            { text: 'Core', link: '/core/' },

            // Uncomment when the documentation pages are available.
            // { text: 'Components', link: '/components/' },
            // { text: 'Guides', link: '/guides/' },
            // { text: 'Changelog', link: '/changelog' },
        ],

        sidebar: {
            '/getting-started/': [
                {
                    text: 'Getting Started',
                    items: [
                        { text: 'Introduction', link: '/getting-started/introduction' },
                        { text: 'Installation', link: '/getting-started/installation' },
                        { text: 'Quick Start', link: '/getting-started/quick-start' },
                        { text: 'Concepts', link: '/getting-started/concepts' },
                    ],
                },
            ],

            '/core/': [
                {
                    text: 'Core',
                    items: [
                        { text: 'Overview', link: '/core/' },
                        { text: 'Configuration', link: '/core/configuration' },
                    ],
                },
                {
                    text: 'Composable APIs',
                    collapsed: false,
                    items: [
                        { text: 'Button', link: '/core/composables/button' },
                        { text: 'Separator', link: '/core/composables/separator' },
                        { text: 'Alert', link: '/core/composables/alert' },
                        { text: 'Collapsible', link: '/core/composables/collapsible' },
                        { text: 'Accordion', link: '/core/composables/accordion' },
                        { text: 'Tabs', link: '/core/composables/tabs' },
                        { text: 'Dialog', link: '/core/composables/dialog' },
                        { text: 'Tooltip', link: '/core/composables/tooltip' },
                        { text: 'Popover', link: '/core/composables/popover' },
                        { text: 'Menu', link: '/core/composables/menu' },
                        { text: 'Listbox', link: '/core/composables/listbox' },
                        { text: 'Select', link: '/core/composables/select' },
                    ],
                },
                {
                    text: 'Utilities',
                    items: [
                        { text: 'Overview', link: '/core/utilities/' },
                        { text: 'State', link: '/core/utilities/state' },
                        { text: 'Interactions', link: '/core/utilities/interaction' },
                        { text: 'Accessibility', link: '/core/utilities/accessibility' },
                    ],
                },
            ],

            // Uncomment when the Components documentation is available.
            /*
            '/components/': [
                {
                    text: 'Components',
                    items: [
                        { text: 'Overview', link: '/components/' },
                        { text: 'Button', link: '/components/button' },
                        { text: 'Separator', link: '/components/separator' },
                        { text: 'Alert', link: '/components/alert' },
                        { text: 'Collapsible', link: '/components/collapsible' },
                        { text: 'Accordion', link: '/components/accordion' },
                        { text: 'Dialog', link: '/components/dialog' },
                        { text: 'Popover', link: '/components/popover' },
                        { text: 'Tooltip', link: '/components/tooltip' },
                    ],
                },
            ],
            */

            // Uncomment when the Guides documentation is available.
            /*
            '/guides/': [
                {
                    text: 'Guides',
                    items: [
                        { text: 'Overview', link: '/guides/' },
                        {
                            text: 'Building Custom Components',
                            link: '/guides/building-custom-components',
                        },
                        { text: 'Controlled State', link: '/guides/controlled-state' },
                        { text: 'Composition', link: '/guides/composition' },
                        { text: 'Accessibility', link: '/guides/accessibility' },
                    ],
                },
            ],
            */
        },

        outline: {
            level: [2, 3],
            label: 'On this page',
        },

        docFooter: {
            prev: 'Previous page',
            next: 'Next page',
        },

        search: {
            provider: 'local',
        },

        socialLinks: [
            {
                icon: 'github',
                link: 'https://github.com/lucentis/headless-ui',
            },
        ],
    },
})
