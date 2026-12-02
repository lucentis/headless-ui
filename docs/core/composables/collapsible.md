# Collapsible

`useCollapsible` provides the state, actions and accessibility attributes for a collapsible section of content.

It connects a trigger to its content, manages visibility and supports controlled and uncontrolled state.

## Import

```ts
import { useCollapsible } from '@lucentis/headless-ui-core'
```

## Usage

```vue
<script setup lang="ts">
import { useCollapsible } from '@lucentis/headless-ui-core'

const collapsible = useCollapsible()
</script>

<template>
    <button v-bind="collapsible.bindings.trigger">Toggle section</button>

    <div v-if="collapsible.state.isPresent" v-bind="collapsible.bindings.content">Collapsible content</div>
</template>
```

By default, the collapsible is closed.

The trigger binding handles clicks and toggles the section automatically. The content binding provides the corresponding accessibility attributes.

::: tip Trigger and content
Always apply `bindings.trigger` and `bindings.content` to their corresponding elements. The composable generates and connects their IDs through `aria-controls` and `aria-labelledby`.
:::

## Visibility

`useCollapsible` supports both uncontrolled and controlled visibility.

### Uncontrolled state

Use `defaultOpen` to define the initial visibility. Its default value is `false`.

```ts
const collapsible = useCollapsible({
    defaultOpen: true,
})

collapsible.actions.close()
collapsible.actions.open()
collapsible.actions.toggle()
```

The available actions update the internal state.

### Controlled state

Pass `open` to control visibility externally. Provide `onOpenChange` to receive state change requests.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useCollapsible } from '@lucentis/headless-ui-core'

const isOpen = ref(false)

const collapsible = useCollapsible({
    open: isOpen,
    onOpenChange: (value) => {
        isOpen.value = value
    },
})
</script>

<template>
    <button v-bind="collapsible.bindings.trigger">Toggle section</button>

    <div v-if="collapsible.state.isPresent" v-bind="collapsible.bindings.content">Collapsible content</div>
</template>
```

In controlled mode, state changes are requested through `onOpenChange`. The owner of the external state must update it.

::: warning Controlled state
Calling an action or clicking the trigger does not directly update the external `open` value. If the owner does not update that value in response to `onOpenChange`, the visibility remains unchanged.
:::

## Disabled state

Pass `disabled` to prevent the collapsible from being opened, closed or toggled.

```ts
const collapsible = useCollapsible({
    disabled: true,
})
```

The option accepts a boolean or a reactive ref.

When disabled:

- The trigger exposes `aria-disabled` and `data-disabled`.
- Clicking the trigger does not toggle the section.
- Calling `open()`, `close()` or `toggle()` has no effect and logs a development warning.

The disabled state is exposed through `state.isDisabled`.

::: tip Reactive disabled state
The `disabled` option accepts `MaybeRef<boolean>`, so you can also pass a Vue ref and update the disabled state reactively.
:::

## Trigger click handling

Use `onTriggerClick` to run custom logic when the trigger is clicked.

```ts
const collapsible = useCollapsible({
    onTriggerClick: (event) => {
        if (!canToggle.value) {
            event.preventDefault()
        }
    },
})
```

The callback runs before the built-in toggle behavior. Calling `event.preventDefault()` cancels the toggle.

This is useful when the trigger needs additional conditions before changing the collapsible state.

::: info Event handling
The callback receives the native `MouseEvent`. The built-in toggle is composed with the custom callback, so preventing the event's default behavior prevents the state change.
:::

## Presence and animations

The API exposes two visibility-related properties:

| Property    | Description                                 |
| ----------- | ------------------------------------------- |
| `isOpen`    | Whether the collapsible is logically open.  |
| `isPresent` | Whether its content should remain rendered. |

When the collapsible closes, `isOpen` becomes `false` immediately.

`isPresent` remains `true` for the configured `animationDuration`, allowing an exit transition to finish before the content is removed.

The duration is inherited from the global configuration. Its default value is `0`.

Use `isPresent` to control rendering when exit animations are needed.

See [Core configuration](/core/configuration) for details about `animationDuration`.

## API

### `useCollapsible(options?)`

| Option           | Type                          | Default | Description                                           |
| ---------------- | ----------------------------- | ------- | ----------------------------------------------------- |
| `defaultOpen`    | `boolean`                     | `false` | Initial state in uncontrolled mode.                   |
| `open`           | `MaybeRef<boolean>`           | —       | Controls visibility externally.                       |
| `onOpenChange`   | `(value: boolean) => void`    | —       | Called when a state change is requested.              |
| `disabled`       | `MaybeRef<boolean>`           | `false` | Prevents visibility changes.                          |
| `onTriggerClick` | `(event: MouseEvent) => void` | —       | Called before the trigger's built-in toggle behavior. |

### State

| Property     | Type      | Description                                 |
| ------------ | --------- | ------------------------------------------- |
| `isOpen`     | `boolean` | Whether the collapsible is logically open.  |
| `isPresent`  | `boolean` | Whether the content should remain rendered. |
| `isDisabled` | `boolean` | Whether the collapsible is disabled.        |

### Actions

| Action     | Description                                      |
| ---------- | ------------------------------------------------ |
| `open()`   | Requests that the collapsible opens.             |
| `close()`  | Requests that the collapsible closes.            |
| `toggle()` | Requests the opposite of the current open state. |

All actions are blocked when the collapsible is disabled.

### Bindings

#### `bindings.trigger`

Returns the attributes and click handler for the trigger element.

| Attribute       | Description                                                                                                                |
| --------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `id`            | Unique identifier for the trigger.                                                                                         |
| `aria-expanded` | Reflects the current open state.                                                                                           |
| `aria-controls` | References the content element.                                                                                            |
| `aria-disabled` | Set to `true` when disabled.                                                                                               |
| `data-disabled` | Present when disabled.                                                                                                     |
| `data-state`    | `'open'` or `'closed'`.                                                                                                    |
| `onClick`       | Runs the custom trigger callback and toggles the collapsible unless the event is prevented or the collapsible is disabled. |

#### `bindings.content`

Returns the attributes for the content element.

| Attribute         | Description                                  |
| ----------------- | -------------------------------------------- |
| `id`              | Unique identifier referenced by the trigger. |
| `role`            | Always `'region'`.                           |
| `aria-labelledby` | References the trigger element.              |
| `data-state`      | `'open'` or `'closed'`.                      |

## Related

- [Components: Collapsible](/components/collapsible)
- [Core configuration](/core/configuration)
- [Core overview](/core/)
- [Building custom components](/guides/building-custom-components)
