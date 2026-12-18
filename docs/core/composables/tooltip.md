# Tooltip

`useTooltip` provides the state, actions and accessibility bindings for a tooltip.

It handles opening and closing through pointer and focus interactions, configurable delays, disabled state and Escape dismissal.

## Import

```ts
import { useTooltip } from '@lucentis/headless-ui-core'
```

## Usage

<TooltipExample />

The trigger and content bindings establish the accessible relationship between the trigger and the tooltip.

The tooltip opens when the pointer enters the trigger or when the trigger receives focus. It closes after a short delay when the pointer leaves the trigger or the trigger loses focus.

## Opening behavior

### Delay duration

By default, the tooltip waits 700 milliseconds before opening after a pointer or focus interaction.

Use `delayDuration` to customize this delay.

```ts
const tooltip = useTooltip({
    delayDuration: 300,
})
```

The option accepts a number or a reactive ref.

Set it to `0` to open immediately.

Pointer events with `pointerType: 'touch'` do not open the tooltip. Focus interactions are still handled independently.

The delay only applies to pointer and focus interactions. Calling `actions.open()` opens the tooltip immediately.

### Closing delay

When the pointer leaves the trigger or the trigger loses focus, the tooltip closes after a short delay of 100 milliseconds.

The closing delay is currently fixed and cannot be configured.

The delay does not implement pointer tracking between the trigger and the content. The content bindings do not include pointer event handlers, so moving the pointer from the trigger to the content does not cancel the scheduled closing.

## Visibility

### Uncontrolled state

Use `defaultOpen` to define the initial visibility.

```ts
const tooltip = useTooltip({
    defaultOpen: true,
})

tooltip.actions.open()
tooltip.actions.close()
```

The default value is `false`.

### Controlled state

Pass `open` to control visibility externally. Provide `onOpenChange` to receive state change requests.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useTooltip } from '@lucentis/headless-ui-core'

const isOpen = ref(false)

const tooltip = useTooltip({
    open: isOpen,
    onOpenChange: (value) => {
        isOpen.value = value
    },
})
</script>
```

In controlled mode, changes are requested through `onOpenChange`. The owner of the external state must update it.

## Disabled state

Pass `disabled` to prevent the tooltip from opening.

```ts
const tooltip = useTooltip({
    disabled: true,
})
```

The option accepts a boolean or a reactive ref.

When disabled:

- Pointer and focus interactions cannot open the tooltip.
- Calling `actions.open()` has no effect and logs a development warning.
- Calling `actions.close()` remains allowed.

The current disabled state is exposed through `state.isDisabled`.

## Escape dismissal

By default, pressing Escape closes an open tooltip.

This behavior follows the global `closeOnEscape` configuration.

Use `closeOnEscape` to override the global setting for an individual tooltip.

```ts
const tooltip = useTooltip({
    closeOnEscape: false,
})
```

The option accepts a boolean or a reactive ref.

## Presence and animations

The API exposes two visibility-related properties:

| Property    | Description                                 |
| ----------- | ------------------------------------------- |
| `isOpen`    | Whether the tooltip is logically open.      |
| `isPresent` | Whether the tooltip should remain rendered. |

When the tooltip closes, `isOpen` becomes `false` immediately.

`isPresent` remains `true` for the configured `animationDuration`, allowing an exit transition to finish before the content is removed.

The duration is inherited from the global configuration. Its default value is `0`.

Use `isPresent` to control rendering when exit animations are needed.

## API

### `useTooltip(options?)`

| Option          | Type                       | Default              | Description                                                                 |
| --------------- | -------------------------- | -------------------- | --------------------------------------------------------------------------- |
| `open`          | `MaybeRef<boolean>`        | —                    | Controls visibility externally.                                             |
| `defaultOpen`   | `boolean`                  | `false`              | Initial visibility in uncontrolled mode.                                    |
| `onOpenChange`  | `(value: boolean) => void` | —                    | Called when visibility should change.                                       |
| `delayDuration` | `MaybeRef<number>`         | `700`                | Delay in milliseconds before opening through pointer or focus interactions. |
| `disabled`      | `MaybeRef<boolean>`        | `false`              | Prevents the tooltip from opening.                                          |
| `closeOnEscape` | `MaybeRef<boolean>`        | Global configuration | Overrides the global Escape dismissal setting.                              |

### State

| Property     | Type      | Description                                 |
| ------------ | --------- | ------------------------------------------- |
| `isOpen`     | `boolean` | Whether the tooltip is logically open.      |
| `isPresent`  | `boolean` | Whether the tooltip should remain rendered. |
| `isDisabled` | `boolean` | Whether the tooltip is disabled.            |

### Actions

| Action    | Description                                     |
| --------- | ----------------------------------------------- |
| `open()`  | Opens the tooltip immediately, without a delay. |
| `close()` | Closes the tooltip immediately.                 |

### Bindings

#### `bindings.trigger`

Returns the attributes and event handlers for the trigger element.

| Attribute / Event  | Description                                                    |
| ------------------ | -------------------------------------------------------------- |
| `data-state`       | `'open'` or `'closed'`.                                        |
| `aria-describedby` | References the tooltip content only while the tooltip is open. |
| `onPointerenter`   | Schedules tooltip opening, except for touch pointer events.    |
| `onPointerleave`   | Schedules tooltip closing.                                     |
| `onFocus`          | Schedules tooltip opening.                                     |
| `onBlur`           | Schedules tooltip closing.                                     |

#### `bindings.content`

Returns the attributes for the tooltip content element.

| Attribute    | Description                                             |
| ------------ | ------------------------------------------------------- |
| `id`         | Unique identifier referenced by the trigger while open. |
| `role`       | Always `'tooltip'`.                                     |
| `data-state` | `'open'` or `'closed'`.                                 |

## Related

- [Components: Tooltip](/components/tooltip)
- [Core configuration](/core/configuration)
- [Popover](/core/composables/popover)
- [Building custom components](/guides/building-custom-components)
