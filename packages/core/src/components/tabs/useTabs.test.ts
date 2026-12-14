import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { defineComponent, nextTick, ref, computed } from 'vue'
import { mount } from '@vue/test-utils'
import { useTabs } from './useTabs'
import { useTabsTrigger } from './useTabsTrigger'
import { useTabsPanel } from './useTabsPanel'
import { provideTabsContext, useTabsContext } from './TabsContext'
import { TabsInternalKey } from '../../keys/internal-keys'

function createTabsHost(props: Parameters<typeof useTabs>[0] = {}) {
    let exposed: ReturnType<typeof useTabs>

    const Host = defineComponent({
        setup() {
            exposed = useTabs(props)
        },
        template: '<div />',
    })

    mount(Host)
    return {
        get state() {
            return exposed.state
        },
        get actions() {
            return exposed.actions
        },
        get api() {
            return exposed
        },
    }
}

function createTriggerHost(
    tabsProps: Parameters<typeof useTabs>[0] = {},
    triggerProps: Parameters<typeof useTabsTrigger>[0],
) {
    let exposedTabs: ReturnType<typeof useTabs>
    let exposedTrigger: ReturnType<typeof useTabsTrigger>

    const Host = defineComponent({
        setup() {
            exposedTabs = useTabs(tabsProps)
            exposedTrigger = useTabsTrigger(triggerProps, exposedTabs)
        },
        template: '<div />',
    })

    mount(Host)
    return {
        get tabs() {
            return exposedTabs
        },
        get state() {
            return exposedTrigger.state
        },
        get actions() {
            return exposedTrigger.actions
        },
        get bindings() {
            return exposedTrigger.bindings
        },
    }
}

function createPanelHost(
    tabsProps: Parameters<typeof useTabs>[0] = {},
    panelProps: Parameters<typeof useTabsPanel>[0],
) {
    let exposedTabs: ReturnType<typeof useTabs>
    let exposedPanel: ReturnType<typeof useTabsPanel>

    const Host = defineComponent({
        setup() {
            exposedTabs = useTabs(tabsProps)
            exposedPanel = useTabsPanel(panelProps, exposedTabs)
        },
        template: '<div />',
    })

    mount(Host)
    return {
        get tabs() {
            return exposedTabs
        },
        get state() {
            return exposedPanel.state
        },
        get bindings() {
            return exposedPanel.bindings
        },
    }
}

function registerTab(api: ReturnType<typeof useTabs>, value: string, disabled = false) {
    api[TabsInternalKey].linkTrigger({
        value,
        disabled: computed(() => disabled),
        triggerRef: ref<HTMLElement | null>(null),
    })
}

