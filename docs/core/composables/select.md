# Select

`useSelect` provides the state, actions and bindings for an accessible select.

`useSelectOption` registers individual options and connects them to their parent select.

## Import

```ts
import { useSelect, useSelectOption, provideSelectContext } from '@lucentis/headless-ui-core'
```

## Usage

Create a select with `useSelect` and register its options with `useSelectOption`. Pass the select API as the second argument to each option composable.

<SelectExample />

## Composing components

When building separate components, provide the select API from the parent and let child components retrieve it through `useSelectContext()`.

**Select.vue**

```vue
<script setup lang="ts">
import { useSelect, provideSelectContext } from '@lucentis/headless-ui-core'

const select = useSelect()

provideSelectContext(select)
</script>

<template>
    <button :ref="select.triggerRef" v-bind="select.bindings.trigger">
        {{ select.state.selectedLabel ?? select.state.placeholder }}
    </button>

    <div v-if="select.state.isPresent" :ref="select.contentRef" v-bind="select.bindings.content">
        <slot />
    </div>
</template>
```

**SelectOption.vue**

```vue
<script setup lang="ts">
import { useSelectOption } from '@lucentis/headless-ui-core'

const props = defineProps<{
    value: string
    label: string
}>()

const option = useSelectOption({
    value: props.value,
    label: props.label,
})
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
    <Select>
        <SelectOption value="apple" label="Apple"> Apple </SelectOption>

        <SelectOption value="banana" label="Banana"> Banana </SelectOption>
    </Select>
</template>
```

Each option must have a unique `value` and a `label`. The label is exposed through `state.selectedLabel` when the option is selected.

## API

### useSelect

#### Options

| Option          | Type                       | Default | Description                                  |
| --------------- | -------------------------- | ------- | -------------------------------------------- |
| `defaultValue`  | `string`                   | `''`    | Initial selected value                       |
| `value`         | `MaybeRef<string>`         | —       | Controlled selected value                    |
| `onValueChange` | `(value: string) => void`  | —       | Called when the selected value should change |
| `defaultOpen`   | `boolean`                  | `false` | Initial open state                           |
| `open`          | `MaybeRef<boolean>`        | —       | Controlled open state                        |
| `onOpenChange`  | `(value: boolean) => void` | —       | Called when the open state should change     |
| `disabled`      | `MaybeRef<boolean>`        | `false` | Disables the select                          |
| `placeholder`   | `MaybeRef<string>`         | —       | Placeholder exposed through the select state |

When `value` or `open` is provided, the corresponding state is controlled. Provide the matching change callback to handle requested updates.

#### State

| Property         | Type                  | Description                                                  |
| ---------------- | --------------------- | ------------------------------------------------------------ |
| `value`          | `string`              | Currently selected value                                     |
| `selectedLabel`  | `string \| null`      | Label of the selected option, or `null` when unavailable     |
| `highlightValue` | `string \| null`      | Value of the highlighted option                              |
| `isOpen`         | `boolean`             | Whether the select is open                                   |
| `isPresent`      | `boolean`             | Whether the content is present, including its exit animation |
| `isDisabled`     | `boolean`             | Whether the select is disabled                               |
| `placeholder`    | `string \| undefined` | Placeholder text                                             |

#### Actions

| Action                 | Description                                                |
| ---------------------- | ---------------------------------------------------------- |
| `open()`               | Opens the select                                           |
| `close()`              | Closes the select                                          |
| `toggle()`             | Toggles the select                                         |
| `select(value)`        | Selects a registered, enabled option and closes the select |
| `highlight(value)`     | Highlights an option by its value                          |
| `highlightFirst()`     | Highlights the first enabled option                        |
| `highlightLast()`      | Highlights the last enabled option                         |
| `highlightNext()`      | Highlights the next enabled option                         |
| `highlightPrev()`      | Highlights the previous enabled option                     |
| `isSelected(value)`    | Checks whether an option is selected                       |
| `isHighlighted(value)` | Checks whether an option is highlighted                    |

#### Bindings

**`bindings.trigger`**

