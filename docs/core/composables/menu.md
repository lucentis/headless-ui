# Menu

`useMenu` provides the state, actions and bindings for an accessible menu. `useMenuItem` registers individual items and connects them to their parent menu.

## Import

```ts
import { useMenu, useMenuItem, provideMenuContext } from '@lucentis/headless-ui-core'
```

## Usage

Create a menu with `useMenu` and register its items with `useMenuItem`. Pass the menu API as the second argument to each item composable.

```vue
<script setup lang="ts">
import { useMenu, useMenuItem } from '@lucentis/headless-ui-core'

const menu = useMenu()

const editItem = useMenuItem({ value: 'edit' }, menu)
const deleteItem = useMenuItem({ value: 'delete' }, menu)
</script>

<template>
    <button :ref="menu.triggerRef" v-bind="menu.bindings.trigger">Actions</button>

    <div v-if="menu.state.isPresent" :ref="menu.contentRef" v-bind="menu.bindings.content">
        <button v-bind="editItem.bindings.root">Edit</button>
        <button v-bind="deleteItem.bindings.root">Delete</button>
    </div>
</template>
```

## Composing components

When building separate components, provide the menu API from the parent and let child components retrieve it through `useMenuContext()`.

**Menu.vue**

```vue
<script setup lang="ts">
import { useMenu, provideMenuContext } from '@lucentis/headless-ui-core'

const menu = useMenu()

provideMenuContext(menu)
</script>

<template>
    <button :ref="menu.triggerRef" v-bind="menu.bindings.trigger">Actions</button>

    <div v-if="menu.state.isPresent" :ref="menu.contentRef" v-bind="menu.bindings.content">
        <slot />
    </div>
</template>
```

**MenuItem.vue**

```vue
<script setup lang="ts">
import { useMenuItem } from '@lucentis/headless-ui-core'

const props = defineProps<{ value: string }>()

const item = useMenuItem({ value: props.value })
</script>

<template>
    <button v-bind="item.bindings.root">
        <slot />
    </button>
</template>
```

**Usage.vue**

```vue
<template>
    <Menu>
        <MenuItem value="edit">Edit</MenuItem>
        <MenuItem value="delete">Delete</MenuItem>
    </Menu>
</template>
```

Each item must have a unique `value` within its menu.

## API

### useMenu

#### Options

| Option         | Type                       | Default | Description                        |
| -------------- | -------------------------- | ------- | ---------------------------------- |
| `defaultOpen`  | `boolean`                  | `false` | Initial open state                 |
| `open`         | `MaybeRef<boolean>`        | —       | Controlled open state              |
| `onOpenChange` | `(value: boolean) => void` | —       | Called when the open state changes |

#### State

| Property         | Type             | Description                                               |
| ---------------- | ---------------- | --------------------------------------------------------- |
| `isOpen`         | `boolean`        | Whether the menu is open                                  |
| `isPresent`      | `boolean`        | Whether the menu is present, including its exit animation |
| `highlightValue` | `string \| null` | Value of the highlighted item                             |
| `triggerId`      | `string`         | Generated trigger ID                                      |
| `contentId`      | `string`         | Generated content ID                                      |

#### Actions

| Action                 | Description                                     |
| ---------------------- | ----------------------------------------------- |
| `open()`               | Opens the menu                                  |
| `close()`              | Closes the menu and clears the highlighted item |
| `toggle()`             | Toggles the menu                                |
| `highlight(value)`     | Highlights an item by its value                 |
| `highlightFirst()`     | Highlights the first enabled item               |
| `highlightLast()`      | Highlights the last enabled item                |
| `highlightNext()`      | Highlights the next enabled item                |
| `highlightPrev()`      | Highlights the previous enabled item            |
| `isHighlighted(value)` | Checks whether an item is highlighted           |

#### Bindings

**`bindings.trigger`**

| Attribute / Event | Description                    |
| ----------------- | ------------------------------ |
| `id`              | Generated trigger ID           |
| `aria-haspopup`   | Identifies the popup as a menu |
| `aria-expanded`   | Reflects the open state        |
| `aria-controls`   | References the menu content    |
| `data-state`      | `open` or `closed`             |
| `onClick`         | Toggles the menu               |

**`bindings.content`**

| Attribute / Event       | Description                                      |
| ----------------------- | ------------------------------------------------ |
| `id`                    | Generated content ID                             |
| `role`                  | `menu`                                           |
| `aria-labelledby`       | References the trigger                           |
| `aria-activedescendant` | References the highlighted item, when any        |
| `data-state`            | `open` or `closed`                               |
| `tabindex`              | `-1`                                             |
| `onKeydown`             | Handles keyboard navigation and closing with Tab |

#### Refs

| Ref          | Description                        |
| ------------ | ---------------------------------- |
| `triggerRef` | Attach to the trigger element      |
| `contentRef` | Attach to the menu content element |

These refs are used for outside-click handling. The content is also focused when the menu opens.

### useMenuItem

#### Options

| Option     | Type                          | Default  | Description                       |
| ---------- | ----------------------------- | -------- | --------------------------------- |
| `value`    | `string`                      | Required | Unique item value within the menu |
| `disabled` | `MaybeRef<boolean>`           | `false`  | Disables the item                 |
| `onClick`  | `(event: MouseEvent) => void` | —        | Custom click handler              |

The optional second argument accepts a `MenuApi`. If omitted, the composable retrieves the parent menu through `useMenuContext()`.

#### Bindings

**`bindings.root`**

| Attribute / Event  | Description                                              |
| ------------------ | -------------------------------------------------------- |
| `id`               | Generated item ID                                        |
| `role`             | `menuitem`                                               |
| `aria-disabled`    | Indicates whether the item is disabled                   |
| `data-disabled`    | Present when disabled                                    |
| `data-highlighted` | Present when highlighted                                 |
| `onClick`          | Runs the custom handler and closes the menu when enabled |
| `onMouseenter`     | Highlights the item when enabled                         |

Items are registered when mounted and unregistered when unmounted.

## Keyboard interaction

The menu content handles the following keys:

| Key         | Behavior                                          |
| ----------- | ------------------------------------------------- |
| `ArrowDown` | Highlights the next enabled item                  |
| `ArrowUp`   | Highlights the previous enabled item              |
| `Home`      | Highlights the first enabled item                 |
| `End`       | Highlights the last enabled item                  |
| `Tab`       | Closes the menu                                   |
| `Escape`    | Closes the menu when enabled in the configuration |

Navigation does not loop from the last item to the first, or from the first to the last.

When no item is highlighted, `ArrowDown` highlights the first enabled item and `ArrowUp` highlights the last enabled item.

`Enter` and `Space` are not handled by `useMenu`. Item activation is left to the implementation.

## Disabled items

Disabled items:

- Receive `aria-disabled="true"` and `data-disabled`.
- Are skipped during keyboard navigation.
- Cannot be highlighted with the mouse.
- Do not close the menu when clicked.

Disabled items remain registered in the menu.

## Configuration

`useMenu` uses the global configuration:

| Option                | Default | Description                             |
| --------------------- | ------- | --------------------------------------- |
| `closeOnEscape`       | `true`  | Controls closing with Escape            |
| `closeOnOutsideClick` | `true`  | Controls closing after an outside click |
| `animationDuration`   | `0`     | Controls the presence duration          |

See [Configuration](/core/configuration) for details.