describe('useTabs', () => {
    describe('state', () => {
        it('value defaults to empty string', () => {
            const { state } = createTabsHost()
            expect(state.value).toBe('')
        })

        it('value respects defaultValue', () => {
            const { state } = createTabsHost({ defaultValue: 'tab-1' })
            expect(state.value).toBe('tab-1')
        })

        it('orientation defaults to horizontal', () => {
            const { state } = createTabsHost()
            expect(state.orientation).toBe('horizontal')
        })

        it('activation defaults to automatic', () => {
            const { state } = createTabsHost()
            expect(state.activation).toBe('automatic')
        })

        it('isDisabled defaults to false', () => {
            const { state } = createTabsHost()
            expect(state.isDisabled).toBe(false)
        })

        it('reflects controlled value', async () => {
            const value = ref('tab-1')
            const { state } = createTabsHost({ value })
            expect(state.value).toBe('tab-1')
            value.value = 'tab-2'
            await nextTick()
            expect(state.value).toBe('tab-2')
        })
    })

    describe('actions', () => {
        it('select updates value', async () => {
            const { state, actions, api } = createTabsHost()
            registerTab(api, 'tab-1')
            actions.select('tab-1')
            await nextTick()
            expect(state.value).toBe('tab-1')
        })

        it('select does nothing when disabled', async () => {
            const { state, actions, api } = createTabsHost({ disabled: true })
            registerTab(api, 'tab-1')
            actions.select('tab-1')
            await nextTick()
            expect(state.value).toBe('')
        })

        it('select calls onValueChange', () => {
            const onValueChange = vi.fn()
            const { actions, api } = createTabsHost({ onValueChange })
            registerTab(api, 'tab-1')
            actions.select('tab-1')
            expect(onValueChange).toHaveBeenCalledWith('tab-1')
        })

        it('isSelected returns true for selected tab', () => {
            const { actions } = createTabsHost({ defaultValue: 'tab-1' })
            expect(actions.isSelected('tab-1')).toBe(true)
        })

        it('isSelected returns false for unselected tab', () => {
            const { actions } = createTabsHost({ defaultValue: 'tab-1' })
            expect(actions.isSelected('tab-2')).toBe(false)
        })

        it('highlight updates highlightValue', async () => {
            const { tabs } = createTriggerHost({ activation: 'automatic' }, { value: 'tab-1' })
            tabs.actions.highlight('tab-1')
            await nextTick()
            expect(tabs.state.highlightValue).toBe('tab-1')
        })

        it('highlight also selects in automatic mode', async () => {
            const { tabs } = createTriggerHost({ activation: 'automatic' }, { value: 'tab-1' })
            tabs.actions.highlight('tab-1')
            await nextTick()
            expect(tabs.state.value).toBe('tab-1')
        })

        it('highlight does not select in manual mode', async () => {
            const { state, actions } = createTabsHost({ activation: 'manual' })
            actions.highlight('tab-1')
            await nextTick()
            expect(state.value).toBe('')
        })

        it('does not mutate state in controlled mode', async () => {
            const value = ref('tab-1')
            const { actions, api } = createTabsHost({ value })
            registerTab(api, 'tab-1')
            actions.select('tab-2')
            await nextTick()
            expect(actions.isSelected('tab-1')).toBe(true)
        })
    })

    describe('tab stop', () => {
        function isTabStop(api: ReturnType<typeof useTabs>, value: string) {
            return api[TabsInternalKey].isTabStop(value)
        }

        it('is the first enabled tab when nothing is selected', () => {
            const { api } = createTabsHost()
            registerTab(api, 'tab-1')
            registerTab(api, 'tab-2')

            expect(isTabStop(api, 'tab-1')).toBe(true)
            expect(isTabStop(api, 'tab-2')).toBe(false)
        })

        it('skips disabled tabs when nothing is selected', () => {
            const { api } = createTabsHost()
            registerTab(api, 'tab-1', true)
            registerTab(api, 'tab-2')

            expect(isTabStop(api, 'tab-1')).toBe(false)
            expect(isTabStop(api, 'tab-2')).toBe(true)
        })

        it('is the selected tab', () => {
            const { api } = createTabsHost({ defaultValue: 'tab-2' })
            registerTab(api, 'tab-1')
            registerTab(api, 'tab-2')

            expect(isTabStop(api, 'tab-1')).toBe(false)
            expect(isTabStop(api, 'tab-2')).toBe(true)
        })

        it('falls back to the first enabled tab when the selected value has no trigger', () => {
            const { api } = createTabsHost({ defaultValue: 'unknown' })
            registerTab(api, 'tab-1')
            registerTab(api, 'tab-2')

            expect(isTabStop(api, 'tab-1')).toBe(true)
        })

        it('trusts the selected value before any trigger is registered', () => {
            const { api } = createTabsHost({ defaultValue: 'tab-2' })

            expect(isTabStop(api, 'tab-2')).toBe(true)
            expect(isTabStop(api, 'tab-1')).toBe(false)
        })

        describe('when the value changes from outside', () => {
            function registerWithElement(api: ReturnType<typeof useTabs>, value: string) {
                const element = document.createElement('button')
                const focus = vi.spyOn(element, 'focus')
                api[TabsInternalKey].linkTrigger({
                    value,
                    disabled: computed(() => false),
                    triggerRef: ref<HTMLElement | null>(element),
                })
                return focus
            }

            async function settle() {
                await nextTick()
                await nextTick()
            }

            it('moves the tab stop with a controlled value', async () => {
                const value = ref('tab-1')
                const { api } = createTabsHost({ value, onValueChange: vi.fn() })
                registerTab(api, 'tab-1')
                registerTab(api, 'tab-2')
                registerTab(api, 'tab-3')

                value.value = 'tab-3'
                await settle()

                expect(isTabStop(api, 'tab-3')).toBe(true)
                expect(isTabStop(api, 'tab-1')).toBe(false)
                expect(api.state.highlightValue).toBe('tab-3')
            })

            it('moves the tab stop with select', async () => {
                const { api, actions } = createTabsHost({ defaultValue: 'tab-1' })
                registerTab(api, 'tab-1')
                registerTab(api, 'tab-2')

                actions.select('tab-2')
                await settle()

                expect(isTabStop(api, 'tab-2')).toBe(true)
            })

            it('moves the focus when the user navigates back to the selected tab in manual mode', async () => {
                const { api, actions } = createTabsHost({ defaultValue: 'tab-1', activation: 'manual' })
                const focus = registerWithElement(api, 'tab-1')
                registerTab(api, 'tab-2')

                actions.highlight('tab-2')
                await settle()
                actions.highlight('tab-1')
                await settle()

                expect(focus).toHaveBeenCalledTimes(1)
            })

            it('does not warn when the value changes from outside while the tabs are disabled', async () => {
                const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
                const value = ref('tab-1')
                const { api } = createTabsHost({ value, onValueChange: vi.fn(), disabled: true })
                registerTab(api, 'tab-1')
                registerTab(api, 'tab-2')

                value.value = 'tab-2'
                await settle()

                expect(warnSpy).not.toHaveBeenCalled()
                warnSpy.mockRestore()
            })

            it('does not select again', async () => {
                const value = ref('tab-1')
                const onValueChange = vi.fn()
                const { api } = createTabsHost({ value, onValueChange })
                registerTab(api, 'tab-1')
                registerTab(api, 'tab-2')

                value.value = 'tab-2'
                await settle()

                expect(onValueChange).not.toHaveBeenCalled()
            })

            it('starts the keyboard navigation from the new tab', async () => {
                const value = ref('tab-1')
                const { api, actions } = createTabsHost({ value, onValueChange: vi.fn(), activation: 'manual' })
                registerTab(api, 'tab-1')
                registerTab(api, 'tab-2')
                registerTab(api, 'tab-3')

                value.value = 'tab-3'
                await settle()
                actions.highlightPrev()

                expect(api.state.highlightValue).toBe('tab-2')
            })

            it('falls back to the first enabled tab when the value becomes empty', async () => {
                const value = ref('tab-2')
                const { api } = createTabsHost({ value, onValueChange: vi.fn() })
                registerTab(api, 'tab-1')
                registerTab(api, 'tab-2')

                value.value = ''
                await settle()

                expect(api.state.highlightValue).toBeNull()
                expect(isTabStop(api, 'tab-1')).toBe(true)
            })

            it('still focuses a tab highlighted by the user', async () => {
                const { api, actions } = createTabsHost({ defaultValue: 'tab-1' })
                registerTab(api, 'tab-1')
                const focus = registerWithElement(api, 'tab-2')

                actions.highlight('tab-2')
                await settle()

                expect(focus).toHaveBeenCalledTimes(1)
            })
        })
    })

    describe('bindings.list', () => {
        it('data-orientation defaults to horizontal', () => {
            const { api } = createTabsHost()
            expect(api.bindings.list['data-orientation']).toBe('horizontal')
        })

        it('data-orientation reflects orientation prop', () => {
            const { api } = createTabsHost({ orientation: 'vertical' })
            expect(api.bindings.list['data-orientation']).toBe('vertical')
        })

        it('selects the highlighted tab on Enter in manual mode', async () => {
            const { state, actions, api } = createTabsHost({ activation: 'manual' })
            registerTab(api, 'tab-1')
            actions.highlight('tab-1')
            await nextTick()

            const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
            api.bindings.list.onKeydown(event)
            await nextTick()

            expect(event.defaultPrevented).toBe(true)
            expect(state.value).toBe('tab-1')
        })

        it('selects the highlighted tab on Space in manual mode', async () => {
            const { state, actions, api } = createTabsHost({ activation: 'manual' })
            registerTab(api, 'tab-1')
            actions.highlight('tab-1')
            await nextTick()

            const event = new KeyboardEvent('keydown', { key: ' ', cancelable: true })
            api.bindings.list.onKeydown(event)
            await nextTick()

            expect(event.defaultPrevented).toBe(true)
            expect(state.value).toBe('tab-1')
        })

        it('does not select a disabled highlighted tab on Enter in manual mode', async () => {
            const { state, actions, api } = createTabsHost({ activation: 'manual' })
            registerTab(api, 'tab-1', true)
            actions.highlight('tab-1')
            await nextTick()

            const event = new KeyboardEvent('keydown', { key: 'Enter', cancelable: true })
            api.bindings.list.onKeydown(event)
            await nextTick()

            expect(event.defaultPrevented).toBe(true)
            expect(state.value).toBe('')
        })
    })
})

