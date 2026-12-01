# Tabs

The Tabs API provides the state, keyboard navigation and accessibility attributes for a tab interface.

It is composed of three composables:

- `useTabs` manages the selected tab, navigation and configuration.
- `useTabsTrigger` manages an individual tab trigger.
- `useTabsPanel` manages the panel associated with a tab.

Each tab is identified by a unique string value shared by its trigger and panel.

## Import

```ts
import { useTabs, useTabsTrigger, useTabsPanel } from '@lucentis/headless-ui-core'
```

## Usage

Create a Tabs instance, then create its triggers and panels.

```vue
<script setup lang="ts">
import { useTabs, useTabsTrigger, useTabsPanel } from '@lucentis/headless-ui-core'

const tabs = useTabs({
    defaultValue: 'account',
})

const accountTrigger = useTabsTrigger(
    {
        value: 'account',
    },
    tabs,
)

const securityTrigger = useTabsTrigger(
    {
        value: 'security',
    },
    tabs,
)

const accountPanel = useTabsPanel(
    {
        value: 'account',
    },
    tabs,
)

const securityPanel = useTabsPanel(
    {
        value: 'security',
    },
    tabs,
)
</script>

<template>
    <div>
        <div v-bind="tabs.bindings.list">
            <button ref="accountTrigger.triggerRef" v-bind="accountTrigger.bindings.trigger">Account</button>

            <button ref="securityTrigger.triggerRef" v-bind="securityTrigger.bindings.trigger">Security</button>
        </div>

        <section v-if="accountPanel.state.isSelected" v-bind="accountPanel.bindings.panel">Account settings</section>

        <section v-if="securityPanel.state.isSelected" v-bind="securityPanel.bindings.panel">Security settings</section>
    </div>
</template>
```

Each trigger and panel must use the same value to establish their relationship.

The trigger's `triggerRef` must be attached to its actual DOM element. This allows keyboard navigation to move focus between registered triggers.

You can omit the second argument of `useTabsTrigger` and `useTabsPanel` when the Tabs API is provided through Vue's component context. See [Composition](/guides/composition).

## Selected state

### Uncontrolled state

Use `defaultValue` to define the initially selected tab.

```ts
const tabs = useTabs({
    defaultValue: 'account',
})
```

The default selected value is an empty string, meaning no tab is selected.

Use the `select` action to select a tab:

```ts
tabs.actions.select('security')
```

### Controlled state

Pass `value` to control the selected tab externally. Provide `onValueChange` to receive selection change requests.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useTabs } from '@lucentis/headless-ui-core'

const selectedTab = ref('account')

const tabs = useTabs({
    value: selectedTab,
    onValueChange: (value) => {
        selectedTab.value = value
    },
})
</script>
```

In controlled mode, changes are requested through `onValueChange`. The owner of the external state must update it.

## Orientation

Use `orientation` to define the direction of keyboard navigation.

```ts
const tabs = useTabs({
    orientation: 'vertical',
})
```

Available values:

| Value        | Navigation                |
| ------------ | ------------------------- |
| `horizontal` | Left and Right arrow keys |
| `vertical`   | Up and Down arrow keys    |

The default orientation is `horizontal`.

The orientation option accepts a boolean-independent value and can be provided as a reactive ref.

The orientation is exposed through `state.orientation` and the `data-orientation` and `aria-orientation` attributes.

## Activation mode

The `activation` option determines when a highlighted tab becomes selected.

### Automatic activation

This is the default mode.

```ts
const tabs = useTabs({
    activation: 'automatic',
})
```

Moving the highlight with the keyboard also selects the corresponding tab, provided it is not disabled.

### Manual activation

```ts
const tabs = useTabs({
    activation: 'manual',
})
```

Moving the highlight only changes focus. The highlighted tab is selected when the user activates it with Enter or Space.

The `activation` option accepts a reactive ref.

## Keyboard navigation

The tab list handles keyboard navigation automatically through `bindings.list`.

| Key         | Behavior                                               |
| ----------- | ------------------------------------------------------ |
| Left Arrow  | Highlights the previous tab in horizontal orientation. |
| Right Arrow | Highlights the next tab in horizontal orientation.     |
| Up Arrow    | Highlights the previous tab in vertical orientation.   |
| Down Arrow  | Highlights the next tab in vertical orientation.       |
| Home        | Highlights the first tab.                              |
| End         | Highlights the last tab.                               |
| Enter       | Selects the highlighted tab in manual activation mode. |
| Space       | Selects the highlighted tab in manual activation mode. |

Navigation loops between the first and last registered tabs.

In automatic mode, changing the highlight also selects the tab. In manual mode, selection remains unchanged until Enter or Space is pressed.

## Disabled state

### Disable the entire Tabs instance

Pass `disabled` to `useTabs` to disable every trigger.

```ts
const tabs = useTabs({
    disabled: true,
})
```

### Disable an individual trigger

Pass `disabled` to `useTabsTrigger` to disable only that tab.

```ts
const trigger = useTabsTrigger(
    {
        value: 'security',
        disabled: true,
    },
    tabs,
)
```

Both options accept a boolean or a reactive ref.

Disabled tabs cannot be selected. They are also skipped during keyboard navigation.

Calling `select()` on a disabled tab, or on a disabled Tabs instance, has no effect and logs a development warning.

## Actions

The Tabs API exposes actions for selection and keyboard highlighting.

```ts
tabs.actions.select('account')

tabs.actions.highlight('security')
tabs.actions.highlightFirst()
tabs.actions.highlightLast()
tabs.actions.highlightNext()
tabs.actions.highlightPrev()

