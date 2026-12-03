# Interaction Utilities

Interaction utilities provide reusable behavior for handling keyboard input, dismissal, and document-level interactions.

They can be used independently or combined to build custom interaction patterns.

## `useArrowNavigation`

`useArrowNavigation` handles keyboard navigation using arrow keys, Home, and End.

It does not manage the active item itself. Instead, it calls the callbacks you provide, allowing you to decide how navigation should update your state.

### Usage

The following example implements horizontal navigation between items:

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useArrowNavigation } from '@lucentis/headless-ui-core'

const items = ['First', 'Second', 'Third']
const activeIndex = ref(0)

const navigation = useArrowNavigation({
    orientation: 'horizontal',

    onNext: () => {
        activeIndex.value = (activeIndex.value + 1) % items.length
    },

    onPrev: () => {
        activeIndex.value = (activeIndex.value - 1 + items.length) % items.length
    },

    onFirst: () => {
        activeIndex.value = 0
    },

    onLast: () => {
        activeIndex.value = items.length - 1
    },
})
</script>

<template>
    <div role="group" aria-label="Choose an item" @keydown="navigation.onKeydown">
        <button v-for="(item, index) in items" :key="item" type="button" :aria-pressed="activeIndex === index">
            {{ item }}
        </button>
    </div>

    <p>Selected: {{ items[activeIndex] }}</p>
</template>
```

The utility handles the keyboard events and delegates the actual navigation to your callbacks.

In this example, navigation wraps around when reaching either end of the list. This behavior is implemented by the callbacks, not by `useArrowNavigation`.

### API

#### `useArrowNavigation(options)`

| Option        | Type                                   | Description                                                   |
| ------------- | -------------------------------------- | ------------------------------------------------------------- |
| `orientation` | `MaybeRef<'horizontal' \| 'vertical'>` | Determines which arrow keys navigate. Defaults to `vertical`. |
| `onNext`      | `() => void`                           | Moves to the next item.                                       |
| `onPrev`      | `() => void`                           | Moves to the previous item.                                   |
| `onFirst`     | `() => void`                           | Moves to the first item.                                      |
| `onLast`      | `() => void`                           | Moves to the last item.                                       |
| `onEnter`     | `() => void`                           | Optional callback for Enter.                                  |
| `onSpace`     | `() => void`                           | Optional callback for Space.                                  |

#### Return value

| Property    | Type                             | Description               |
| ----------- | -------------------------------- | ------------------------- |
| `onKeydown` | `(event: KeyboardEvent) => void` | Handles a keyboard event. |

### Keyboard behavior

| Key         | Behavior                                 |
| ----------- | ---------------------------------------- |
| Arrow Down  | Next item in vertical orientation.       |
| Arrow Up    | Previous item in vertical orientation.   |
| Arrow Right | Next item in horizontal orientation.     |
| Arrow Left  | Previous item in horizontal orientation. |
| Home        | First item.                              |
| End         | Last item.                               |
| Enter       | Calls `onEnter`, when provided.          |
| Space       | Calls `onSpace`, when provided.          |

Handled navigation keys call `preventDefault()` to prevent their default browser behavior.

::: tip Navigation is yours to define
The utility does not track the active item, move focus, or decide whether navigation should wrap. Those decisions remain in your callbacks.
:::

## `useEscape`

`useEscape` listens for the Escape key while an interaction is active.

It is useful for closing custom overlays, menus, popovers, or other dismissible elements.

### Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useEscape } from '@lucentis/headless-ui-core'

const isOpen = ref(false)

useEscape({
    active: isOpen,
    onEscape: () => {
        isOpen.value = false
    },
})
</script>

<template>
    <button type="button" @click="isOpen = true">Open</button>

    <div v-if="isOpen">
        <p>Press Escape to close this content.</p>
    </div>
</template>
```

The listener is registered while `active` is `true` and removed when it becomes `false`.

When Escape is pressed, the event propagation is stopped and `onEscape` is called.

### API

#### `useEscape(options)`

| Option     | Type           | Description                                                         |
| ---------- | -------------- | ------------------------------------------------------------------- |
| `active`   | `Ref<boolean>` | Whether the Escape listener is active.                              |
| `onEscape` | `() => void`   | Callback invoked when Escape is pressed.                            |
| `layer`    | `Layer`        | Optional layer used to coordinate Escape handling between overlays. |

This utility does not return a value.

::: info Layer coordination
When a `layer` is provided, the callback only runs if that layer is currently the topmost active layer. See [useLayer](/core/utilities/accessibility#uselayer).
:::

## `useOutsideClick`

`useOutsideClick` detects mouse interactions outside a collection of target elements.

It is useful for dismissing content when the user interacts elsewhere on the page.

### Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useOutsideClick } from '@lucentis/headless-ui-core'

const isOpen = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)

useOutsideClick({
    active: isOpen,
    targets: [triggerRef, contentRef],
    onOutsideClick: () => {
        isOpen.value = false
    },
})
</script>

<template>
    <button :ref="triggerRef" type="button" @click="isOpen = !isOpen">Toggle content</button>

    <div v-if="isOpen" :ref="contentRef">Content</div>