describe('useTabsTrigger', () => {
    describe('state', () => {
        it('isSelected reflects tabs state', async () => {
            const { state, tabs } = createTriggerHost({}, { value: 'tab-1' })
            expect(state.isSelected).toBe(false)
            tabs.actions.select('tab-1')
            await nextTick()
            expect(state.isSelected).toBe(true)
        })

        it('isDisabled is true when tabs is disabled', () => {
            const { state } = createTriggerHost({ disabled: true }, { value: 'tab-1' })
            expect(state.isDisabled).toBe(true)
        })

        it('isDisabled is true when trigger is disabled', () => {
            const { state } = createTriggerHost({}, { value: 'tab-1', disabled: true })
            expect(state.isDisabled).toBe(true)
        })
    })

    describe('bindings.trigger', () => {
        it('role is tab', () => {
            const { bindings } = createTriggerHost({}, { value: 'tab-1' })
            expect(bindings.trigger.role).toBe('tab')
        })

        it('aria-selected reflects isSelected', async () => {
            const { bindings, tabs } = createTriggerHost({}, { value: 'tab-1' })
            expect(bindings.trigger['aria-selected']).toBe(false)
            tabs.actions.select('tab-1')
            await nextTick()
            expect(bindings.trigger['aria-selected']).toBe(true)
        })

        it('tabindex is 0 when highlighted', () => {
            const { bindings } = createTriggerHost({ defaultValue: 'tab-1' }, { value: 'tab-1' })
            expect(bindings.trigger.tabindex).toBe(0)
        })

        it('tabindex is 0 on the first enabled trigger when nothing is selected', () => {
            const { bindings } = createTriggerHost({}, { value: 'tab-1' })
            expect(bindings.trigger.tabindex).toBe(0)
        })

        it('data-state is active when selected', () => {
            const { bindings } = createTriggerHost({ defaultValue: 'tab-1' }, { value: 'tab-1' })
            expect(bindings.trigger['data-state']).toBe('active')
        })

        it('data-state is inactive when not selected', () => {
            const { bindings } = createTriggerHost({}, { value: 'tab-1' })
            expect(bindings.trigger['data-state']).toBe('inactive')
        })

        it('onClick selects the tab', async () => {
            const { state, bindings } = createTriggerHost({}, { value: 'tab-1' })
            bindings.trigger.onClick()
            await nextTick()
            expect(state.isSelected).toBe(true)
        })

        it('onClick does nothing when disabled', async () => {
            const { state, bindings } = createTriggerHost({}, { value: 'tab-1', disabled: true })
            bindings.trigger.onClick()
            await nextTick()
            expect(state.isSelected).toBe(false)
        })

        it('data-orientation reflects tabs orientation', () => {
            const { bindings } = createTriggerHost({ orientation: 'vertical' }, { value: 'tab-1' })
            expect(bindings.trigger['data-orientation']).toBe('vertical')
        })

        it('tabindex is 0 when highlighted but not selected in manual mode', async () => {
            const { tabs, bindings } = createTriggerHost({ activation: 'manual' }, { value: 'tab-1' })

            tabs.actions.highlight('tab-1')
            await nextTick()

            expect(bindings.trigger.tabindex).toBe(0)
            expect(bindings.trigger['aria-selected']).toBe(false)
        })
    })
})

