# State Utilities

State utilities provide reusable primitives for managing reactive values and their lifecycle.

They can be used independently or combined to build custom composables and components.

## `useDisabled`

`useDisabled` creates a computed disabled state from a boolean value or a Vue ref.

It is useful when the disabled state depends on other reactive values, without having to manage a separate ref manually.

### Usage

The example below derives the disabled state from the email field. Try entering a value to see the button become enabled.

<UseDisabledExample />

The button stays disabled while the email field is empty. As soon as the value changes, the computed state updates automatically.

### API

#### `useDisabled(disabled?)`

| Parameter  | Type                | Default | Description                                              |
| ---------- | ------------------- | ------- | -------------------------------------------------------- |
| `disabled` | `MaybeRef<boolean>` | `false` | Boolean value or reactive source for the disabled state. |

Returns a `ComputedRef<boolean>`.

## `useControllableState`

`useControllableState` manages a value that can either be controlled externally or managed internally.

This pattern is useful when building reusable components that should support both approaches:

- **Uncontrolled:** the composable owns the state and updates it internally.
- **Controlled:** the parent owns the state and receives change requests through a callback.

### Usage

The example below shows both modes side by side. Try changing each counter, then use **Reset from parent** to update the controlled value directly.

<UseControllableStateExample />

In the uncontrolled example, `useControllableState` manages its own value. Calling `setValue` updates it internally.

In the controlled example, the parent owns `controlledValue`. The composable requests changes through `onChange`, and the parent updates the value. The parent can also change it independently.

::: tip Reactive values
useControllableState returns a ComputedRef for value.

Destructuring the returned object exposes the ref as a top-level binding in `<script setup>`, allowing Vue to automatically unwrap it in templates.

If you keep the result in an object, nested refs are not automatically unwrapped in templates. You must access .value in JavaScript or wrap the object with reactive() to unwrap its nested refs.
:::

### API

#### `useControllableState(options)`

| Option         | Type                 | Description                                             |
| -------------- | -------------------- | ------------------------------------------------------- |
| `value`        | `MaybeRef<T>`        | External value. When provided, the state is controlled. |
| `defaultValue` | `T`                  | Initial value used when the state is uncontrolled.      |
| `onChange`     | `(value: T) => void` | Called when a different value is requested.             |

#### Return value

| Property   | Type                | Description                     |
| ---------- | ------------------- | ------------------------------- |
| `value`    | `ComputedRef<T>`    | Current reactive value.         |
| `setValue` | `(next: T) => void` | Requests a change to the value. |

::: warning Controlled state requires a callback
When `value` is provided, `setValue` does not update the internal state. The parent must update the external value through `onChange`.

If no callback is provided, the requested change is ignored and a development warning is emitted.
:::

`onChange` is also called when an uncontrolled value changes. This makes it possible to observe changes without taking ownership of the state.

## `usePresence`

`usePresence` manages whether an element should remain present while its state changes.

It is useful when an element needs to stay mounted briefly after being closed, for example to allow an exit animation to finish.

Unlike `useOpenState`, it does not manage the open state itself. It receives an existing reactive state and derives the presence from it.

### Usage

In this example, the open state is managed separately. `usePresence` only determines whether the content should remain mounted.

Toggle the content and observe how `isPresent` stays `true` briefly after `isOpen` becomes `false`.

<UsePresenceExample />

When `isOpen` becomes `false`, `isPresent` remains `true` for the configured duration before becoming `false`.

When `isOpen` becomes `true`, presence is restored immediately.

If the state changes again before the closing delay finishes, the previous pending timer is cleared.

### API

#### `usePresence(isOpen, animationDuration?)`

| Parameter           | Type                                   | Default | Description                                                 |
| ------------------- | -------------------------------------- | ------- | ----------------------------------------------------------- |
| `isOpen`            | `Ref<boolean> \| ComputedRef<boolean>` | —       | Reactive state that determines whether the element is open. |
| `animationDuration` | `number`                               | `0`     | Time in milliseconds to remain present after closing.       |

Returns a `Ref<boolean>` indicating whether the element should remain rendered.

::: info Lifecycle
Any pending closing timer is cleared when the composable is unmounted.
:::

## `useOpenState`

`useOpenState` provides a specialized API for managing open and closed states.

It is built on top of `useControllableState` and also integrates `usePresence` to support closing animations.

### Usage

The example below keeps the content mounted while its closing transition runs. Toggle the content and observe how `isOpen` and `isPresent` differ during the closing animation.

<UseOpenStateExample />

`isOpen` represents the logical open state, while `isPresent` indicates whether the content should remain rendered.

When closing, `isPresent` stays `true` for the configured animation duration before becoming `false`. This gives the element time to complete its exit animation before being removed.

### API

#### `useOpenState(options?)`

| Option              | Type                       | Default | Description                                                     |
| ------------------- | -------------------------- | ------- | --------------------------------------------------------------- |
| `open`              | `MaybeRef<boolean>`        | —       | External open state. When provided, the state is controlled.    |
| `defaultOpen`       | `boolean`                  | `false` | Initial open state when uncontrolled.                           |
| `onOpenChange`      | `(value: boolean) => void` | —       | Called when the open state changes.                             |
| `animationDuration` | `number`                   | `0`     | Time in milliseconds to keep the content present after closing. |

#### State

| Property    | Type                   | Description                                 |
| ----------- | ---------------------- | ------------------------------------------- |
| `isOpen`    | `ComputedRef<boolean>` | Whether the content is logically open.      |
| `isPresent` | `Ref<boolean>`         | Whether the content should remain rendered. |

#### Actions

| Action           | Description                     |
| ---------------- | ------------------------------- |
| `open()`         | Requests the open state.        |
| `close()`        | Requests the closed state.      |
| `toggle()`       | Toggles the current open state. |
| `setOpen(value)` | Requests a specific open state. |

::: tip Controlled mode
When using `open`, provide `onOpenChange` to update the external state. The same controlled-state rules as `useControllableState` apply.
:::

## Related

- [Interaction utilities](/core/utilities/interaction)
- [Accessibility utilities](/core/utilities/accessibility)
- [Core overview](/core/)
