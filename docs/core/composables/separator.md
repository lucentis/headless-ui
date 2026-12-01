# Separator

`useSeparator` provides the semantics and attributes for a separator between sections of content.

It supports horizontal and vertical orientations, as well as decorative separators that should be ignored by assistive technologies.

## Import

```ts
import { useSeparator } from '@lucentis/headless-ui-core'
```

## Usage

```vue
<script setup lang="ts">
import { useSeparator } from '@lucentis/headless-ui-core'

const separator = useSeparator()
</script>

<template>
    <div v-bind="separator.bindings.root" />
</template>
```

By default, the separator is horizontal and exposed to assistive technologies with `role="separator"`.

## Orientation

Use the `orientation` option to specify the separator's orientation.

```ts
const separator = useSeparator({
    orientation: 'vertical',
})

console.log(separator.state.orientation) // 'vertical'
```

The option accepts a boolean-independent value of `'horizontal'` or `'vertical'`, and can be a reactive ref.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useSeparator } from '@lucentis/headless-ui-core'

const orientation = ref<'horizontal' | 'vertical'>('horizontal')

const separator = useSeparator({
    orientation,
})
</script>

<template>
    <div v-bind="separator.bindings.root" />

    <button @click="orientation = orientation === 'horizontal' ? 'vertical' : 'horizontal'">Toggle orientation</button>
</template>
```

## Decorative separators

Set `decorative` to `true` when the separator is purely visual and should not be announced by assistive technologies.

```ts
const separator = useSeparator({
    decorative: true,
})
```

A decorative separator receives `role="none"` instead of `role="separator"`.

## API

### `useSeparator(options?)`

| Option        | Type                                   | Default        | Description                          |
| ------------- | -------------------------------------- | -------------- | ------------------------------------ |
| `orientation` | `MaybeRef<'horizontal' \| 'vertical'>` | `'horizontal'` | Defines the separator orientation.   |
| `decorative`  | `MaybeRef<boolean>`                    | `false`        | Whether the separator is decorative. |

### State

| Property       | Type                         | Description                          |
| -------------- | ---------------------------- | ------------------------------------ |
| `orientation`  | `'horizontal' \| 'vertical'` | Current orientation.                 |
| `isDecorative` | `boolean`                    | Whether the separator is decorative. |

### Actions

No actions are provided.

### Bindings

#### `bindings.root`

Returns the attributes to bind to the separator element.

| Attribute          | Description                                                                     |
| ------------------ | ------------------------------------------------------------------------------- |
| `role`             | `'separator'` for semantic separators, or `'none'` for decorative ones.         |
| `aria-orientation` | Set to `'vertical'` for vertical, non-decorative separators. Omitted otherwise. |
| `data-orientation` | Always reflects the current orientation.                                        |

For horizontal separators, `aria-orientation` is omitted because horizontal is the implicit default for the separator role.

For decorative separators, `aria-orientation` is omitted because the element has no separator semantics.

## Related

- [Components: Separator](/components/separator)
- [Core overview](/core/)
- [Building custom components](/guides/building-custom-components)