const selected = tabs.actions.isSelected('account')
const highlighted = tabs.actions.isHighlighted('security')
```

The trigger API also exposes a `select()` action:

```ts
trigger.actions.select()
```

It selects that trigger's tab and highlights it.

## API

### `useTabs(options?)`

| Option          | Type                                   | Default        | Description                                      |
| --------------- | -------------------------------------- | -------------- | ------------------------------------------------ |
| `defaultValue`  | `string`                               | `''`           | Initially selected tab in uncontrolled mode.     |
| `value`         | `MaybeRef<string>`                     | —              | Controls the selected tab externally.            |
| `onValueChange` | `(value: string) => void`              | —              | Called when the selected tab should change.      |
| `orientation`   | `MaybeRef<'horizontal' \| 'vertical'>` | `'horizontal'` | Defines keyboard navigation orientation.         |
| `activation`    | `MaybeRef<'automatic' \| 'manual'>`    | `'automatic'`  | Defines when a highlighted tab becomes selected. |
| `disabled`      | `MaybeRef<boolean>`                    | `false`        | Disables every tab trigger.                      |

### Tabs state

| Property         | Type                         | Description                                   |
| ---------------- | ---------------------------- | --------------------------------------------- |
| `value`          | `string`                     | Currently selected tab value.                 |
| `highlightValue` | `string \| null`             | Currently highlighted tab value.              |
| `orientation`    | `'horizontal' \| 'vertical'` | Current orientation.                          |
| `activation`     | `'automatic' \| 'manual'`    | Current activation mode.                      |
| `isDisabled`     | `boolean`                    | Whether the entire Tabs instance is disabled. |

### Tabs actions

| Action                 | Description                           |
| ---------------------- | ------------------------------------- |
| `select(value)`        | Selects a registered, enabled tab.    |
| `isSelected(value)`    | Returns whether a tab is selected.    |
| `highlight(value)`     | Highlights a tab.                     |
| `highlightFirst()`     | Highlights the first registered tab.  |
| `highlightLast()`      | Highlights the last registered tab.   |
| `highlightNext()`      | Highlights the next tab.              |
| `highlightPrev()`      | Highlights the previous tab.          |
| `isHighlighted(value)` | Returns whether a tab is highlighted. |

### Tabs bindings

#### `bindings.list`

Returns the attributes and keyboard handler for the tab list.

| Attribute          | Description                         |
| ------------------ | ----------------------------------- |
| `id`               | Unique identifier for the tab list. |
| `role`             | Always `'tablist'`.                 |
| `aria-orientation` | Current orientation.                |
| `data-orientation` | Current orientation.                |
| `onKeydown`        | Handles keyboard navigation.        |

### `useTabsTrigger(options, tabs?)`

| Option     | Type                | Default  | Description                                   |
| ---------- | ------------------- | -------- | --------------------------------------------- |
| `value`    | `string`            | Required | Unique tab identifier, shared with its panel. |
| `disabled` | `MaybeRef<boolean>` | `false`  | Disables this trigger.                        |

The optional `tabs` argument accepts an existing `TabsApi`. When omitted, the composable retrieves the parent Tabs instance through Vue's injection context.

#### Trigger state

| Property        | Type      | Description                                                   |
| --------------- | --------- | ------------------------------------------------------------- |
| `isSelected`    | `boolean` | Whether this tab is selected.                                 |
| `isHighlighted` | `boolean` | Whether this tab is highlighted.                              |
| `isDisabled`    | `boolean` | Whether this trigger or its parent Tabs instance is disabled. |

#### Trigger actions

| Action     | Description                      |
| ---------- | -------------------------------- |
| `select()` | Selects and highlights this tab. |

#### Trigger bindings

`bindings.trigger` returns:

| Attribute          | Description                            |
| ------------------ | -------------------------------------- |
| `id`               | Unique trigger identifier.             |
| `role`             | Always `'tab'`.                        |
| `aria-selected`    | Whether the tab is selected.           |
| `aria-controls`    | References the associated panel.       |
| `aria-disabled`    | Set to `true` when disabled.           |
| `data-disabled`    | Present when disabled.                 |
| `data-state`       | `'active'` or `'inactive'`.            |
| `data-orientation` | Current Tabs orientation.              |
| `data-highlighted` | Present when highlighted.              |
| `tabindex`         | `0` when highlighted, otherwise `-1`.  |
| `onClick`          | Selects the tab unless it is disabled. |

The trigger API also exposes `triggerRef`, a Vue ref that must be attached to the trigger DOM element for keyboard focus management.

### `useTabsPanel(options, tabs?)`

| Option  | Type     | Default  | Description                                  |
| ------- | -------- | -------- | -------------------------------------------- |
| `value` | `string` | Required | Value of the tab associated with this panel. |

The optional `tabs` argument accepts an existing `TabsApi`. When omitted, the composable retrieves the parent Tabs instance through Vue's injection context.

#### Panel state

| Property     | Type      | Description                             |
| ------------ | --------- | --------------------------------------- |
| `isSelected` | `boolean` | Whether the associated tab is selected. |

#### Panel actions

No actions are provided.

#### Panel bindings

`bindings.panel` returns:

| Attribute          | Description                        |
| ------------------ | ---------------------------------- |
| `id`               | Unique panel identifier.           |
| `role`             | Always `'tabpanel'`.               |
| `aria-labelledby`  | References the associated trigger. |
| `data-state`       | `'active'` or `'inactive'`.        |
| `data-orientation` | Current Tabs orientation.          |
| `tabindex`         | Always `0`.                        |

## Related

- [Core overview](/core/)
- [Core configuration](/core/configuration)
- [Composition](/guides/composition)
- [Building custom components](/guides/building-custom-components)
