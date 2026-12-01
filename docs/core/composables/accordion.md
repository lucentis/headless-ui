# Accordion

The Accordion API provides the state and behavior for a collection of expandable items.

It is composed of two composables:

- `useAccordion` manages the overall accordion state and configuration.
- `useAccordionItem` manages an individual item and its trigger and content bindings.

The API supports single and multiple expansion modes, controlled and uncontrolled state, and disabled items.

## Import

```ts
import { useAccordion, useAccordionItem } from '@lucentis/headless-ui-core'
```

## Usage

Create an accordion instance with `useAccordion`, then create an item with `useAccordionItem`.

```vue
<script setup lang="ts">
import { useAccordion, useAccordionItem } from '@lucentis/headless-ui-core'

const accordion = useAccordion()

const firstItem = useAccordionItem(
    {
        value: 'first',
    },
    accordion,
)

const secondItem = useAccordionItem(
    {
        value: 'second',
    },
    accordion,
)
</script>

<template>
    <section>
        <div>
            <button v-bind="firstItem.bindings.trigger">First item</button>

            <div v-if="firstItem.state.isPresent" v-bind="firstItem.bindings.content">First item content</div>
        </div>

        <div>
            <button v-bind="secondItem.bindings.trigger">Second item</button>

            <div v-if="secondItem.state.isPresent" v-bind="secondItem.bindings.content">Second item content</div>
        </div>
    </section>
</template>
```

Each item must have a unique, stable `value` identifying it within the accordion.

You can also omit the second argument of `useAccordionItem` when the accordion API has been provided through Vue's component context. See [Composition](/guides/composition).

## Expansion modes

The `type` option determines how many items can be expanded simultaneously.

### Single

The default mode is `single`. Only one item can be expanded at a time.

The accordion value is a string identifying the expanded item. An empty string means no item is expanded.

```ts
const accordion = useAccordion({
    type: 'single',
    defaultValue: 'first',
})
```

Expanding another item automatically replaces the current value.

### Multiple

Use `multiple` to allow several items to remain expanded.

The accordion value is an array of item values.

```ts
const accordion = useAccordion({
    type: 'multiple',
    defaultValue: ['first', 'second'],
})
```

Expanding or collapsing an item adds or removes its value from the array.

The default value is an empty array in multiple mode.

## Controlled state

Pass `value` to control the expanded items externally. Provide `onValueChange` to receive state change requests.

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useAccordion, useAccordionItem } from '@lucentis/headless-ui-core'

const value = ref<string | string[]>('first')

const accordion = useAccordion({
    type: 'single',
    value,
    onValueChange: (nextValue) => {
        value.value = nextValue
    },
})

const firstItem = useAccordionItem(
    {
        value: 'first',
    },
    accordion,
)
</script>

<template>
    <button v-bind="firstItem.bindings.trigger">First item</button>

    <div v-if="firstItem.state.isPresent" v-bind="firstItem.bindings.content">First item content</div>
</template>
```

In controlled mode, changes are requested through `onValueChange`. The owner of the external state must update it.

The expected value shape depends on the expansion mode:

| Mode       | Value type |
| ---------- | ---------- |
| `single`   | `string`   |
| `multiple` | `string[]` |

Providing a value with the wrong shape logs a development warning.

## Disabled state

### Disable the entire accordion

Pass `disabled` to `useAccordion` to disable every item.

```ts
const accordion = useAccordion({
    disabled: true,
})
```

### Disable an individual item

Pass `disabled` to `useAccordionItem` to disable only that item.

```ts
const item = useAccordionItem(
    {
        value: 'first',
        disabled: true,
    },
    accordion,
)
```

Both options accept a boolean or a reactive ref.

A disabled item:

- Exposes `aria-disabled` and `data-disabled` on its trigger.
- Cannot be toggled through its trigger.
- Cannot be expanded, collapsed or toggled through its actions.

Calling a blocked action logs a development warning.

## Item actions

Each item exposes actions to change its expansion state.

```ts
item.actions.expand()
item.actions.collapse()
item.actions.toggle()

const expanded = item.actions.isExpanded('first')
```

The accordion itself also exposes actions that accept an item value:

```ts
accordion.actions.expand('first')
accordion.actions.collapse('first')
accordion.actions.toggle('first')

