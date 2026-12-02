# Alert

`useAlert` provides the state, actions and accessibility attributes for an alert message.

It supports controlled and uncontrolled visibility, as well as two announcement modes: `status` and `alert`.

## Import

```ts
import { useAlert } from '@lucentis/headless-ui-core'
```

## Usage

```vue
<script setup lang="ts">
import { useAlert } from '@lucentis/headless-ui-core'

const alert = useAlert()
</script>

<template>
    <div v-if="alert.state.isPresent" v-bind="alert.bindings.root">Your changes have been saved.</div>

    <button type="button" @click="alert.actions.close()">Dismiss</button>
</template>
```

By default, the alert is open.

::: tip Rendering the alert
Use `state.isPresent` to control whether the alert is rendered. This also allows exit animations to finish before the element is removed.
:::

## Visibility

`useAlert` supports both uncontrolled and controlled visibility.

### Uncontrolled state

Use `defaultOpen` to define the initial visibility. The default value is `true`.

```ts
const alert = useAlert({
    defaultOpen: false,
})

alert.actions.open()
alert.actions.close()
```

The `open` and `close` actions update the internal state.

### Controlled state

Pass `open` to control visibility externally. You can also provide `onOpenChange` to be notified when the alert requests a state change.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useAlert } from '@lucentis/headless-ui-core'

const isOpen = ref(true)

const alert = useAlert({
    open: isOpen,
    onOpenChange: (value) => {
        isOpen.value = value
    },
})
</script>

<template>
    <div v-if="alert.state.isPresent" v-bind="alert.bindings.root">Your changes have been saved.</div>

    <button type="button" @click="alert.actions.close()">Dismiss</button>
</template>
```

In controlled mode, calling `open` or `close` invokes `onOpenChange`, but does not directly mutate the external state. The owner of that state must update it.

::: warning Controlled state
If the owner does not update the external `open` value in response to `onOpenChange`, the alert visibility will not change.
:::

## Announcement role

Use the `role` option to choose how assistive technologies announce the alert.

```ts
const alert = useAlert({
    role: 'alert',
})
```

Available values:

| Value    | `aria-live` | Intended use                                                |
| -------- | ----------- | ----------------------------------------------------------- |
| `status` | `polite`    | Non-urgent information.                                     |
| `alert`  | `assertive` | Important information that should be announced immediately. |

The default role is `status`.

The `role` option also accepts a reactive ref, so the announcement mode can change reactively.

::: tip Choosing an announcement role
Use `status` for routine updates that should not interrupt the user. Reserve `alert` for urgent information that needs immediate attention.
:::

## Presence and animations

The API exposes two visibility-related state properties:

| Property    | Description                               |
| ----------- | ----------------------------------------- |
| `isOpen`    | Whether the alert is logically open.      |
| `isPresent` | Whether the alert should remain rendered. |

When the alert closes, `isOpen` becomes `false` immediately.

`isPresent` remains `true` for the configured animation duration, allowing an exit transition to finish before the element is removed.

The duration is inherited from the global `animationDuration` configuration. When it is `0` (the default), the alert is removed immediately after closing.

Use `isPresent` to control rendering when exit animations are needed.

See [Core configuration](/core/configuration) for details about `animationDuration`.

## API

### `useAlert(options?)`

| Option         | Type                            | Default    | Description                                         |
| -------------- | ------------------------------- | ---------- | --------------------------------------------------- |
| `defaultOpen`  | `boolean`                       | `true`     | Initial visibility in uncontrolled mode.            |
| `open`         | `MaybeRef<boolean>`             | —          | Controls visibility externally.                     |
| `onOpenChange` | `(value: boolean) => void`      | —          | Called when an action requests a visibility change. |
| `role`         | `MaybeRef<'alert' \| 'status'>` | `'status'` | Defines the announcement role.                      |

### State

| Property    | Type      | Description                               |
| ----------- | --------- | ----------------------------------------- |
| `isOpen`    | `boolean` | Whether the alert is logically open.      |
| `isPresent` | `boolean` | Whether the alert should remain rendered. |

### Actions

| Action    | Description                     |
| --------- | ------------------------------- |
| `open()`  | Requests that the alert opens.  |
| `close()` | Requests that the alert closes. |

### Bindings

#### `bindings.root`

Returns the attributes to bind to the alert element.

| Attribute     | Description                                                      |
| ------------- | ---------------------------------------------------------------- |
| `role`        | `'status'` or `'alert'`, depending on the selected role.         |
| `aria-live`   | `'polite'` for `status`, or `'assertive'` for `alert`.           |
| `aria-atomic` | Always `true`.                                                   |
| `data-state`  | `'open'` or `'closed'`, reflecting the logical visibility state. |

## Related

- [Components: Alert](/components/alert)
- [Core configuration](/core/configuration)
- [Core overview](/core/)
