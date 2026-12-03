# Utilities

Core exposes a collection of reusable utilities for common interface behavior.

They provide small, focused building blocks that can be used independently or combined to implement custom behavior.

## Why utilities?

Core composables use these utilities internally to avoid duplicating common behavior across components.

However, utilities are not just internal implementation details. They are part of the public API and can be imported and used directly in your application.

You can use them to:

- Add a specific behavior to an existing component.
- Build your own composables.
- Create custom components without relying on Core's composable APIs.
- Combine several utilities to implement more complex interactions.

::: tip Independent building blocks
You do not need to use a Core composable to benefit from its utilities. Each exported utility can be used on its own.
:::

## Usage

For example, `useDisabled` provides a reactive disabled state from a boolean value or Vue ref.

You can use it directly in a component and derive the disabled state from other reactive values:

```vue
<script setup lang="ts">
import { computed, ref } from 'vue'
import { useDisabled } from '@lucentis/headless-ui-core'

const email = ref('')

// The button is disabled until an email is entered.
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

Here, `useDisabled` returns a computed value that automatically updates when the email changes. No component composable is needed.

## Utility categories

Utilities are grouped by the kind of behavior they provide.

### State

Utilities for managing reactive state and its lifecycle.

| Utility                                                              | Description                                            |
| -------------------------------------------------------------------- | ------------------------------------------------------ |
| [`useControllableState`](/core/utilities/state#usecontrollablestate) | Manages controlled or internally managed state.        |
| [`useOpenState`](/core/utilities/state#useopenstate)                 | Provides a consistent API for open and closed state.   |
| [`usePresence`](/core/utilities/state#usepresence)                   | Keeps an element present during its closing animation. |
| [`useDisabled`](/core/utilities/state#usedisabled)                   | Creates a reactive disabled state.                     |

[Explore state utilities](/core/utilities/state)

### Interactions

Utilities for handling user interactions and shared interface behavior.

| Utility                                                                | Description                                  |
| ---------------------------------------------------------------------- | -------------------------------------------- |
| [`useArrowNavigation`](/core/utilities/interaction#usearrownavigation) | Handles keyboard navigation between items.   |
| [`useEscape`](/core/utilities/interaction#useescape)                   | Handles Escape key interactions.             |
| [`useOutsideClick`](/core/utilities/interaction#useoutsideclick)       | Detects clicks outside specified elements.   |
| [`useDismiss`](/core/utilities/interaction#usedismiss)                 | Combines Escape and outside-click dismissal. |
| [`useScrollLock`](/core/utilities/interaction#usescrolllock)           | Locks and restores document scrolling.       |

[Explore interaction utilities](/core/utilities/interaction)

### Accessibility

Utilities that help manage focus and layered interface behavior.

| Utility                                                      | Description                                        |
| ------------------------------------------------------------ | -------------------------------------------------- |
| [`useFocusTrap`](/core/utilities/accessibility#usefocustrap) | Keeps keyboard focus within a container.           |
| [`useLayer`](/core/utilities/accessibility#uselayer)         | Coordinates interactions between layered elements. |

[Explore accessibility utilities](/core/utilities/accessibility)

### Identifiers

| Utility | Description                                                               |
| ------- | ------------------------------------------------------------------------- |
| `useId` | Generates unique IDs using Vue's ID generation and the configured prefix. |

### Environment

| Utility    | Description                                                     |
| ---------- | --------------------------------------------------------------- |
| `isClient` | Indicates whether the code is running in a browser environment. |

## Combining utilities

Utilities can also be combined to create behavior that is not provided by a single utility.

For example, a custom dialog composable could use:

- `useOpenState` to manage its open state.
- `useDismiss` to handle Escape and outside-click interactions.
- `useFocusTrap` to keep focus within the dialog.
- `useScrollLock` to prevent background scrolling.
- `useId` to generate accessible element IDs.

This approach lets you build behavior tailored to your application while reusing the same building blocks as Core's own composables.

::: info Browser environment
Some utilities interact with browser APIs such as `document`, focus, or scrolling. Use them in an appropriate client-side context when working with server-side rendering.
:::

## Next steps

- [State utilities](/core/utilities/state)
- [Interaction utilities](/core/utilities/interaction)
- [Accessibility utilities](/core/utilities/accessibility)
- [Core overview](/core/)
