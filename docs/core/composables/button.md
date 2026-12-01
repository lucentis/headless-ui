# Button

`useButton` provides the disabled state and the corresponding attributes for a button-like element.

It can be used with a native HTML button or with another element that should expose disabled semantics.

## Import

```ts
import { useButton } from '@lucentis/headless-ui-core'
```

## Usage

```vue
<script setup lang="ts">
import { useButton } from '@lucentis/headless-ui-core'

const button = useButton()
</script>

<template>
    <button v-bind="button.bindings.root">Save changes</button>
</template>
```

## Disabled state

Pass the `disabled` option to control the disabled state.

```ts
const button = useButton({
    disabled: true,
})

console.log(button.state.isDisabled) // true
```

The option accepts a boolean or a Vue ref. When a ref is provided, the state updates reactively.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useButton } from '@lucentis/headless-ui-core'

const isDisabled = ref(false)

const button = useButton({
    disabled: isDisabled,
})
</script>

<template>
    <button v-bind="button.bindings.root">Save changes</button>

    <button @click="isDisabled = !isDisabled">Toggle disabled</button>
</template>
```

## API

### `useButton(options?)`

| Option     | Type                | Default | Description                              |
| ---------- | ------------------- | ------- | ---------------------------------------- |
| `disabled` | `MaybeRef<boolean>` | `false` | Controls whether the button is disabled. |

### State

| Property     | Type      | Description                     |
| ------------ | --------- | ------------------------------- |
| `isDisabled` | `boolean` | Whether the button is disabled. |

### Actions

No actions are provided.

### Bindings

#### `bindings.root`

Returns the attributes to bind to the button-like element.

| Attribute       | Value when enabled | Value when disabled |
| --------------- | ------------------ | ------------------- |
| `disabled`      | `undefined`        | `true`              |
| `aria-disabled` | `undefined`        | `true`              |
| `data-disabled` | `undefined`        | `""`                |

The `disabled` attribute provides native behavior on elements that support it. The `aria-disabled` attribute exposes the disabled state to assistive technologies, while `data-disabled` can be used for styling.

## Using a non-native element

The bindings can also be applied to a non-native element.

```vue
<div role="button" tabindex="0" v-bind="button.bindings.root">
  Custom button
</div>
```

`useButton` only exposes disabled semantics. It does not add keyboard interaction, click handling, or focus management to custom elements. Those behaviors must be implemented separately.

## Related

- [Components: Button](/components/button)
- [Core overview](/core/)
- [Building custom components](/guides/building-custom-components)