</template>
```

Both the trigger and the content are considered inside the interaction boundary. Clicking either one does not invoke `onOutsideClick`.

The listener is active only while `active` is `true`.

### API

#### `useOutsideClick(options)`

| Option           | Type                         | Description                                                                |
| ---------------- | ---------------------------- | -------------------------------------------------------------------------- |
| `targets`        | `Ref<HTMLElement \| null>[]` | Element references considered inside the interaction boundary.             |
| `active`         | `Ref<boolean>`               | Whether outside-click detection is active.                                 |
| `onOutsideClick` | `() => void`                 | Callback invoked when a mouse interaction occurs outside all targets.      |
| `layer`          | `Layer`                      | Optional layer used to coordinate outside-click handling between overlays. |

This utility listens to the document's `mousedown` event and does not return a value.

::: warning Target references
Provide refs to the actual DOM elements. If an element is conditionally rendered, its ref can be `null` while it is not mounted.
:::

## `useDismiss`

`useDismiss` combines Escape handling and outside-click detection into a single utility.

It also creates a layer internally to coordinate dismissal between multiple active overlays.

Use it when an element should be dismissible through one or both interactions.

### Usage

```vue
<script setup lang="ts">
import { ref } from 'vue'
import { useDismiss } from '@lucentis/headless-ui-core'

const isOpen = ref(false)
const triggerRef = ref<HTMLElement | null>(null)
const contentRef = ref<HTMLElement | null>(null)

useDismiss({
    active: isOpen,
    targets: [triggerRef, contentRef],
    onDismiss: () => {
        isOpen.value = false
    },
})
</script>

<template>
    <button :ref="triggerRef" type="button" @click="isOpen = !isOpen">Toggle popover</button>

    <div v-if="isOpen" :ref="contentRef">
        <p>Popover content</p>
        <button type="button" @click="isOpen = false">Close</button>
    </div>
</template>
```

By default, the content is dismissed when Escape is pressed or when the user interacts outside the specified targets.

### API

#### `useDismiss(options)`

| Option         | Type                         | Default | Description                                                   |
| -------------- | ---------------------------- | ------- | ------------------------------------------------------------- |
| `active`       | `MaybeRef<boolean>`          | —       | Whether dismissal behavior is active.                         |
| `targets`      | `Ref<HTMLElement \| null>[]` | —       | Elements considered inside the interaction boundary.          |
| `onDismiss`    | `() => void`                 | —       | Callback invoked when dismissal is requested.                 |
| `modal`        | `MaybeRef<boolean>`          | `false` | Whether this layer blocks outside clicks for layers below it. |
| `escape`       | `MaybeRef<boolean>`          | `true`  | Whether Escape dismisses the content.                         |
| `outsideClick` | `MaybeRef<boolean>`          | `true`  | Whether outside interactions dismiss the content.             |

This utility does not return a value.

::: tip Choose the appropriate level
Use `useEscape` or `useOutsideClick` when you only need one specific interaction. Use `useDismiss` when you want both behaviors and layer coordination.
:::

## `useScrollLock`

`useScrollLock` prevents the document body from scrolling while a particular interface is active.

It is commonly used by modal dialogs and other overlays that should prevent background scrolling.

### Usage

```vue
<script setup lang="ts">
import { ref, watch } from 'vue'
import { useScrollLock } from '@lucentis/headless-ui-core'

const isOpen = ref(false)
const scrollLock = useScrollLock()

watch(isOpen, (open) => {
    if (open) {
        scrollLock.lock()
    } else {
        scrollLock.unlock()
    }
})
</script>

<template>
    <button type="button" @click="isOpen = true">Open modal</button>

    <div v-if="isOpen">
        <p>Background scrolling is locked.</p>
        <button type="button" @click="isOpen = false">Close modal</button>
    </div>
</template>
```

Calling `lock()` prevents body scrolling. Calling `unlock()` restores the original body styles.

The utility also handles multiple instances: the document remains locked until every instance that acquired a lock has released it.

### API

#### `useScrollLock(mode?)`

| Parameter | Type                              | Default     | Description                                                       |
| --------- | --------------------------------- | ----------- | ----------------------------------------------------------------- |
| `mode`    | `'padding' \| 'margin' \| 'none'` | `'padding'` | How to compensate for the scrollbar width when locking scrolling. |

#### Return value

| Method     | Description                    |
| ---------- | ------------------------------ |
| `lock()`   | Locks document scrolling.      |
| `unlock()` | Releases this instance's lock. |

### Scrollbar compensation

When the body is locked, the scrollbar disappears. This can cause the page content to shift horizontally.

The `mode` parameter controls how the utility compensates for that change:

| Mode      | Behavior                                              |
| --------- | ----------------------------------------------------- |
| `padding` | Adds the scrollbar width to the body's right padding. |
| `margin`  | Adds the scrollbar width to the body's right margin.  |
| `none`    | Does not compensate for the scrollbar width.          |

::: info Automatic cleanup
If an instance is unmounted while holding a lock, it automatically releases that lock. The original body styles are restored when the last active lock is released.
:::

## Related

- [State utilities](/core/utilities/state)
- [Accessibility utilities](/core/utilities/accessibility)
- [Core overview](/core/)