describe('useTabsPanel', () => {
    describe('state', () => {
        it('isSelected reflects tabs state', async () => {
            const { state, tabs } = createPanelHost({}, { value: 'tab-1' })
            registerTab(tabs, 'tab-1')
            expect(state.isSelected).toBe(false)
            tabs.actions.select('tab-1')
            await nextTick()
            expect(state.isSelected).toBe(true)
        })
    })

    describe('bindings.panel', () => {
        it('role is tabpanel', () => {
            const { bindings } = createPanelHost({}, { value: 'tab-1' })
            expect(bindings.panel.role).toBe('tabpanel')
        })

        it('tabindex is 0', () => {
            const { bindings } = createPanelHost({}, { value: 'tab-1' })
            expect(bindings.panel.tabindex).toBe(0)
        })

        it('data-state is active when selected', () => {
            const { bindings } = createPanelHost({ defaultValue: 'tab-1' }, { value: 'tab-1' })
            expect(bindings.panel['data-state']).toBe('active')
        })

        it('data-state is inactive when not selected', () => {
            const { bindings } = createPanelHost({}, { value: 'tab-1' })
            expect(bindings.panel['data-state']).toBe('inactive')
        })

        it('data-orientation reflects tabs orientation', () => {
            const { bindings } = createPanelHost({ orientation: 'vertical' }, { value: 'tab-1' })
            expect(bindings.panel['data-orientation']).toBe('vertical')
        })
    })

    describe('context', () => {
        it('useTabsContext throws outside provider', () => {
            const Host = defineComponent({
                setup() {
                    useTabsContext()
                },
                template: '<div />',
            })
            expect(() => mount(Host)).toThrow('[headless-ui] useTabsContext must be used within a Tabs')
        })

        it('useTabsContext returns api inside provider', () => {
            let innerApi: ReturnType<typeof useTabsContext> | undefined

            const Child = defineComponent({
                setup() {
                    innerApi = useTabsContext()
                },
                template: '<div />',
            })

            const Parent = defineComponent({
                components: { Child },
                setup() {
                    const api = useTabs()
                    provideTabsContext(api)
                },
                template: '<Child />',
            })

            mount(Parent)
            expect(innerApi).toBeDefined()
            expect(typeof innerApi!.state.value).toBe('string')
        })
    })
})

