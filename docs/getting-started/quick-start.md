# Quick Start

This guide walks you through your first use of Lucentis Headless UI.

You will create a simple button using the Components package, then use the underlying Core composable directly.

## Using Components

The Components package provides ready-to-use Vue components.

### 1. Import the Button component

Import `Button` from the package and use it in your template:

```vue
<script setup lang="ts">
import { Button } from '@lucentis/headless-ui'
</script>

<template>
    <Button class="button">Save changes</Button>
</template>

<style scoped>
.button {
    padding: 0.5rem 1rem;
    border: 1px solid #cbd5e1;
    border-radius: 0.375rem;
    background: white;
    color: #0f172a;
    cursor: pointer;
}

.button:hover {
    background: #f1f5f9;
}
</style>
```

The component provides the button behavior and native button element. You remain in control of its appearance.

### 2. Use native button attributes

`Button` supports the native `disabled` and `type` attributes:

```vue
<script setup lang="ts">
import { Button } from '@lucentis/headless-ui'
</script>

<template>
    <Button disabled>Saving...</Button>

    <Button type="submit">Submit</Button>
</template>
```

The default button type is `button`. Set `type="submit"` when the button should submit a form.

## Using Core directly

You can also use Core without importing a ready-to-use component.

Core composables expose three parts:

- `state` — reactive information about the current behavior.
- `actions` — operations available to control the behavior.
- `bindings` — attributes and event handlers to apply to your elements.

### 1. Import the composable

Use `useButton` to create a button API:

```vue
<script setup lang="ts">
import { useButton } from '@lucentis/headless-ui-core'

const button = useButton()
</script>

<template>
    <button v-bind="button.bindings.root">Save changes</button>
</template>
```

The `bindings.root` object provides the attributes needed to reflect the button's disabled state.

### 2. Control its state

The `useButton` composable accepts a `disabled` option:

```ts
const button = useButton({
    disabled: true,
})
```

You can also provide a reactive value. The composable will keep its state and bindings synchronized with it:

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

::: tip Bindings are not limited to native elements
Core exposes the attributes through `bindings.root`, so you can apply them to your own elements and component structures.
:::

## What's next?

You now have the basics of both approaches:

- **[Core](/core/)** — explore the composable APIs and build your own components.
- **[Components](/components/)** — explore the ready-to-use Vue components.
- **[Guides](/guides/)** — learn about composition, controlled state, and accessibility.
