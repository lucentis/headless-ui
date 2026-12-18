# @lucentis/headless-ui-core

Renderless, accessible Vue 3 composables for building UI components.

Each composable owns the behavior, state, keyboard interactions and ARIA wiring of a component. You own the markup and the styles.

> **Status:** `0.x`. The API may change between minor versions until `1.0`.

## Installation

```sh
npm install @lucentis/headless-ui-core
```

Requires Vue `^3.5.0`. The package is ESM only.

## Core idea

Every composable returns the same shape:

```ts
const api = useCollapsible()

api.state // reactive, read-only by convention: what the component currently is
api.actions // imperative operations: open(), close(), toggle()...
api.bindings // one object per element: attributes, ARIA, ids, data-*, event handlers
```

Spread one bindings object per element. No extra accessibility wiring is required.

```vue
<script setup lang="ts">
import { useCollapsible } from '@lucentis/headless-ui-core'

const collapsible = useCollapsible({ defaultOpen: false })
</script>

<template>
    <button v-bind="collapsible.bindings.trigger">Toggle</button>

    <div v-if="collapsible.state.isPresent" v-bind="collapsible.bindings.content">Content</div>
</template>
```

Composables must be called inside `setup()`.

## Controlled and uncontrolled state

Stateful props come in pairs. Use `defaultX` to let the composable own the state, or `x` with `onXChange` to own it yourself.

```ts
const open = ref(false)

const collapsible = useCollapsible({
    open,
    onOpenChange: (value) => (open.value = value),
})
```

A controlled value without its change callback is ignored, and a warning is logged in development.

## Compound components

Parts of a compound component (items, options, triggers, panels) take their parent API, either as a second argument or through context.

In the same component:

```ts
const accordion = useAccordion({ type: 'multiple' })
const item = useAccordionItem({ value: 'item-1' }, accordion)
```

Across components:

```ts
// Parent
const accordion = useAccordion()
provideAccordionContext(accordion)

// Child
const item = useAccordionItem({ value: props.value })
```

## Element refs

Some composables need access to DOM elements for focus and outside-click handling. Attach the returned refs to your elements.

| Composable                           | Refs                       |
| ------------------------------------ | -------------------------- |
| `useDialog`                          | `contentRef`               |
| `usePopover`, `useMenu`, `useSelect` | `triggerRef`, `contentRef` |
| `useListbox`                         | `rootRef`                  |
| `useTabsTrigger`                     | `triggerRef`               |

```vue
<button :ref="popover.triggerRef" v-bind="popover.bindings.trigger">Open</button>

<div v-if="popover.state.isPresent" :ref="popover.contentRef" v-bind="popover.bindings.content">
    Content
</div>
```

## Styling and animation

No classes or styles are shipped. State is exposed through `data-*` attributes:

```css
[data-state='open'] {
}
[data-highlighted] {
}
[data-disabled] {
}
```

To animate an exit, set `animationDuration` in the configuration and render with `state.isPresent`: it stays `true` for that duration after the component closes.

## Configuration

Application-wide defaults are provided once, in a root component:

```ts
import { provideConfig } from '@lucentis/headless-ui-core'

provideConfig({
    closeOnEscape: true,
    closeOnOutsideClick: true,
    animationDuration: 200,
    scrollLock: 'padding',
})
```

## Composables

| Component   | Composables                                 | Pattern              |
| ----------- | ------------------------------------------- | -------------------- |
| Button      | `useButton`                                 | -                    |
| Separator   | `useSeparator`                              | -                    |
| Alert       | `useAlert`                                  | Alert / Status       |
| Collapsible | `useCollapsible`                            | Disclosure           |
| Accordion   | `useAccordion`, `useAccordionItem`          | Accordion            |
| Tabs        | `useTabs`, `useTabsTrigger`, `useTabsPanel` | Tabs                 |
| Dialog      | `useDialog`                                 | Dialog (modal)       |
| Tooltip     | `useTooltip`                                | Tooltip              |
| Popover     | `usePopover`                                | Non-modal dialog     |
| Menu        | `useMenu`, `useMenuItem`                    | Menu Button          |
| Listbox     | `useListbox`, `useListboxOption`            | Listbox              |
| Select      | `useSelect`, `useSelectOption`              | Select-only combobox |

Utilities such as `useControllableState`, `useOpenState`, `useDismiss` and `useFocusTrap` are also exported for building your own components.

## Known limitations

- `useSelect().state.selectedLabel` comes from the registered options. When your options are rendered with `v-if` inside the content, they do not exist while the select is closed and the label is `null`. Keep them mounted and hide them with `v-show`, or register them in the `setup()` of the parent component.
- Items of menus, listboxes, selects and tabs are navigated in the order they mount, which can differ from the DOM order when items are inserted dynamically.

## Accessibility

The library owns roles, ARIA states and relationships, generated ids, keyboard interactions and focus management. You provide what only you can know: accessible names (`aria-label`, a dialog title through `bindings.title`), descriptions and page landmarks.

Triggers are designed for a native `<button>`. Using another element requires adding the button semantics yourself.

## License

MIT