describe('warnings', () => {
    let warnSpy: ReturnType<typeof vi.spyOn>

    beforeEach(() => {
        warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    })

    afterEach(() => {
        warnSpy.mockRestore()
    })

    describe('useTabs select', () => {
        it('warns and does not select when the tabs is disabled', async () => {
            const onValueChange = vi.fn()
            const { state, actions, api } = createTabsHost({ disabled: true, onValueChange })
            registerTab(api, 'tab-1')
            actions.select('tab-1')
            await nextTick()
            expect(state.value).toBe('')
            expect(onValueChange).not.toHaveBeenCalled()
            expect(warnSpy).toHaveBeenCalledTimes(1)
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('the Tabs is disabled'))
        })

        it('warns and does not select when no tab is registered for the value', async () => {
            const onValueChange = vi.fn()
            const { state, actions, api } = createTabsHost({ onValueChange })
            registerTab(api, 'tab-1')
            actions.select('xx')
            await nextTick()
            expect(state.value).toBe('')
            expect(onValueChange).not.toHaveBeenCalled()
            expect(warnSpy).toHaveBeenCalledTimes(1)
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('"xx"'))
        })

        it('warns and does not select when the tab is disabled', async () => {
            const onValueChange = vi.fn()
            const { state, actions, api } = createTabsHost({ onValueChange })
            registerTab(api, 'tab-1', true)
            actions.select('tab-1')
            await nextTick()
            expect(state.value).toBe('')
            expect(onValueChange).not.toHaveBeenCalled()
            expect(warnSpy).toHaveBeenCalledTimes(1)
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('disabled tab "tab-1"'))
        })

        it('does not warn when the selection is valid', async () => {
            const { state, actions, api } = createTabsHost()
            registerTab(api, 'tab-1')
            actions.select('tab-1')
            await nextTick()
            expect(state.value).toBe('tab-1')
            expect(warnSpy).not.toHaveBeenCalled()
        })
    })

    describe('automatic activation', () => {
        it('does not select nor warn when the highlighted tab is disabled', async () => {
            const { state, actions, api } = createTabsHost({ activation: 'automatic' })
            registerTab(api, 'tab-1')
            registerTab(api, 'tab-2', true)
            actions.highlight('tab-2')
            await nextTick()
            expect(state.value).toBe('')
            expect(warnSpy).not.toHaveBeenCalled()
        })
    })

    describe('useTabsTrigger select', () => {
        it('warns once and does nothing when the trigger is disabled', async () => {
            const { state, actions } = createTriggerHost({}, { value: 'tab-1', disabled: true })
            actions.select()
            await nextTick()
            expect(state.isSelected).toBe(false)
            expect(warnSpy).toHaveBeenCalledTimes(1)
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('useTabsTrigger().actions.select()'))
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('"tab-1"'))
        })

        it('warns once, at the trigger level, when the whole tabs is disabled', async () => {
            const { actions } = createTriggerHost({ disabled: true }, { value: 'tab-1' })
            actions.select()
            await nextTick()
            expect(warnSpy).toHaveBeenCalledTimes(1)
            expect(warnSpy).toHaveBeenCalledWith(expect.stringContaining('useTabsTrigger().actions.select()'))
        })

        it('does not warn when a disabled trigger is clicked', async () => {
            const { bindings } = createTriggerHost({}, { value: 'tab-1', disabled: true })
            bindings.trigger.onClick()
            await nextTick()
            expect(warnSpy).not.toHaveBeenCalled()
        })

        it('does not warn for a valid selection', async () => {
            const { state, actions } = createTriggerHost({}, { value: 'tab-1' })
            actions.select()
            await nextTick()
            expect(state.isSelected).toBe(true)
            expect(warnSpy).not.toHaveBeenCalled()
        })
    })
})

