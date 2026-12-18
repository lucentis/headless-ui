# Listbox

`useListbox` provides the state, actions and bindings for an accessible listbox.

`useListboxOption` registers individual options and connects them to their parent listbox. The listbox supports single and multiple selection.

## Import

```ts
import { useListbox, useListboxOption, provideListboxContext } from '@lucentis/headless-ui-core'
```

## Usage

Create a listbox with `useListbox` and register its options with `useListboxOption`. Pass the listbox API as the second argument to each option composable.

<ListboxExample />

## Composing components

When building separate components, provide the listbox API from the parent and let child components retrieve it through `useListboxContext()`.

**Listbox.vue**

```vue
<script setup lang="ts">
import { useListbox, provideListboxContext } from '@lucentis/headless-ui-core'

const listbox = useListbox()

provideListboxContext(listbox)
</script>

<template>
    <div :ref="listbox.rootRef" v-bind="listbox.bindings.root">
        <slot />
    </div>
</template>
```

**ListboxOption.vue**

```vue
<script setup lang="ts">
import { useListboxOption } from '@lucentis/headless-ui-core'

const props = defineProps<{ value: string }>()

const option = useListboxOption({ value: props.value })
</script>

<template>
    <div v-bind="option.bindings.root">
        <slot />
    </div>
</template>
```

**Usage.vue**

```vue
<template>
    <Listbox>
        <ListboxOption value="apple">Apple</ListboxOption>
        <ListboxOption value="banana">Banana</ListboxOption>
    </Listbox>
</template>
```

Each option must have a unique `value` within its listbox.

## API

### useListbox

#### Options

| Option          | Type                                   | Default      | Description                              |
| --------------- | -------------------------------------- | ------------ | ---------------------------------------- |
| `defaultValue`  | `string \| string[]`                   | `''` or `[]` | Initial selected value or values         |
| `value`         | `MaybeRef<string \| string[]>`         | —            | Controlled selected value or values      |
| `onValueChange` | `(value: string \| string[]) => void`  | —            | Called when the selection changes        |
| `multiple`      | `boolean`                              | `false`      | Enables multiple selection               |
| `disabled`      | `MaybeRef<boolean>`                    | `false`      | Disables the listbox                     |
| `orientation`   | `MaybeRef<'horizontal' \| 'vertical'>` | `'vertical'` | Sets the keyboard navigation orientation |

The `multiple` option is resolved when the composable is initialized. It is not reactive.

When `multiple` is enabled, the default value is an empty array. Otherwise, it is an empty string.

#### State

| Property         | Type                         | Description                           |
| ---------------- | ---------------------------- | ------------------------------------- |
| `value`          | `string \| string[]`         | Currently selected value or values    |
| `highlightValue` | `string \| null`             | Value of the highlighted option       |
| `isDisabled`     | `boolean`                    | Whether the listbox is disabled       |
| `isMultiple`     | `boolean`                    | Whether multiple selection is enabled |
| `orientation`    | `'horizontal' \| 'vertical'` | Current navigation orientation        |

#### Actions

| Action                 | Description                             |
| ---------------------- | --------------------------------------- |
| `select(value)`        | Selects an option                       |
| `deselect(value)`      | Deselects an option                     |
| `toggle(value)`        | Toggles an option's selection           |
| `highlight(value)`     | Highlights an option by its value       |
| `highlightFirst()`     | Highlights the first enabled option     |
| `highlightLast()`      | Highlights the last enabled option      |
| `highlightNext()`      | Highlights the next enabled option      |
| `highlightPrev()`      | Highlights the previous enabled option  |
| `isSelected(value)`    | Checks whether an option is selected    |
| `isHighlighted(value)` | Checks whether an option is highlighted |

In single-selection mode, `toggle(value)` does not clear an already selected option. Use `deselect(value)` to clear the selection.

#### Bindings

**`bindings.root`**

| Attribute / Event       | Description                                 |
| ----------------------- | ------------------------------------------- |
| `id`                    | Generated listbox ID                        |
| `role`                  | `listbox`                                   |
| `aria-multiselectable`  | Set to `true` in multiple mode              |
| `aria-disabled`         | Set when the listbox is disabled            |
| `aria-activedescendant` | References the highlighted option, when any |
| `aria-orientation`      | Set to `horizontal` in horizontal mode      |
| `data-orientation`      | Current orientation                         |
| `data-disabled`         | Present when disabled                       |
| `tabindex`              | `0`                                         |
| `onKeydown`             | Handles keyboard navigation and selection   |

#### Refs

| Ref       | Description                        |
| --------- | ---------------------------------- |
| `rootRef` | Attach to the listbox root element |

The root ref is also used to focus the listbox when an option is clicked.

### useListboxOption

#### Options

| Option     | Type                          | Default  | Description          |
| ---------- | ----------------------------- | -------- | -------------------- |
| `value`    | `string`                      | Required | Unique option value  |
| `disabled` | `MaybeRef<boolean>`           | `false`  | Disables the option  |
| `onClick`  | `(event: MouseEvent) => void` | —        | Custom click handler |

The optional second argument accepts a `ListboxApi`. If omitted, the composable retrieves the parent listbox through `useListboxContext()`.

#### State

| Property        | Type      | Description                       |
| --------------- | --------- | --------------------------------- |
| `isSelected`    | `boolean` | Whether the option is selected    |
| `isHighlighted` | `boolean` | Whether the option is highlighted |
| `isDisabled`    | `boolean` | Whether the option is disabled    |

#### Bindings

**`bindings.root`**

| Attribute / Event  | Description                                             |
| ------------------ | ------------------------------------------------------- |
| `id`               | Generated option ID                                     |
| `role`             | `option`                                                |
| `aria-selected`    | Reflects the selected state                             |
| `aria-disabled`    | Indicates whether the option is disabled                |
| `data-disabled`    | Present when disabled                                   |
| `data-highlighted` | Present when highlighted                                |
| `data-selected`    | Present when selected                                   |
| `onMousedown`      | Prevents the default mouse focus behavior               |
| `onClick`          | Focuses the listbox and toggles the option when enabled |
| `onPointerenter`   | Highlights the option                                   |

Options are registered when mounted and unregistered when unmounted.

The custom `onClick` handler runs even when the option is disabled. Calling `event.preventDefault()` prevents the default selection behavior.

## Keyboard interaction

Keyboard navigation depends on the listbox orientation.

| Key          | Vertical                  | Horizontal                |
| ------------ | ------------------------- | ------------------------- |
| `ArrowDown`  | Next option               | —                         |
| `ArrowUp`    | Previous option           | —                         |
| `ArrowRight` | —                         | Next option               |
| `ArrowLeft`  | —                         | Previous option           |
| `Home`       | First option              | First option              |
| `End`        | Last option               | Last option               |
| `Enter`      | Toggle highlighted option | Toggle highlighted option |
| `Space`      | Toggle highlighted option | Toggle highlighted option |

Keyboard navigation skips disabled options.

## Disabled options

Disabled options:

- Receive `aria-disabled="true"` and `data-disabled`.
- Are skipped during keyboard navigation.
- Can still be highlighted with the pointer.
- Cannot be selected.

Disabling the listbox also disables all its options.

## Selection

In single-selection mode, selecting an option replaces the previous selection. Calling `toggle()` on the already selected option does not clear the selection; use `deselect()` to clear it.

In multiple-selection mode, selecting an option adds it to the selected values. Selecting it again removes it.

The `value` state and `onValueChange` callback use a string in single-selection mode and an array of strings in multiple-selection mode.