| Attribute / Event       | Description                                          |
| ----------------------- | ---------------------------------------------------- |
| `id`                    | Generated trigger ID                                 |
| `role`                  | `combobox`                                           |
| `aria-haspopup`         | `listbox`                                            |
| `aria-expanded`         | Reflects the open state                              |
| `aria-controls`         | References the select content                        |
| `aria-activedescendant` | References the highlighted option while open, if any |
| `aria-disabled`         | Indicates whether the select is disabled             |
| `disabled`              | Native disabled attribute                            |
| `data-disabled`         | Present when disabled                                |
| `data-state`            | `open` or `closed`                                   |
| `onClick`               | Toggles the select                                   |
| `onKeydown`             | Handles keyboard interaction                         |

**`bindings.content`**

| Attribute / Event | Description            |
| ----------------- | ---------------------- |
| `id`              | Generated content ID   |
| `role`            | `listbox`              |
| `aria-labelledby` | References the trigger |
| `data-state`      | `open` or `closed`     |

The trigger keeps focus while the select is open. The active option is communicated through `aria-activedescendant` on the trigger.

#### Refs

| Ref          | Description                          |
| ------------ | ------------------------------------ |
| `triggerRef` | Attach to the trigger element        |
| `contentRef` | Attach to the select content element |

These refs are used for outside-click handling. They do not move focus into the content: keyboard interaction remains on the trigger.

### useSelectOption

#### Options

| Option     | Type                          | Default  | Description                             |
| ---------- | ----------------------------- | -------- | --------------------------------------- |
| `value`    | `string`                      | Required | Unique option value                     |
| `label`    | `string`                      | Required | Option label exposed as `selectedLabel` |
| `disabled` | `MaybeRef<boolean>`           | `false`  | Disables the option                     |
| `onClick`  | `(event: MouseEvent) => void` | —        | Custom click handler                    |

The optional second argument accepts a `SelectApi`. If omitted, the composable retrieves the parent select through `useSelectContext()`.

#### State

| Property        | Type      | Description                       |
| --------------- | --------- | --------------------------------- |
| `isSelected`    | `boolean` | Whether the option is selected    |
| `isHighlighted` | `boolean` | Whether the option is highlighted |
| `isDisabled`    | `boolean` | Whether the option is disabled    |

#### Bindings

**`bindings.root`**

| Attribute / Event  | Description                               |
| ------------------ | ----------------------------------------- |
| `id`               | Generated option ID                       |
| `role`             | `option`                                  |
| `aria-selected`    | Reflects the selected state               |
| `aria-disabled`    | Indicates whether the option is disabled  |
| `data-disabled`    | Present when disabled                     |
| `data-highlighted` | Present when highlighted                  |
| `data-selected`    | Present when selected                     |
| `onMousedown`      | Prevents the default mouse focus behavior |
| `onClick`          | Selects the option when enabled           |
| `onPointerenter`   | Highlights the option                     |

Options are registered when mounted and unregistered when unmounted.

The custom `onClick` handler runs even when the option is disabled. Calling `event.preventDefault()` prevents the default selection behavior.

## Keyboard interaction

Keyboard interaction is handled on the trigger. Focus remains on the trigger while navigating the options.

| Key         | Behavior                                                                                                                                 |
| ----------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `ArrowDown` | Opens the select and highlights the selected option, or first option if none is selected. When open, highlights the next enabled option. |
| `ArrowUp`   | Opens the select and highlights the first enabled option. When open, highlights the previous enabled option.                             |
| `Home`      | Opens the select and highlights the first enabled option.                                                                                |
| `End`       | Opens the select and highlights the last enabled option.                                                                                 |
| `Enter`     | Opens the select when closed. When open, selects the highlighted option.                                                                 |
| `Space`     | Opens the select when closed. When open, selects the highlighted option.                                                                 |
| `Tab`       | Selects the highlighted option when possible, then closes the select and allows normal focus navigation.                                 |
| `Escape`    | Closes the select when `closeOnEscape` is enabled.                                                                                       |

Navigation skips disabled options.

## Disabled options

Disabled options:

- Receive `aria-disabled="true"` and `data-disabled`.
- Are skipped during keyboard navigation.
- Can still be highlighted with the pointer.
- Cannot be selected.

Disabling the select also disables all its options.

## Configuration

`useSelect` uses the global configuration:

| Option                | Default | Description                             |
| --------------------- | ------- | --------------------------------------- |
| `closeOnEscape`       | `true`  | Controls closing with Escape            |
| `closeOnOutsideClick` | `true`  | Controls closing after an outside click |
| `animationDuration`   | `0`     | Controls the presence duration          |

See [Configuration](/core/configuration) for details.