describe('ids', () => {
    it('panel ids are available without any registered trigger', () => {
        const { bindings } = createPanelHost({}, { value: 'tab-1' })
        expect(bindings.panel.id).not.toBe('')
        expect(bindings.panel['aria-labelledby']).not.toBe('')
    })

    it('trigger and panel reference each other', () => {
        let trigger: ReturnType<typeof useTabsTrigger>
        let panel: ReturnType<typeof useTabsPanel>

        const Host = defineComponent({
            setup() {
                const tabs = useTabs()
                trigger = useTabsTrigger({ value: 'tab-1' }, tabs)
                panel = useTabsPanel({ value: 'tab-1' }, tabs)
            },
            template: '<div />',
        })

        mount(Host)
        expect(trigger!.bindings.trigger['aria-controls']).toBe(panel!.bindings.panel.id)
        expect(panel!.bindings.panel['aria-labelledby']).toBe(trigger!.bindings.trigger.id)
    })

    it('escapes characters that would break id lists', () => {
        const { bindings } = createTriggerHost({}, { value: 'my tab' })
        expect(bindings.trigger.id).not.toMatch(/\s/)
        expect(bindings.trigger['aria-controls']).not.toMatch(/\s/)
    })

    it('ids differ between two instances for the same value', () => {
        let first: ReturnType<typeof useTabsTrigger>
        let second: ReturnType<typeof useTabsTrigger>

        const Host = defineComponent({
            setup() {
                first = useTabsTrigger({ value: 'tab-1' }, useTabs())
                second = useTabsTrigger({ value: 'tab-1' }, useTabs())
            },
            template: '<div />',
        })

        mount(Host)
        expect(first!.bindings.trigger.id).not.toBe(second!.bindings.trigger.id)
    })
})