const expanded = accordion.actions.isExpanded('first')
```

## Trigger click handling

Use `onTriggerClick` to run custom logic before the built-in toggle behavior.

```ts
const item = useAccordionItem(
    {
        value: 'first',
        onTriggerClick: (event) => {
            if (!canToggle.value) {
                event.preventDefault()
            }
        },
    },
    accordion,
)
```

Calling `event.preventDefault()` cancels the toggle.

## Presence and animations

Each item exposes two visibility-related properties:

| Property     | Description                                 |
| ------------ | ------------------------------------------- |
| `isExpanded` | Whether the item is logically expanded.     |
| `isPresent`  | Whether its content should remain rendered. |

When an item collapses, `isExpanded` becomes `false` immediately.

`isPresent` remains `true` for the configured `animationDuration`, allowing an exit transition to finish before the content is removed.

The duration is inherited from the global configuration. Its default value is `0`.

Use `isPresent` to control content rendering when exit animations are needed.

## API

### `useAccordion(options?)`

| Option          | Type                                  | Default      | Description                                   |
| --------------- | ------------------------------------- | ------------ | --------------------------------------------- |
| `type`          | `MaybeRef<'single' \| 'multiple'>`    | `'single'`   | Defines the expansion mode.                   |
| `defaultValue`  | `string \| string[]`                  | `''` or `[]` | Initial expanded value in uncontrolled mode.  |
| `value`         | `MaybeRef<string \| string[]>`        | —            | Controls the expanded value externally.       |
| `onValueChange` | `(value: string \| string[]) => void` | —            | Called when the expanded value should change. |
| `disabled`      | `MaybeRef<boolean>`                   | `false`      | Disables every item in the accordion.         |

### Accordion state

| Property     | Type                     | Description                               |
| ------------ | ------------------------ | ----------------------------------------- |
| `value`      | `string \| string[]`     | Current expanded value.                   |
| `type`       | `'single' \| 'multiple'` | Current expansion mode.                   |
| `isDisabled` | `boolean`                | Whether the entire accordion is disabled. |

### Accordion actions

| Action                  | Description                                     |
| ----------------------- | ----------------------------------------------- |
| `expand(itemValue)`     | Expands the specified item.                     |
| `collapse(itemValue)`   | Collapses the specified item.                   |
| `toggle(itemValue)`     | Toggles the specified item.                     |
| `isExpanded(itemValue)` | Returns whether the specified item is expanded. |

### `useAccordionItem(options, accordion?)`

| Option           | Type                          | Default  | Description                                           |
| ---------------- | ----------------------------- | -------- | ----------------------------------------------------- |
| `value`          | `string`                      | Required | Stable identifier for the item.                       |
| `disabled`       | `MaybeRef<boolean>`           | `false`  | Disables this item.                                   |
| `onTriggerClick` | `(event: MouseEvent) => void` | —        | Called before the trigger's built-in toggle behavior. |

The optional `accordion` argument accepts an existing `AccordionApi`. When omitted, the composable retrieves the parent accordion through Vue's injection context.

### Item state

| Property     | Type      | Description                                                                         |
| ------------ | --------- | ----------------------------------------------------------------------------------- |
| `isExpanded` | `boolean` | Whether this item is expanded.                                                      |
| `isPresent`  | `boolean` | Whether its content should remain rendered.                                         |
| `isDisabled` | `boolean` | Whether this item is disabled, either individually or through its parent accordion. |

### Item actions

| Action       | Description          |
| ------------ | -------------------- |
| `expand()`   | Expands this item.   |
| `collapse()` | Collapses this item. |
| `toggle()`   | Toggles this item.   |

### Item bindings

#### `bindings.trigger`

Returns the attributes and click handler for the trigger element.

| Attribute       | Description                                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------------------------ |
| `id`            | Unique identifier for the trigger.                                                                           |
| `role`          | Always `'button'`.                                                                                           |
| `aria-expanded` | Reflects the item's expansion state.                                                                         |
| `aria-controls` | References the content element.                                                                              |
| `aria-disabled` | Set to `true` when disabled.                                                                                 |
| `data-disabled` | Present when disabled.                                                                                       |
| `data-state`    | `'open'` or `'closed'`.                                                                                      |
| `onClick`       | Runs the custom trigger callback and toggles the item unless the event is prevented or the item is disabled. |

#### `bindings.content`

Returns the attributes for the content element.

| Attribute         | Description                                  |
| ----------------- | -------------------------------------------- |
| `id`              | Unique identifier referenced by the trigger. |
| `role`            | Always `'region'`.                           |
| `aria-labelledby` | References the trigger element.              |
| `data-state`      | `'open'` or `'closed'`.                      |

The parent accordion's `bindings` object is empty. Accessibility bindings are provided by each item.

## Related

- [Components: Accordion](/components/accordion)
- [Collapsible](/core/composables/collapsible)
- [Core configuration](/core/configuration)
- [Composition](/guides/composition)
