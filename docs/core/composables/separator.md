# Separator

`useSeparator` provides the semantics and attributes for a separator between sections of content.

It supports horizontal and vertical orientations, as well as decorative separators that do not need separator semantics.

## Import

```ts
import { useSeparator } from '@lucentis/headless-ui-core'
```

## Usage

The example below demonstrates both orientations and the decorative option.

<SeparatorExample />

By default, the separator is horizontal and exposed to assistive technologies with `role="separator"`.

## Orientation

Use the `orientation` option to specify the separator's orientation. It accepts either `'horizontal'` or `'vertical'`.

```ts
const separator = useSeparator({
    orientation: 'vertical',
})

console.log(separator.state.orientation) // 'vertical'
```

The option also accepts a reactive ref. Changes to the ref are reflected in the state and bindings.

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

    <button type="button" @click="orientation = orientation === 'horizontal' ? 'vertical' : 'horizontal'">
        Toggle orientation
    </button>
</template>
```

## Decorative separators

Set `decorative` to `true` when the separator is purely visual and does not convey meaningful structure.

```ts
const separator = useSeparator({
    decorative: true,
})
```

A decorative separator receives `role="none"` instead of `role="separator"`. This removes its separator semantics.

Keep the default semantic role when the separator conveys a meaningful division between sections.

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

::: info ARIA orientation
For horizontal separators, `aria-orientation` is omitted because horizontal is the implicit default for the separator role.

For decorative separators, `aria-orientation` is omitted because the element has no separator semantics.
:::

## Related

- [Components: Separator](/components/separator)
- [Core overview](/core/)
- [Building custom components](/guides/building-custom-components)
