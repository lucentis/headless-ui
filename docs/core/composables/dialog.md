# Dialog

`useDialog` provides the state, actions and accessibility bindings for a dialog.

It supports modal and non-modal behavior, controlled and uncontrolled visibility, focus management and dismissal.

## Import

```ts
import { useDialog } from '@lucentis/headless-ui-core'
```

## Usage

Create a Dialog instance and attach its refs to the corresponding DOM elements.

<DialogExample />

The `contentRef` must be attached to the dialog content element. It is required for focus trapping and initial focus management.

The `triggerRef` can be attached to the element that opens the dialog. It allows dismissal handling to recognize the trigger as an associated element.

The overlay and content are separate elements. The overlay is not required to contain the dialog content.

## Visibility

### Uncontrolled state

Use `defaultOpen` to define the initial visibility.

```ts
const dialog = useDialog({
    defaultOpen: true,
})

dialog.actions.open()
dialog.actions.close()
```

The default value is `false`.

### Controlled state

Pass `open` to control visibility externally. Provide `onOpenChange` to receive state change requests.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useDialog } from '@lucentis/headless-ui-core'

const isOpen = ref(false)

const dialog = useDialog({
    open: isOpen,
    onOpenChange: (value) => {
        isOpen.value = value
    },
})
</script>
```

In controlled mode, calling `open()` or `close()` requests a state change through `onOpenChange`. The owner of the external state must update it.

## Modal and non-modal dialogs

By default, dialogs are modal.

```ts
const dialog = useDialog({
    modal: true,
})
```

A modal dialog:

- Locks page scrolling while open.
- Traps keyboard focus inside the dialog.
- Exposes `aria-modal="true"` on the dialog content.

Set `modal` to `false` for a non-modal dialog.

```ts
const dialog = useDialog({
    modal: false,
})
```

A non-modal dialog does not lock page scrolling or trap focus, and does not expose `aria-modal`.

The `modal` option accepts a boolean.

The current value is available through `state.isModal`.

## Dismissal

Dialog dismissal is managed internally.

The behavior depends on the global configuration:

| Configuration         | Default | Behavior                                                                |
| --------------------- | ------- | ----------------------------------------------------------------------- |
| `closeOnEscape`       | `true`  | Closes the dialog when Escape is pressed.                               |
| `closeOnOutsideClick` | `true`  | Closes the dialog when the user clicks outside the trigger and content. |

These options are configured through `provideConfig`. See [Core configuration](/core/configuration).

The dismissal behavior is active while the dialog is open.

## Presence and animations

The API exposes two visibility-related properties:

| Property    | Description                                |
| ----------- | ------------------------------------------ |
| `isOpen`    | Whether the dialog is logically open.      |
| `isPresent` | Whether the dialog should remain rendered. |

When the dialog closes, `isOpen` becomes `false` immediately.

`isPresent` remains `true` for the configured `animationDuration`, allowing an exit transition to finish before the dialog is removed.

The duration is inherited from the global configuration. Its default value is `0`.

Use `isPresent` to control rendering when exit animations are needed.

## Accessibility bindings

The dialog API provides separate bindings for the trigger, overlay, content, title and description.

### Trigger

```vue
<button v-bind="dialog.bindings.trigger" :ref="dialog.triggerRef">
    Open dialog
</button>
```

The trigger binding provides:

| Attribute       | Description                                   |
| --------------- | --------------------------------------------- |
| `aria-haspopup` | Always `'dialog'`.                            |
| `aria-expanded` | Whether the dialog is open.                   |
| `aria-controls` | References the dialog content identifier.     |
| `data-state`    | `'open'` or `'closed'`.                       |
| `onClick`       | Opens the dialog when the trigger is clicked. |

The trigger only opens the dialog; it does not toggle its visibility.

You can use the `onTriggerClick` option to run custom logic before the dialog opens. Calling `event.preventDefault()` prevents it from opening.

### Overlay

```vue
<div v-bind="dialog.bindings.overlay" />
```

The overlay receives:

| Attribute     | Description             |
| ------------- | ----------------------- |
| `aria-hidden` | Always `true`.          |
| `data-state`  | `'open'` or `'closed'`. |

### Content

```vue
<div :ref="dialog.contentRef" v-bind="dialog.bindings.content">
    ...
</div>
```

The content receives:

| Attribute         | Description                                                      |
| ----------------- | ---------------------------------------------------------------- |
| `id`              | Unique dialog identifier.                                        |
| `role`            | Always `'dialog'`.                                               |
| `aria-modal`      | `true` for modal dialogs; omitted otherwise.                     |
| `aria-labelledby` | References the title identifier, unless `ariaLabel` is provided. |
| `aria-label`      | The accessible name provided through `ariaLabel`, when set.      |
| `data-state`      | `'open'` or `'closed'`.                                          |

### Title

```vue
<h2 v-bind="dialog.bindings.title">
    Dialog title
</h2>
```

The title binding provides an `id` referenced by `aria-labelledby` when no `ariaLabel` is provided.

The dialog should have an accessible name. You can provide one through the title binding or the `ariaLabel` option.

### Description

```vue
<p v-bind="dialog.bindings.description">
    Dialog description.
</p>
```

The description binding provides an `id` that you can use to associate a description with the dialog content through `aria-describedby`.

The core does not automatically add `aria-describedby` to the content binding. The description is optional.

## API

### `useDialog(options?)`

| Option           | Type                          | Default | Description                                                                                   |
| ---------------- | ----------------------------- | ------- | --------------------------------------------------------------------------------------------- |
| `defaultOpen`    | `boolean`                     | `false` | Initial visibility in uncontrolled mode.                                                      |
| `open`           | `MaybeRef<boolean>`           | —       | Controls visibility externally.                                                               |
| `onOpenChange`   | `(value: boolean) => void`    | —       | Called when visibility should change.                                                         |
| `modal`          | `boolean`                     | `true`  | Enables or disables modal behavior.                                                           |
| `ariaLabel`      | `MaybeRef<string>`            | —       | Accessible name for the dialog.                                                               |
| `onTriggerClick` | `(event: MouseEvent) => void` | —       | Called before the dialog opens from its trigger. Calling `preventDefault()` prevents opening. |

### State

| Property    | Type      | Description                                |
| ----------- | --------- | ------------------------------------------ |
| `isOpen`    | `boolean` | Whether the dialog is logically open.      |
| `isPresent` | `boolean` | Whether the dialog should remain rendered. |
| `isModal`   | `boolean` | Whether modal behavior is enabled.         |

### Actions

| Action    | Description                      |
| --------- | -------------------------------- |
| `open()`  | Requests that the dialog opens.  |
| `close()` | Requests that the dialog closes. |

### Bindings

| Binding                | Description                                      |
| ---------------------- | ------------------------------------------------ |
| `bindings.trigger`     | Attributes and click handler for the trigger.    |
| `bindings.overlay`     | Attributes for the overlay element.              |
| `bindings.content`     | Accessibility attributes for the dialog content. |
| `bindings.title`       | Identifier for the dialog title.                 |
| `bindings.description` | Identifier for the dialog description.           |

### Refs

| Ref          | Description                                                          |
| ------------ | -------------------------------------------------------------------- |
| `contentRef` | Must be attached to the dialog content element for focus management. |
| `triggerRef` | Can be attached to the element that opens the dialog.                |

## Related

- [Components: Dialog](/components/dialog)
- [Core configuration](/core/configuration)
- [Popover](/core/composables/popover)
- [Building custom components](/guides/building-custom-components)
