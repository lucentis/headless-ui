# Popover

`usePopover` provides the state, actions, bindings and element references needed to build a popover.

Unlike a tooltip, a popover is opened by clicking its trigger. It can contain interactive content and behaves like a dialog.

## Import

```ts
import { usePopover } from '@lucentis/headless-ui-core'
```

## Usage

```vue
<script setup lang="ts">
import { usePopover } from '@lucentis/headless-ui-core'

const popover = usePopover()
</script>

<template>
    <div>
        <button :ref="popover.triggerRef" v-bind="popover.bindings.trigger">Open popover</button>

        <div v-if="popover.state.isPresent" :ref="popover.contentRef" v-bind="popover.bindings.content">
            Popover content
        </div>
    </div>
</template>
```

Both `triggerRef` and `contentRef` must be attached to their corresponding DOM elements.

These references allow the composable to distinguish clicks inside the popover from outside clicks.

## Visibility

### Uncontrolled state

By default, the popover starts closed.

```ts
const popover = usePopover({
    defaultOpen: true,
})

popover.actions.open()
popover.actions.close()
popover.actions.toggle()
```

The available actions are:

| Action     | Description             |
| ---------- | ----------------------- |
| `open()`   | Opens the popover.      |
| `close()`  | Closes the popover.     |
| `toggle()` | Toggles its visibility. |

The trigger binding automatically calls `toggle()` when clicked.

### Controlled state

Pass `open` and `onOpenChange` to control visibility externally.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { usePopover } from '@lucentis/headless-ui-core'

const isOpen = ref(false)

const popover = usePopover({
    open: isOpen,
    onOpenChange: (value) => {
        isOpen.value = value
    },
})
</script>
```

In controlled mode, the composable requests state changes through `onOpenChange`. The owner of the external state must update it.

## Dismissal

The popover automatically closes when the user:

- Clicks outside the trigger and content.
- Presses Escape.

Both behaviors follow the global configuration:

- `closeOnOutsideClick`
- `closeOnEscape`

See [Core configuration](/core/configuration) for details.

## Element references

The composable exposes two refs that must be attached to the DOM.

### `triggerRef`

Attach this ref to the trigger element.

```vue
<button :ref="popover.triggerRef" v-bind="popover.bindings.trigger">
  Open
</button>
```

A click on the trigger is not considered an outside click.

### `contentRef`

Attach this ref to the popover content.

```vue
<div v-if="popover.state.isPresent" :ref="popover.contentRef" v-bind="popover.bindings.content">
  Content
</div>
```

Without this ref, clicks inside the content are treated as outside clicks and close the popover.

## Presence and animations

The API exposes two visibility-related properties:

| Property    | Type      | Description                                 |
| ----------- | --------- | ------------------------------------------- |
| `isOpen`    | `boolean` | Whether the popover is logically open.      |
| `isPresent` | `boolean` | Whether the content should remain rendered. |

When the popover closes, `isOpen` becomes `false` immediately.

`isPresent` remains `true` for the configured `animationDuration`, allowing an exit transition to finish before the content is removed.

The duration is inherited from the global configuration. Its default value is `0`.

Use `isPresent` to control rendering when exit animations are needed.

## API

### `usePopover(options?)`

| Option         | Type                       | Default | Description                              |
| -------------- | -------------------------- | ------- | ---------------------------------------- |
| `defaultOpen`  | `boolean`                  | `false` | Initial visibility in uncontrolled mode. |
| `open`         | `MaybeRef<boolean>`        | —       | Controls visibility externally.          |
| `onOpenChange` | `(value: boolean) => void` | —       | Called when visibility should change.    |

### State

| Property    | Type      | Description                                 |
| ----------- | --------- | ------------------------------------------- |
| `isOpen`    | `boolean` | Whether the popover is logically open.      |
| `isPresent` | `boolean` | Whether the content should remain rendered. |

### Actions

| Action     | Description                     |
| ---------- | ------------------------------- |
| `open()`   | Opens the popover.              |
| `close()`  | Closes the popover.             |
| `toggle()` | Toggles the popover visibility. |

### Bindings

#### `bindings.trigger`

Returns the attributes and event handler for the trigger element.

| Attribute / Event | Description                      |
| ----------------- | -------------------------------- |
| `id`              | Unique trigger identifier.       |
| `aria-haspopup`   | Always `'dialog'`.               |
| `aria-expanded`   | Reflects the current open state. |
| `aria-controls`   | References the popover content.  |
| `data-state`      | `'open'` or `'closed'`.          |
| `onClick`         | Toggles the popover.             |

#### `bindings.content`

Returns the attributes for the popover content element.

| Attribute         | Description                |
| ----------------- | -------------------------- |
| `id`              | Unique content identifier. |
| `role`            | Always `'dialog'`.         |
| `aria-labelledby` | References the trigger.    |
| `data-state`      | `'open'` or `'closed'`.    |

### Element references

| Property     | Type                       | Description                    |
| ------------ | -------------------------- | ------------------------------ |
| `triggerRef` | `Ref<HTMLElement \| null>` | Attach to the trigger element. |
| `contentRef` | `Ref<HTMLElement \| null>` | Attach to the content element. |

## Related

- [Components: Popover](/components/popover)
- [Core configuration](/core/configuration)
- [Dialog](/core/composables/dialog)
- [Tooltip](/core/composables/tooltip)
- [Building custom components](/guides/building-custom-components)
