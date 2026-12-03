# State Utilities

State utilities provide reusable primitives for managing reactive values and their lifecycle.

They can be used independently or combined to build custom composables and components.

## `useControllableState`

`useControllableState` manages a value that can either be controlled externally or managed internally.

This pattern is useful when building reusable components that should support both approaches:

- **Uncontrolled:** the composable owns the state and updates it internally.
- **Controlled:** the parent owns the state and receives change requests through a callback.

### Usage

The following example demonstrates both modes:

::: code-group

```ts [useStepper.ts]
import { useControllableState } from '@lucentis/headless-ui-core'
import type { MaybeRef } from 'vue'

interface UseStepperOptions {
    value?: MaybeRef<number>
    defaultValue: number
    onChange?: (value: number) => void
}

export function useStepper(options: UseStepperOptions) {
    const { value, setValue } = useControllableState({
        value: options.value,
        defaultValue: options.defaultValue,
        onChange: options.onChange,
    })

    function next() {
        setValue(value.value + 1)
    }

    function previous() {
        setValue(Math.max(1, value.value - 1))
    }

    return {
        value,
        next,
        previous,
    }
}
```

```vue [Example.vue]
<script setup lang="ts">
import { ref } from 'vue'
import { useStepper } from './useStepper'

// The composable manages its own state.
const localStepper = useStepper({
    defaultValue: 1,
})

// The parent manages the state.
const currentStep = ref(1)

const controlledStepper = useStepper({
    value: currentStep,
    defaultValue: 1,
    onChange: (value) => {
        currentStep.value = value
    },
})
</script>

<template>
    <section>
        <h3>Uncontrolled</h3>
        <p>Step {{ localStepper.value }}</p>

        <button type="button" @click="localStepper.previous">Previous</button>
        <button type="button" @click="localStepper.next">Next</button>
    </section>

    <section>
        <h3>Controlled</h3>
        <p>Step {{ currentStep }}</p>

        <button type="button" @click="controlledStepper.previous">Previous</button>
        <button type="button" @click="controlledStepper.next">Next</button>
        <button type="button" @click="currentStep = 1">Reset from parent</button>
    </section>
</template>
```

:::

In the uncontrolled example, `useStepper` manages its own value. Calling `next` or `previous` updates it directly.

In the controlled example, the parent owns `currentStep`. The composable requests changes through `onChange`, and the parent updates the value. The parent can also change it independently, as shown by the reset button.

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

## `useOpenState`

`useOpenState` provides a specialized API for managing open and closed states.

It is built on top of `useControllableState` and also integrates `usePresence` to support closing animations.

### Usage

```vue
<script setup lang="ts">
import { useOpenState } from '@lucentis/headless-ui-core'

const disclosure = useOpenState({
    defaultOpen: false,
    animationDuration: 200,
})
</script>

<template>
    <button type="button" @click="disclosure.toggle">Toggle content</button>

    <div v-if="disclosure.isPresent" :data-state="disclosure.isOpen ? 'open' : 'closed'">Content</div>
</template>
```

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

## `usePresence`

`usePresence` manages whether an element should remain present while its state changes.

It is useful when an element needs to stay mounted briefly after being closed, for example to allow an exit animation to finish.

Unlike `useOpenState`, it does not manage the open state itself. It receives an existing reactive state and derives the presence from it.

### Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { usePresence } from '@lucentis/headless-ui-core'

const isOpen = ref(true)
const isPresent = usePresence(isOpen, 200)
</script>

<template>
    <button type="button" @click="isOpen = !isOpen">Toggle content</button>

    <div v-if="isPresent">Content</div>
</template>
```

When `isOpen` becomes `false`, `isPresent` remains `true` for 200 milliseconds before becoming `false`.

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

## `useDisabled`

`useDisabled` creates a computed disabled state from a boolean value or a Vue ref.

It is useful when the disabled state depends on other reactive values, without having to manage a separate ref manually.

### Usage

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisabled } from '@lucentis/headless-ui-core'

const email = ref('')

const isDisabled = useDisabled(computed(() => !email.value.trim()))
</script>

<template>
    <form>
        <label for="email">Email address</label>
        <input id="email" v-model="email" type="email" />

        <button type="submit" :disabled="isDisabled">Continue</button>
    </form>
</template>
```

The button stays disabled while the email field is empty. As soon as the value changes, the computed state updates automatically.

### API

#### `useDisabled(disabled?)`

| Parameter  | Type                | Default | Description                                              |
| ---------- | ------------------- | ------- | -------------------------------------------------------- |
| `disabled` | `MaybeRef<boolean>` | `false` | Boolean value or reactive source for the disabled state. |

Returns a `ComputedRef<boolean>`.

## Related

- [Interaction utilities](/core/utilities/interaction)
- [Accessibility utilities](/core/utilities/accessibility)
- [Core overview](/core/)
